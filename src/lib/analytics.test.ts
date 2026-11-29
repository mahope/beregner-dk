// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  initScrollDepthTracking,
  trackAffiliateClick,
  trackCalculation,
  trackEvent,
  umamiTrack,
} from './analytics';
import { setCalculationContext, trackDa, trackSearch } from './analytics-da';
import { bucketAmount } from './analytics-buckets';
import * as deep from './analytics-deep';
import { isCleanEvent } from './analytics-taxonomy';

function setLang(lang: string) {
  document.documentElement.lang = lang;
}

/** Every payload Umami received, checked against the taxonomy. */
function sent(track: { mock: { calls: unknown[][] } }) {
  return track.mock.calls.map(([event, data]) => ({ event: event as string, data: (data ?? {}) as Record<string, unknown> }));
}

describe('analytics helper on a frozen locale (Plausible and Umami)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setLang('sv');
  });
  afterEach(() => {
    vi.useRealTimers();
    window.plausible = undefined;
    window.umami = undefined;
    setLang('');
  });

  it('calls both Plausible and Umami', () => {
    window.plausible = vi.fn();
    window.umami = { track: vi.fn() };
    trackEvent('test', { calculator: 'bmi' });
    expect(window.plausible).toHaveBeenCalledWith('test', { props: { calculator: 'bmi' } });
    expect(window.umami.track).toHaveBeenCalledWith('test', { calculator: 'bmi' });
  });

  it('sends the calculation event at once, as before', () => {
    const track = vi.fn();
    window.umami = { track };
    trackCalculation('bmi');
    expect(track).toHaveBeenCalledWith('beregning_udført', { calculator: 'bmi' });
  });

  it('sends the affiliate click with the full destination, as before', () => {
    window.plausible = vi.fn();
    const track = vi.fn();
    window.umami = { track };
    const link = 'https://track.adtraction.com/t/t?a=1&epi=bmi';
    trackAffiliateClick('Billån', link, { partner: 'Lendo', placering: 'billaan' });
    expect(window.plausible).toHaveBeenCalledWith('ad_clicked', { props: { calculator: 'Billån', destination: link } });
    expect(track).toHaveBeenCalledWith('ad_clicked', { calculator: 'Billån', destination: link });
  });

  it('sends no Danish-only events', async () => {
    const track = vi.fn();
    window.umami = { track };
    trackDa('nulstil');
    trackSearch(null, 5, 0);
    await vi.dynamicImportSettled();
    vi.runAllTimers();
    expect(track).not.toHaveBeenCalled();
  });

  it('retries Umami until its script has loaded', () => {
    const track = vi.fn();
    umamiTrack('late', { a: 1 });
    expect(track).not.toHaveBeenCalled();
    vi.advanceTimersByTime(2000);
    window.umami = { track };
    vi.advanceTimersByTime(500);
    expect(track).toHaveBeenCalledWith('late', { a: 1 });
    expect(track).toHaveBeenCalledTimes(1);
  });

  it('gives up after 15 s', () => {
    umamiTrack('never');
    vi.advanceTimersByTime(16000);
    expect(vi.getTimerCount()).toBe(0);
    const track = vi.fn();
    window.umami = { track };
    vi.advanceTimersByTime(5000);
    expect(track).not.toHaveBeenCalled();
  });

  it('isolates failures between the two trackers', () => {
    window.plausible = vi.fn(() => {
      throw new Error('plausible down');
    });
    const track = vi.fn();
    window.umami = { track };
    expect(() => trackEvent('x')).not.toThrow();
    expect(track).toHaveBeenCalledTimes(1);

    window.plausible = vi.fn();
    window.umami = {
      track: vi.fn(() => {
        throw new Error('umami down');
      }),
    };
    expect(() => trackEvent('y')).not.toThrow();
    expect(window.plausible).toHaveBeenCalledTimes(1);
  });
});

/** Run the idle callback that loads the tracker chunk, then let the import resolve. */
async function settle() {
  vi.advanceTimersByTime(5);
  await vi.dynamicImportSettled();
  for (let i = 0; i < 5; i++) await Promise.resolve();
}

describe('analytics helper on the Danish site (Umami only)', () => {
  let track: ReturnType<typeof vi.fn<(event: string, data?: Record<string, unknown>) => void>>;

  beforeEach(() => {
    vi.useFakeTimers();
    setLang('da');
    track = vi.fn();
    window.umami = { track };
    window.history.replaceState(null, '', '/loen-efter-skat');
    deep.startPage('/forrige-side');
    deep.startPage('/loen-efter-skat');
  });
  afterEach(() => {
    deep.leavePage();
    vi.runAllTimers();
    vi.useRealTimers();
    window.plausible = undefined;
    window.umami = undefined;
    setLang('');
  });

  it('never calls Plausible, even when its global exists', async () => {
    window.plausible = vi.fn();
    trackEvent('resultat_kopieret', { calculator: 'bmi' });
    await settle();
    vi.runAllTimers();
    expect(window.plausible).not.toHaveBeenCalled();
    expect(track).toHaveBeenCalledWith('resultat_kopieret', { calculator: 'bmi', side: '/loen-efter-skat' });
  });

  it('sends from an idle callback, never inside the input handler', async () => {
    trackDa('resultat_kopieret');
    await settle(); // the chunk is loaded now
    vi.runAllTimers();
    track.mockClear();
    trackDa('nulstil');
    await Promise.resolve();
    expect(track).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(track).toHaveBeenCalledTimes(1);
  });

  it('drops events outside the taxonomy', async () => {
    trackEvent('noget_nyt', { a: 'b' });
    await settle();
    vi.runAllTimers();
    expect(track).not.toHaveBeenCalled();
  });

  it('sends only the partner host, never the link with its sub-id', async () => {
    trackAffiliateClick('Billån', 'https://track.adtraction.com/t/t?a=1&epi=loen-efter-skat', { partner: 'Lendo', placering: 'billaan' });
    await settle();
    vi.runAllTimers();
    expect(track).toHaveBeenCalledWith('ad_clicked', {
      calculator: 'Billån',
      destination: 'track.adtraction.com',
      partner: 'Lendo',
      placering: 'billaan',
      side: '/loen-efter-skat',
    });
  });

  it('forwards calculation calls to the lazy module', async () => {
    trackCalculation('loen-efter-skat');
    setCalculationContext({ loen_spand: '400000-499999' });
    await settle();
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(1000);
    vi.runAllTimers();
    expect(sent(track).find((e) => e.event === 'beregning_udført')?.data).toMatchObject({
      calculator: 'loen-efter-skat',
      loen_spand: '400000-499999',
    });
  });

  it('counts a calculation only after the visitor typed, with fields, time and buckets', () => {
    deep.trackCalculation('loen-efter-skat'); // calculators call this on mount
    vi.runAllTimers();
    expect(sent(track).map((e) => e.event)).toEqual([]);

    deep.setCalculationContext({ loen_spand: bucketAmount(41250 * 12, 100000) });
    deep.noteFieldInput('bruttoloen');
    deep.noteFieldInput('kommune');
    vi.advanceTimersByTime(1000);
    vi.runAllTimers();

    const events = sent(track);
    expect(events.map((e) => e.event)).toEqual(['foerste_interaktion', 'beregning_udført']);
    expect(events[1].data).toMatchObject({
      calculator: 'loen-efter-skat',
      side: '/loen-efter-skat',
      felter: 2,
      felt_liste: 'bruttoloen,kommune',
      loen_spand: '400000-499999',
    });
    expect(events[1].data.tid_s).toMatch(/^\d+-\d+$|^\d+\+$/);
  });

  it('counts a ResultCard result as a calculation without trackCalculation', () => {
    deep.noteResult();
    deep.noteFieldInput('vaegt');
    vi.advanceTimersByTime(1000);
    vi.runAllTimers();
    expect(sent(track).find((e) => e.event === 'beregning_udført')?.data).toMatchObject({ calculator: '/loen-efter-skat' });
  });

  it('counts later bursts as recalculations and reports them on leaving', () => {
    deep.trackCalculation('loen-efter-skat');
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(1000);
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(300);
    deep.noteFieldInput('bruttoloen'); // same burst
    vi.advanceTimersByTime(1000);
    deep.noteFieldInput('pension');
    vi.advanceTimersByTime(1000);
    deep.leavePage();
    vi.runAllTimers();

    const summary = sent(track).find((e) => e.event === 'beregning_opsummering');
    expect(summary?.data).toEqual({ side: '/loen-efter-skat', genberegninger: 2 });
    expect(sent(track).filter((e) => e.event === 'beregning_udført')).toHaveLength(1);
  });

  it('sends a later summary with only the recalculations after a hidden tab came back', () => {
    deep.trackCalculation('loen-efter-skat');
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(1000);
    deep.leavePage(true); // tab hidden
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(1000);
    deep.noteFieldInput('pension');
    vi.advanceTimersByTime(1000);
    deep.leavePage(true); // closed
    deep.leavePage(true); // pagehide after visibilitychange: nothing new
    vi.runAllTimers();

    const summaries = sent(track).filter((e) => e.event === 'beregning_opsummering');
    expect(summaries.map((e) => e.data.genberegninger)).toEqual([0, 2]);
    expect(sent(track).filter((e) => e.event === 'beregning_udført')).toHaveLength(1);
  });

  it('times the first result at the last input, without the quiet second after it', () => {
    deep.startPage('/bmi');
    window.history.replaceState(null, '', '/bmi');
    deep.trackCalculation('bmi');
    vi.advanceTimersByTime(4200);
    deep.noteFieldInput('vaegt');
    vi.advanceTimersByTime(1000);
    vi.runAllTimers();
    expect(sent(track).find((e) => e.event === 'beregning_udført')?.data.tid_s).toBe('0-4');
  });

  it('sends the search match as a calculator slug, else only its length', async () => {
    trackSearch('loen-efter-skat', 4, 3);
    trackSearch(null, 11, 0);
    await settle();
    vi.runAllTimers();
    expect(sent(track).map((e) => e.data)).toEqual([
      { side: '/loen-efter-skat', soeg: 'loen-efter-skat', match: 'ja', resultater: 3 },
      { side: '/loen-efter-skat', soeg: 'ingen_match', match: 'nej', resultater: 0, laengde: 11 },
    ]);
  });

  it('leaves scroll depth to the central tracker', () => {
    const add = vi.spyOn(window, 'addEventListener');
    initScrollDepthTracking('bmi')();
    expect(add).not.toHaveBeenCalledWith('scroll', expect.anything(), expect.anything());
    add.mockRestore();
  });

  it('sends no raw typed number in any event of a full visit', async () => {
    const typed = [523417, 41250, 82, 1.8];
    deep.trackCalculation('loen-efter-skat');
    deep.setCalculationContext({ loen_spand: bucketAmount(typed[0], 100000), loen: typed[0] });
    deep.noteFieldInput('bruttoloen');
    vi.advanceTimersByTime(1000);
    trackEvent('beregning_udført', { calculator: 'x', felter: typed[1] });
    trackEvent('scroll_depth', { page: 'bmi', depth: typed[2] });
    trackEvent('404', { path: `/kontakt/${typed[0]}?vaegt=${typed[2]}` });
    trackDa('felt_fejl', { felt: String(typed[3]) });
    await settle();
    deep.leavePage();
    vi.runAllTimers();

    expect(track).toHaveBeenCalled();
    for (const { event, data } of sent(track)) {
      expect(isCleanEvent(event, data), `${event} ${JSON.stringify(data)}`).toBe(true);
      for (const value of Object.values(data)) {
        for (const raw of typed) {
          expect(value).not.toBe(raw);
          expect(String(value)).not.toContain(String(raw));
        }
      }
    }
  });
});

describe('loading the tracker chunk on the Danish site', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    setLang('');
  });

  it('queues calls from the first render and imports the chunk only when idle', async () => {
    setLang('da');
    vi.resetModules();
    const idle: (() => void)[] = [];
    vi.stubGlobal('requestIdleCallback', vi.fn((cb: () => void) => idle.push(cb)));
    const da = await import('./analytics-da');
    const calls: string[] = [];

    da.withDeep(() => calls.push('context'));
    da.withDeep(() => calls.push('result'));
    await vi.dynamicImportSettled();
    expect(calls).toEqual([]);
    expect(idle).toHaveLength(1); // one idle load for the whole queue

    idle[0]();
    await vi.dynamicImportSettled();
    for (let i = 0; i < 5; i++) await Promise.resolve();
    expect(calls).toEqual(['context', 'result']);

    da.withDeep(() => calls.push('later'));
    expect(calls).toEqual(['context', 'result', 'later']); // loaded: at once
  });
});
