/**
 * The rate year the visitor has chosen on the current page.
 *
 * `AarVaelger` owns the choice and publishes it here, so copy outside the
 * calculator (`AarIndhold`) can follow it. `undefined` means no selector is
 * mounted, or it has not reported yet; the page then shows its default year.
 */
let valgt: number | undefined;
const lyttere = new Set<() => void>();

export function getValgtAar(): number | undefined {
  return valgt;
}

/** The server renders the default year. */
export function getServerValgtAar(): undefined {
  return undefined;
}

export function setValgtAar(aar: number | undefined): void {
  if (aar === valgt) return;
  valgt = aar;
  for (const lytter of lyttere) lytter();
}

export function subscribeValgtAar(lytter: () => void): () => void {
  lyttere.add(lytter);
  return () => {
    lyttere.delete(lytter);
  };
}
