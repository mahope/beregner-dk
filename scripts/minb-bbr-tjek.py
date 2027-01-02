#!/usr/bin/env python3
"""Alert when the address lookup on minberegner.dk or minboligskat.dk stops answering.

The pages hide a failed lookup on purpose (/api/bbr answers 200 with
{"tilgaengelig": false}), so a dead Datafordeler key is invisible to visitors and to
uptime checks. Both were down unnoticed from 25 December 2026 to 2 January 2027. This
looks up the house the route tests already use. minberegner.dk must answer from both BBR
(area, year) and MAT (plot area); minboligskat.dk only uses BBR.

  minb-bbr-tjek.py                alert after two failed runs in a row, and once when it works again
  minb-bbr-tjek.py --toer         look up and print the result, no state and no notice
  minb-bbr-tjek.py --test-varsel  send a test notice through the alert relay

Runs from cron every hour. Needs the relay token in ~/.config/mahope/relay-token.
"""
import datetime as dt
import json
import os
import sys
import urllib.request

# Site, address and whether the answer must have the plot area from MAT.
SITES = (
    ("minberegner.dk", "https://minberegner.dk/api/bbr", True),
    ("minboligskat.dk", "https://minboligskat.dk/api/bbr/", False),
)
BUILDING = "0a3f508d-40c5-32b8-e044-0003ba298018"  # the house in src/app/api/bbr/route.test.ts
RELAY = "http://100.94.252.78:8099/relay/generic"
HOME = os.path.expanduser("~")
STATE = os.path.join(HOME, ".local", "state", "minb-bbr-tjek", "state.json")
FAILURES_BEFORE_NOTICE = 2
HOURS_BETWEEN_NOTICES = 24


def problem(url, needs_plot):
    """None when the lookup answers, otherwise what is missing."""
    req = urllib.request.Request(url, data=json.dumps({"husnummerId": BUILDING}).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "User-Agent": "minb-bbr-tjek"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            svar = json.load(r)
    except Exception as e:
        return f"/api/bbr svarer ikke ({type(e).__name__})"
    if not svar.get("tilgaengelig"):
        return "BBR-opslaget fejler. Oftest er nøglen DATAFORDELER_API_KEY afvist (401)"
    if not svar.get("fundet"):
        return "BBR finder ikke længere prøveadressen"
    if needs_plot and not svar.get("grundareal"):
        return "BBR virker, men matriklen (MAT) giver ikke grundareal"
    return None


def notice(title, text, level):
    """Send through the alert relay. False when it failed, so the next run tries again."""
    try:
        send(title, text, level)
        return True
    except Exception as e:
        print(f"notice not sent ({type(e).__name__})")
        return False


def send(title, text, level):
    with open(os.path.join(HOME, ".config", "mahope", "relay-token"), encoding="utf-8") as f:
        token = f.read().strip()
    body = {"title": title, "text": text, "level": level, "haster": False, "kilde": "web4-minb-bbr"}
    req = urllib.request.Request(RELAY, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json", "X-Relay-Token": token})
    with urllib.request.urlopen(req, timeout=30) as r:
        print(f"notice sent, relay HTTP {r.status}")


def main(argv):
    if "--test-varsel" in argv:
        return 0 if notice("Prøve: minberegner.dk adresseopslag", "Dette er kun en prøve af alarmen.", "info") else 1
    dry = "--toer" in argv
    states = {}
    if not dry and os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f:
            states = json.load(f)
    failed = False
    for site, url, needs_plot in SITES:
        fejl = problem(url, needs_plot)
        failed = failed or bool(fejl)
        now = dt.datetime.now(dt.timezone.utc)
        print(f"{now.isoformat(timespec='seconds')} {site}: {fejl or 'ok'}")
        if not dry:
            states[site] = follow_up(site, fejl, states.get(site), now)
            save(states)
    return 1 if failed else 0


def save(states):
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    with open(STATE + ".ny", "w", encoding="utf-8") as f:
        json.dump(states, f)
    os.replace(STATE + ".ny", STATE)


def follow_up(site, fejl, state, now):
    """Send a notice when one is due and return the new state for the site."""
    state = state or {"failures": 0, "notified": None}
    if not fejl:
        if state["notified"] and not notice(f"{site}: adresseopslaget virker igen", "Areal og byggeår bliver hentet igen.", "info"):
            return state
        return {"failures": 0, "notified": None}
    last = state["notified"] and dt.datetime.fromisoformat(state["notified"])
    due = not last or now - last >= dt.timedelta(hours=HOURS_BETWEEN_NOTICES)
    state["failures"] += 1
    if state["failures"] >= FAILURES_BEFORE_NOTICE and due:
        sent = notice(f"{site}: adresseopslaget er nede",
               f"{fejl}. Siden virker, men udfylder ikke areal og byggeår selv. Se README i beregner-dk, \"Adresseopslag\".", "error")
        if sent:
            state["notified"] = now.isoformat()
    return state


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
