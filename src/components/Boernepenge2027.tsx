import { BOERNEUNGEYDELSE_2026, MAANEDER_DA, aarligBelob, boerneSatserFor, udbetalingsdatoerAar } from "@/lib/borneungeydelse";
import { formatBelob } from "@/lib/format";
import { satserFor } from "@/lib/satser";

/** The day both sources below were read and compared with `satser/2027.ts`. */
const LAEST = "22. december 2026";

const kr = (n: number) => `${formatBelob(n, "da")} kr.`;
const dag = (d: Date) => `${d.getDate()}. ${MAANEDER_DA[d.getMonth()]}`;
const liste = (dele: string[]) => `${dele.slice(0, -1).join(", ")} og ${dele.at(-1)}`;

/** Payment dates for 2027 and what changes from 2026, from the rate files. */
export default function Boernepenge2027() {
  const kvartal = udbetalingsdatoerAar(2027, "kvartal");
  const maaned = udbetalingsdatoerAar(2027, "maaned");
  const flyttet = maaned.filter((u) => u.forskudt);
  const foer = boerneSatserFor(2026);
  const nu = boerneSatserFor(2027);
  const y2026 = satserFor(2026).boerneydelse;
  const y2027 = satserFor(2027).boerneydelse;

  return (
    <>
      <h2>Udbetalingsdatoer 2027</h2>
      <p>
        <strong>Børneydelse (0-14 år)</strong> udbetales {liste(kvartal.map((u) => dag(u.betalingsdato)))}.
      </p>
      <p>
        <strong>Ungeydelse (15-17 år)</strong> udbetales hver måned: {liste(maaned.map((u) => dag(u.betalingsdato)))}.
        Den 20. falder i en weekend eller på en helligdag i {liste(flyttet.map((u) => MAANEDER_DA[u.maaned - 1]))},
        og så kommer pengene hverdagen inden.
      </p>

      <h2>Hvad ændrer sig fra 2026 til 2027?</h2>
      <p>
        Satserne stiger i alle aldersgrupper. Grænsen for, hvornår ydelsen bliver sat ned, stiger fra{" "}
        {kr(y2026.aftrapningGraense)} i 2026 til {kr(y2027.aftrapningGraense)}
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Alder</th>
              <th>2026</th>
              <th>2027</th>
              <th>Mere pr. år</th>
            </tr>
          </thead>
          <tbody>
            {nu.map((sats, i) => (
              <tr key={sats.alder}>
                <td>{sats.alder}</td>
                <td>{kr(foer[i].hel)} pr. {sats.intervalNavn}</td>
                <td>{kr(sats.hel)} pr. {sats.intervalNavn}</td>
                <td>{kr(aarligBelob(sats) - aarligBelob(foer[i]))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm">
        Kilder: <a href={BOERNEUNGEYDELSE_2026.source} target="_blank" rel="noopener noreferrer">borger.dk</a> (satser,
        indkomstgrænse og udbetalingsdage) og{" "}
        <a href={y2027.source} target="_blank" rel="noopener noreferrer">Skatte- og Vækstministeriet</a> (satser og
        indkomstgrænse), læst {LAEST}. Datoerne er regnet ud fra reglen på borger.dk.
      </p>
    </>
  );
}
