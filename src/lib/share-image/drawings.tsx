import type { ReactElement } from "react";
import type { Motif } from "./motif";

/*
 * One flat drawing per topic, 480 x 630, for the right side of the share
 * image. Hex values because the image renderer does not read CSS variables;
 * they are the petrol scale from globals.css plus one warm highlight, which
 * marks the answer in each drawing.
 */
const BG = "#13666a";
const DEEP = "#0c4245";
const DARK = "#0a3437";
const MID = "#2a7e81";
const SOFT = "#7cbabb";
const PALE = "#d5ebeb";
const PAPER = "#f5f7f7";
const WARM = "#f2b84b";

const calendarDays = Array.from({ length: 28 }, (_, i) => ({
  x: 92 + (i % 7) * 44,
  y: 292 + Math.floor(i / 7) * 52,
  marked: i === 16,
  past: i < 16,
}));

const drawings: Record<Motif, ReactElement> = {
  answer: (
    <g>
      <rect x="100" y="110" width="280" height="410" rx="34" fill={PAPER} />
      <rect x="132" y="146" width="216" height="84" rx="14" fill={DEEP} />
      <rect x="258" y="176" width="66" height="24" rx="12" fill={WARM} />
      {[0, 1, 2].flatMap((row) =>
        [0, 1, 2].map((col) => (
          <rect key={`${row}-${col}`} x={132 + col * 76} y={262 + row * 76} width="64" height="60" rx="14" fill={col === 2 ? SOFT : PALE} />
        )),
      )}
      <rect x="284" y="414" width="64" height="60" rx="14" fill={WARM} />
      <rect x="302" y="434" width="28" height="7" rx="3.5" fill={DARK} />
      <rect x="302" y="448" width="28" height="7" rx="3.5" fill={DARK} />
    </g>
  ),
  calendar: (
    <g>
      <rect x="62" y="130" width="356" height="390" rx="28" fill={PAPER} />
      <path d="M62 158a28 28 0 0 1 28-28h300a28 28 0 0 1 28 28v82H62z" fill={DEEP} />
      <rect x="140" y="96" width="22" height="74" rx="11" fill={SOFT} />
      <rect x="318" y="96" width="22" height="74" rx="11" fill={SOFT} />
      <rect x="92" y="188" width="150" height="22" rx="11" fill={PALE} />
      {calendarDays.map((d) => (
        <rect key={`${d.x}-${d.y}`} x={d.x} y={d.y} width="30" height="30" rx="8" fill={d.past ? SOFT : PALE} />
      ))}
      <circle cx="195" cy="411" r="36" fill={WARM} />
      <path d="M179 412l12 12 22-25" fill="none" stroke={DARK} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  clock: (
    <g>
      <circle cx="240" cy="315" r="182" fill={DEEP} />
      <circle cx="240" cy="315" r="154" fill={PAPER} />
      <path d="M240 315V161a154 154 0 0 1 133 231z" fill={WARM} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x="235" y="176" width="10" height={i % 3 === 0 ? 30 : 16} rx="5" fill={DEEP} transform={`rotate(${i * 30} 240 315)`} />
      ))}
      <path d="M240 315V212" stroke={DARK} strokeWidth="16" strokeLinecap="round" />
      <path d="M240 315l78 45" stroke={DARK} strokeWidth="16" strokeLinecap="round" />
      <circle cx="240" cy="315" r="15" fill={DARK} />
    </g>
  ),
  road: (
    <g>
      <rect width="480" height="330" fill={SOFT} />
      <circle cx="342" cy="150" r="54" fill={WARM} />
      <path d="M0 290c70-58 150-66 226-22 74-56 168-60 254-8v110H0z" fill={MID} />
      <path d="M0 350c120-54 330-54 480 0v280H0z" fill={DEEP} />
      <path d="M214 334h34c-8 40 96 78 60 140-22 40-64 84-76 156H-6c40-108 214-120 226-184 10-44-30-66-6-112z" fill={PAPER} />
      <path d="M232 352c-2 34 58 66 42 108-26 58-104 92-140 170" fill="none" stroke={BG} strokeWidth="8" strokeLinecap="round" strokeDasharray="26 26" />
      <path d="M372 296c-36 0-60 26-60 58 0 44 60 98 60 98s60-54 60-98c0-32-24-58-60-58z" fill={WARM} />
      <circle cx="372" cy="354" r="22" fill={DARK} />
    </g>
  ),
  house: (
    <g>
      <rect y="470" width="480" height="160" fill={DEEP} />
      <rect x="318" y="176" width="42" height="110" fill={DEEP} />
      <path d="M96 290h288v190H96z" fill={PAPER} />
      <path d="M240 138L58 302h364z" fill={DARK} />
      <rect x="134" y="338" width="72" height="66" rx="6" fill={WARM} />
      <path d="M170 338v66M134 371h72" stroke={PAPER} strokeWidth="7" />
      <path d="M262 350a10 10 0 0 1 10-10h58a10 10 0 0 1 10 10v130h-78z" fill={MID} />
      <circle cx="324" cy="416" r="6" fill={PAPER} />
      <circle cx="240" cy="246" r="20" fill={SOFT} />
      <path d="M0 480h480" stroke={SOFT} strokeWidth="8" />
    </g>
  ),
  money: (
    <g>
      {[
        [92, 3, PALE],
        [198, 5, SOFT],
        [304, 8, WARM],
      ].map(([x, count, top]) =>
        Array.from({ length: count as number }, (_, i) => {
          const y = 486 - i * 40;
          const last = i === (count as number) - 1;
          return (
            <g key={`${x}-${i}`}>
              <rect x={x as number} y={y} width="92" height="34" rx="12" fill={last ? (top as string) : PAPER} />
              <rect x={(x as number) + 14} y={y + 13} width="64" height="8" rx="4" fill={last ? DEEP : SOFT} />
            </g>
          );
        }),
      )}
      <path d="M62 536h356" stroke={DARK} strokeWidth="12" strokeLinecap="round" />
      <path d="M100 330l92-76 58 32 84-128" fill="none" stroke={DEEP} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M284 150l58-4 2 58" fill="none" stroke={DEEP} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  percent: (
    <g>
      <circle cx="240" cy="315" r="184" fill={DEEP} />
      <path d="M240 315V131a184 184 0 0 1 175 241z" fill={WARM} />
      <circle cx="240" cy="315" r="124" fill={PAPER} />
      <circle cx="202" cy="276" r="24" fill="none" stroke={DARK} strokeWidth="15" />
      <circle cx="278" cy="354" r="24" fill="none" stroke={DARK} strokeWidth="15" />
      <path d="M288 258l-96 114" stroke={DARK} strokeWidth="16" strokeLinecap="round" />
    </g>
  ),
  health: (
    <g>
      <path d="M240 508C120 420 62 350 62 270c0-60 44-104 98-104 34 0 62 18 80 48 18-30 46-48 80-48 54 0 98 44 98 104 0 80-58 150-178 238z" fill={PAPER} />
      <path d="M62 318h96l30-62 44 122 36-88 18 28h132" fill="none" stroke={WARM} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  food: (
    <g>
      <circle cx="240" cy="330" r="190" fill={DEEP} />
      <circle cx="240" cy="330" r="162" fill={PAPER} />
      <circle cx="240" cy="330" r="118" fill={PALE} />
      <path d="M240 330V212a118 118 0 0 1 102 177z" fill={WARM} />
      <path d="M240 330l102 59a118 118 0 0 1-204 0z" fill={MID} />
      <path d="M240 212v118l102 59M240 330l-102 59" fill="none" stroke={PAPER} strokeWidth="10" />
    </g>
  ),
  family: (
    <g>
      <path d="M92 300a148 148 0 0 1 148-148v148z" fill={WARM} />
      <path d="M92 300h296c0 82-62 134-148 134S92 382 92 300z" fill={PAPER} />
      <path d="M388 300l34-88h34" fill="none" stroke={DARK} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M176 424l-30 54M304 424l30 54" stroke={DARK} strokeWidth="14" strokeLinecap="round" />
      <circle cx="142" cy="492" r="40" fill={DARK} />
      <circle cx="142" cy="492" r="16" fill={SOFT} />
      <circle cx="338" cy="492" r="40" fill={DARK} />
      <circle cx="338" cy="492" r="16" fill={SOFT} />
      <path d="M128 338h224" stroke={PALE} strokeWidth="12" strokeLinecap="round" />
    </g>
  ),
  measure: (
    <g>
      <path d="M96 140v356h316z" fill={PAPER} />
      <path d="M160 296v136h122z" fill={BG} />
      <rect x="60" y="516" width="372" height="58" rx="10" fill={WARM} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={82 + i * 28} y="516" width="6" height={i % 3 === 0 ? 34 : 20} fill={DARK} />
      ))}
      <path d="M96 466h30v30" fill="none" stroke={DEEP} strokeWidth="8" />
      <circle cx="350" cy="196" r="60" fill={DEEP} />
      <path d="M322 184h56M322 208h56" stroke={PAPER} strokeWidth="13" strokeLinecap="round" />
    </g>
  ),
  build: (
    <g>
      {[0, 1, 2, 3].flatMap((row) =>
        [0, 1, 2].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={66 + col * 120}
            y={90 + row * 116}
            width="108"
            height="104"
            rx="8"
            fill={row === 1 && col === 1 ? WARM : (row + col) % 2 === 0 ? PAPER : PALE}
          />
        )),
      )}
      <path d="M66 572h348M66 556v32M414 556v32" stroke={PAPER} strokeWidth="9" strokeLinecap="round" />
    </g>
  ),
  study: (
    <g>
      <path d="M130 306v116c0 34 50 62 110 62s110-28 110-62V306z" fill={PALE} />
      <path d="M240 160L40 262l200 102 200-102z" fill={PAPER} />
      <path d="M240 262l150 34v128" fill="none" stroke={WARM} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M390 420l-24 62h48z" fill={WARM} />
      <circle cx="240" cy="262" r="16" fill={DARK} />
    </g>
  ),
  energy: (
    <g>
      <circle cx="240" cy="272" r="172" fill={DEEP} />
      <path d="M240 132a136 136 0 0 0-78 247c14 10 22 26 22 43v14h112v-14c0-17 8-33 22-43a136 136 0 0 0-78-247z" fill={PAPER} />
      <path d="M262 192l-70 100h42l-16 78 72-104h-44z" fill={WARM} />
      <rect x="184" y="452" width="112" height="22" rx="11" fill={SOFT} />
      <rect x="196" y="486" width="88" height="22" rx="11" fill={SOFT} />
      <rect x="212" y="520" width="56" height="20" rx="10" fill={SOFT} />
    </g>
  ),
};

export function Drawing({ motif }: { motif: Motif }) {
  return (
    <svg width="480" height="630" viewBox="0 0 480 630" fill="none">
      <rect width="480" height="630" fill={BG} />
      {drawings[motif]}
    </svg>
  );
}
