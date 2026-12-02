// Animal parts for <Character>: ears (behind the head), head, face, and body
// marks. All in the shared 200×220 space; the head is centred at (100, 92).
import type { ReactNode } from 'react';
import type { Animal } from './registry';
import { BLUSH, INK, shade } from './color';

export interface AnimalLook {
  fur: string;
  inner: string;
  muzzle: string;
  /** Belly patch on the body, if any. */
  belly?: string;
}

export const ANIMAL_LOOKS: Record<Animal, AnimalLook> = {
  bear: { fur: '#C68A5C', inner: '#E9C3A0', muzzle: '#F4E3CF' },
  cat: { fur: '#F0B27A', inner: '#F7C6C0', muzzle: '#FBE6D2' },
  rabbit: { fur: '#F4EDE6', inner: '#F7C6C0', muzzle: '#FFFFFF' },
  owl: { fur: '#8A6A4E', inner: '#B4906F', muzzle: '#EAD9C4', belly: '#D8C2A6' },
  penguin: { fur: '#2F3640', inner: '#2F3640', muzzle: '#FFFFFF', belly: '#FFFFFF' },
  giraffe: { fur: '#F2C25C', inner: '#E2A84A', muzzle: '#F8DFA0' },
  elephant: { fur: '#A9B4C2', inner: '#F2BFC4', muzzle: '#A9B4C2' },
  zebra: { fur: '#F7F5F0', inner: '#3A3A3A', muzzle: '#4A4A4A' },
  lion: { fur: '#E8B04A', inner: '#F3D08C', muzzle: '#FBE8C4' },
};

const LION_MANE = '#B8692E';

function Eyes({ y = 92, dx = 20, r = 5.5 }: { y?: number; dx?: number; r?: number }) {
  return (
    <g>
      {[100 - dx, 100 + dx].map((x) => (
        <g key={x}>
          <circle cx={x} cy={y} r={r} fill={INK} />
          <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.3} fill="#FFFFFF" />
        </g>
      ))}
    </g>
  );
}

function Blush({ y = 110, dx = 34 }: { y?: number; dx?: number }) {
  return (
    <g fill={BLUSH} opacity={0.85}>
      <ellipse cx={100 - dx} cy={y} rx={9} ry={6} />
      <ellipse cx={100 + dx} cy={y} rx={9} ry={6} />
    </g>
  );
}

function Smile({ y = 113, w = 6 }: { y?: number; w?: number }) {
  return (
    <path
      d={`M${100 - w} ${y} Q100 ${y + 6} ${100 + w} ${y}`}
      fill="none"
      stroke={INK}
      strokeWidth={2}
      strokeLinecap="round"
    />
  );
}

function mirror(node: (sx: 1 | -1) => ReactNode) {
  return (
    <>
      {node(1)}
      <g transform="translate(200 0) scale(-1 1)">{node(-1)}</g>
    </>
  );
}

// ---------------------------------------------------------------------------

export function Ears({ animal }: { animal: Animal }) {
  const l = ANIMAL_LOOKS[animal];
  switch (animal) {
    case 'bear':
      return mirror(() => (
        <g>
          <circle cx={54} cy={48} r={20} fill={l.fur} />
          <circle cx={54} cy={48} r={11} fill={l.inner} />
        </g>
      ));
    case 'lion':
      return (
        <g>
          <circle cx={100} cy={94} r={66} fill={LION_MANE} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 64} cy={94 + Math.sin(a) * 64} r={14} fill={LION_MANE} />;
          })}
          {mirror(() => (
            <g>
              <circle cx={58} cy={46} r={15} fill={l.fur} />
              <circle cx={58} cy={46} r={8} fill={l.inner} />
            </g>
          ))}
        </g>
      );
    case 'cat':
      return mirror(() => (
        <g>
          <path d="M48 72 L54 22 L92 46 Z" fill={l.fur} strokeLinejoin="round" />
          <path d="M57 62 L60 36 L80 49 Z" fill={l.inner} />
        </g>
      ));
    case 'rabbit':
      return mirror(() => (
        <g transform="rotate(-10 78 40)">
          <ellipse cx={78} cy={30} rx={14} ry={30} fill={l.fur} />
          <ellipse cx={78} cy={32} rx={7} ry={21} fill={l.inner} />
        </g>
      ));
    case 'owl':
      return mirror(() => <path d="M50 60 L54 28 L80 44 Z" fill={shade(l.fur, -0.15)} />);
    case 'penguin':
      return null;
    case 'giraffe':
      return (
        <g>
          {mirror(() => (
            <g>
              <rect x={77} y={14} width={7} height={30} rx={3.5} fill={shade(l.fur, -0.35)} />
              <circle cx={80.5} cy={14} r={6.5} fill={shade(l.fur, -0.45)} />
              <ellipse cx={46} cy={74} rx={19} ry={9} transform="rotate(-24 46 74)" fill={l.fur} />
              <ellipse cx={47} cy={74} rx={11} ry={4.5} transform="rotate(-24 46 74)" fill={l.inner} />
            </g>
          ))}
        </g>
      );
    case 'elephant':
      return mirror(() => (
        <g>
          <ellipse cx={44} cy={94} rx={34} ry={40} fill={shade(l.fur, -0.08)} />
          <ellipse cx={46} cy={96} rx={21} ry={27} fill={l.inner} />
        </g>
      ));
    case 'zebra':
      return (
        <g>
          {mirror(() => (
            <g transform="rotate(-18 66 38)">
              <ellipse cx={66} cy={36} rx={11} ry={21} fill={l.fur} />
              <ellipse cx={66} cy={38} rx={5} ry={13} fill={l.inner} />
            </g>
          ))}
          <path d="M84 40 Q100 14 116 40 Z" fill={INK} />
        </g>
      );
  }
}

export function Head({ animal }: { animal: Animal }) {
  const l = ANIMAL_LOOKS[animal];
  if (animal === 'giraffe') return <ellipse cx={100} cy={94} rx={52} ry={56} fill={l.fur} />;
  return <circle cx={100} cy={92} r={56} fill={l.fur} />;
}

export function Face({ animal }: { animal: Animal }) {
  const l = ANIMAL_LOOKS[animal];
  switch (animal) {
    case 'bear':
    case 'lion':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={21} ry={15} fill={l.muzzle} />
          <ellipse cx={100} cy={105} rx={6.5} ry={4.5} fill={INK} />
          <Smile y={113} />
        </g>
      );
    case 'cat':
      return (
        <g>
          <Eyes />
          <Blush />
          <path d="M95 104 L105 104 L100 110 Z" fill="#E98A8A" />
          <path d="M92 112 Q96 117 100 112 Q104 117 108 112" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          <g stroke={shade(l.fur, -0.35)} strokeWidth={1.5} strokeLinecap="round">
            <path d="M58 104 L76 107 M58 114 L76 112" />
            <path d="M142 104 L124 107 M142 114 L124 112" />
          </g>
        </g>
      );
    case 'rabbit':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={106} rx={5} ry={3.5} fill="#E98A8A" />
          <path d="M100 109 L100 113 M94 114 Q100 119 106 114" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case 'owl':
      return (
        <g>
          <circle cx={80} cy={90} r={22} fill={l.muzzle} />
          <circle cx={120} cy={90} r={22} fill={l.muzzle} />
          <Eyes y={90} r={8} />
          <path d="M94 104 L106 104 L100 115 Z" fill="#F2A03D" />
          <Blush y={114} dx={36} />
        </g>
      );
    case 'penguin':
      return (
        <g>
          <circle cx={82} cy={98} r={28} fill={l.muzzle} />
          <circle cx={118} cy={98} r={28} fill={l.muzzle} />
          <Eyes y={94} />
          <path d="M92 106 L108 106 L100 116 Z" fill="#F2A03D" />
          <Blush y={112} dx={32} />
        </g>
      );
    case 'giraffe':
      return (
        <g>
          <g fill={l.inner}>
            <circle cx={68} cy={66} r={8} />
            <circle cx={132} cy={72} r={6} />
            <circle cx={122} cy={52} r={4.5} />
            <circle cx={78} cy={50} r={4} />
          </g>
          <Eyes y={88} />
          <Blush y={104} dx={38} />
          <ellipse cx={100} cy={118} rx={27} ry={19} fill={l.muzzle} />
          <g fill={shade(l.fur, -0.4)}>
            <ellipse cx={91} cy={115} rx={3} ry={4} />
            <ellipse cx={109} cy={115} rx={3} ry={4} />
          </g>
        </g>
      );
    case 'elephant':
      return (
        <g>
          <Eyes y={86} dx={22} />
          <Blush y={102} dx={34} />
          <path d="M88 98 Q86 128 94 140 Q102 150 114 140 L110 134 Q102 138 101 128 Q100 112 112 98 Z" fill={shade(l.fur, -0.1)} />
          <path d="M95 120 L106 120 M95 128 L104 128" stroke={shade(l.fur, -0.2)} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case 'zebra':
      return (
        <g>
          <g fill={INK}>
            <path d="M72 50 Q84 56 80 66 Q76 58 66 56 Z" />
            <path d="M128 50 Q116 56 120 66 Q124 58 134 56 Z" />
            <path d="M96 38 L104 38 L102 62 L98 62 Z" />
          </g>
          <Eyes y={88} />
          <Blush y={104} dx={38} />
          <ellipse cx={100} cy={120} rx={26} ry={18} fill={l.muzzle} />
          <g fill={shade(l.muzzle, 0.35)}>
            <ellipse cx={91} cy={118} rx={3} ry={4} />
            <ellipse cx={109} cy={118} rx={3} ry={4} />
          </g>
        </g>
      );
  }
}

const BODY_PATH = 'M42 220 L42 182 Q42 142 100 142 Q158 142 158 182 L158 220 Z';
export { BODY_PATH };

export function Body({ animal }: { animal: Animal }) {
  const l = ANIMAL_LOOKS[animal];
  return (
    <g>
      <path d={BODY_PATH} fill={animal === 'lion' ? LION_MANE : l.fur} />
      {animal === 'lion' && <path d="M56 220 L56 186 Q56 154 100 154 Q144 154 144 186 L144 220 Z" fill={l.fur} />}
      {l.belly && <ellipse cx={100} cy={196} rx={34} ry={34} fill={l.belly} />}
    </g>
  );
}
