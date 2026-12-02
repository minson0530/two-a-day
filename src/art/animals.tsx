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
  /** Body color when it differs from the head (panda, goose…). */
  body?: string;
  /** Mane around the head (lion, haetae). */
  mane?: string;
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
  lion: { fur: '#E8B04A', inner: '#F3D08C', muzzle: '#FBE8C4', mane: '#B8692E' },
  // Basic
  fox: { fur: '#E8834A', inner: '#FBE6D2', muzzle: '#FFF8F0' },
  dog: { fur: '#D9A066', inner: '#A8693D', muzzle: '#F6E3C8' },
  hedgehog: { fur: '#F1D6B8', inner: '#7A5C48', muzzle: '#FBEBDA', body: '#7A5C48', belly: '#F1D6B8' },
  duck: { fur: '#FFF3C4', inner: '#F2A03D', muzzle: '#F2A03D' },
  panda: { fur: '#FFFFFF', inner: '#2F3640', muzzle: '#FFFFFF', body: '#2F3640', belly: '#FFFFFF' },
  // Kenya
  cheetah: { fur: '#EDB95A', inner: '#F8DFA8', muzzle: '#FBEBCB' },
  // Toronto
  raccoon: { fur: '#A3A9B2', inner: '#4A4F57', muzzle: '#F4F4F4' },
  beaver: { fur: '#9A6A45', inner: '#6F4528', muzzle: '#D9B48F' },
  moose: { fur: '#8A5A3C', inner: '#E8D2A8', muzzle: '#B98A64' },
  goose: { fur: '#33363D', inner: '#33363D', muzzle: '#FFFFFF', body: '#9C8F80', belly: '#EDE6DA' },
  'polar-bear': { fur: '#F7F6F0', inner: '#E6E1D4', muzzle: '#FFFFFF' },
  // Korean
  magpie: { fur: '#2B2F38', inner: '#3F6FA8', muzzle: '#FFFFFF', belly: '#FFFFFF' },
  jindo: { fur: '#F4EADB', inner: '#F2C1B8', muzzle: '#FFFFFF' },
  squirrel: { fur: '#C8773F', inner: '#F3C9A0', muzzle: '#F7E2CA' },
  tiger: { fur: '#F09A3E', inner: '#FFFFFF', muzzle: '#FFF6EA' },
  haetae: { fur: '#8FD1C1', inner: '#F6B93B', muzzle: '#FFF6E0', mane: '#3E8F80' },
  // Paris
  poodle: { fur: '#F6E4EC', inner: '#E9C7D6', muzzle: '#FFF6FA' },
  pigeon: { fur: '#A2ABBD', inner: '#6E8C8A', muzzle: '#3A3A44', body: '#8E98AC', belly: '#B7A4C9' },
  swan: { fur: '#F1ECF4', inner: '#F2A03D', muzzle: '#F2A03D', body: '#F1ECF4' },
};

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
    case 'haetae':
      return (
        <g>
          <circle cx={100} cy={94} r={66} fill={l.mane} />
          {Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 64} cy={94 + Math.sin(a) * 64} r={14} fill={l.mane} />;
          })}
          {animal === 'haetae' && <path d="M92 34 L100 8 L108 34 Z" fill={l.inner} />}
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
    case 'fox':
      return mirror(() => (
        <g>
          <path d="M44 76 L50 14 L94 44 Z" fill={l.fur} />
          <path d="M54 62 L56 30 L80 46 Z" fill={l.inner} />
          <path d="M50 14 L47 40 L62 24 Z" fill={INK} />
        </g>
      ));
    case 'jindo':
      return mirror(() => (
        <g>
          <path d="M46 70 L56 18 L90 44 Z" fill={l.fur} />
          <path d="M56 60 L61 32 L80 47 Z" fill={l.inner} />
        </g>
      ));
    case 'raccoon':
      return mirror(() => (
        <g>
          <path d="M46 70 L52 24 L88 44 Z" fill={shade(l.fur, -0.1)} />
          <path d="M55 60 L58 36 L77 47 Z" fill={l.muzzle} />
        </g>
      ));
    case 'squirrel':
      return mirror(() => (
        <g>
          <ellipse cx={62} cy={36} rx={13} ry={22} transform="rotate(-16 62 36)" fill={l.fur} />
          <ellipse cx={63} cy={40} rx={6} ry={13} transform="rotate(-16 62 36)" fill={l.inner} />
          <path d="M56 14 L60 2 L68 16 Z" fill={shade(l.fur, -0.25)} />
        </g>
      ));
    case 'dog':
    case 'duck':
    case 'swan':
    case 'pigeon':
    case 'magpie':
    case 'goose':
      return null;
    case 'poodle':
      return (
        <g fill={shade(l.fur, -0.04)}>
          {[[100, 34, 20], [84, 40, 14], [116, 40, 14]].map(([x, y, r]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
    case 'hedgehog':
      return (
        <g fill={l.inner}>
          {Array.from({ length: 13 }, (_, i) => {
            const a = Math.PI * (0.92 + (1.16 * i) / 12);
            const x = 100 + Math.cos(a) * 58;
            const y = 96 + Math.sin(a) * 58;
            const tx = 100 + Math.cos(a) * 80;
            const ty = 96 + Math.sin(a) * 80;
            const nx = Math.cos(a + Math.PI / 2) * 13;
            const ny = Math.sin(a + Math.PI / 2) * 13;
            return <path key={i} d={`M${x - nx} ${y - ny} L${tx} ${ty} L${x + nx} ${y + ny} Z`} />;
          })}
          {mirror(() => <circle cx={60} cy={54} r={11} fill={shade(l.fur, -0.12)} />)}
        </g>
      );
    case 'panda':
    case 'beaver':
    case 'polar-bear':
    case 'cheetah':
    case 'tiger':
      return mirror(() => (
        <g>
          <circle cx={56} cy={46} r={animal === 'beaver' ? 13 : 18} fill={animal === 'panda' ? l.inner : animal === 'tiger' ? INK : shade(l.fur, -0.08)} />
          <circle cx={56} cy={46} r={animal === 'beaver' ? 6 : 9} fill={animal === 'panda' ? shade(l.inner, 0.15) : l.inner} />
        </g>
      ));
    case 'moose':
      return mirror(() => (
        <g>
          <path d="M70 46 L56 34 Q30 30 18 8 Q30 12 34 4 Q40 14 46 6 Q50 16 58 10 Q60 24 76 38 Z" fill={l.inner} />
          <ellipse cx={46} cy={70} rx={16} ry={8} transform="rotate(-24 46 70)" fill={l.fur} />
        </g>
      ));
  }
}

export function Head({ animal }: { animal: Animal }) {
  const l = ANIMAL_LOOKS[animal];
  if (animal === 'giraffe' || animal === 'moose') return <ellipse cx={100} cy={94} rx={52} ry={56} fill={l.fur} />;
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
    case 'fox':
      return (
        <g>
          <path d="M44 100 Q60 140 100 140 Q140 140 156 100 Q130 118 100 104 Q70 118 44 100 Z" fill={l.muzzle} />
          <Eyes y={88} />
          <Blush y={110} dx={36} />
          <ellipse cx={100} cy={110} rx={6} ry={4.5} fill={INK} />
          <Smile y={118} />
        </g>
      );
    case 'dog':
    case 'jindo':
    case 'poodle':
      return (
        <g>
          {animal === 'dog' &&
            mirror(() => <ellipse cx={46} cy={88} rx={15} ry={30} transform="rotate(16 46 88)" fill={l.inner} />)}
          {animal === 'poodle' &&
            mirror(() => (
              <g fill={shade(l.fur, -0.04)}>
                <circle cx={46} cy={84} r={14} />
                <circle cx={44} cy={104} r={14} />
                <circle cx={48} cy={122} r={12} />
              </g>
            ))}
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={114} rx={22} ry={16} fill={l.muzzle} />
          <ellipse cx={100} cy={106} rx={7} ry={5} fill={INK} />
          <Smile y={115} />
          {animal === 'dog' && <path d="M96 119 Q100 130 104 119 Z" fill="#E98A8A" />}
        </g>
      );
    case 'hedgehog':
      return (
        <g>
          <Eyes y={94} dx={18} />
          <Blush y={110} dx={30} />
          <ellipse cx={100} cy={112} rx={16} ry={11} fill={l.muzzle} />
          <circle cx={100} cy={106} r={5} fill={INK} />
          <Smile y={115} w={5} />
        </g>
      );
    case 'duck':
    case 'swan':
      return (
        <g>
          {animal === 'duck' && <path d="M96 38 Q100 22 108 30 Q104 32 104 40 Z" fill={shade(l.fur, -0.12)} />}
          <Eyes y={88} />
          <Blush y={104} dx={36} />
          {animal === 'swan' && <path d="M84 104 Q100 96 116 104 L112 110 L88 110 Z" fill={INK} />}
          <ellipse cx={100} cy={114} rx={22} ry={9} fill={l.muzzle} />
          <path d="M80 114 Q100 124 120 114" fill="none" stroke={shade(l.muzzle, -0.2)} strokeWidth={2} />
        </g>
      );
    case 'panda':
      return (
        <g>
          <ellipse cx={78} cy={92} rx={13} ry={16} transform="rotate(24 78 92)" fill={l.inner} />
          <ellipse cx={122} cy={92} rx={13} ry={16} transform="rotate(-24 122 92)" fill={l.inner} />
          {[80, 120].map((x) => (
            <g key={x}>
              <circle cx={x} cy={92} r={5} fill="#FFFFFF" />
              <circle cx={x + 1} cy={91} r={2} fill={INK} />
            </g>
          ))}
          <Blush y={112} dx={36} />
          <ellipse cx={100} cy={108} rx={7} ry={5} fill={INK} />
          <Smile y={116} />
        </g>
      );
    case 'cheetah':
    case 'tiger':
      return (
        <g>
          {animal === 'cheetah' ? (
            <g fill={shade(l.fur, -0.45)}>
              {[[70, 64], [84, 52], [116, 52], [130, 64], [100, 46], [62, 84], [138, 84]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r={3.5} />
              ))}
              <path d="M78 96 Q74 108 80 120" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
              <path d="M122 96 Q126 108 120 120" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            </g>
          ) : (
            <g fill={INK}>
              <path d="M94 38 L100 58 L106 38 Z" />
              <path d="M80 42 L90 58 L84 40 Z" />
              <path d="M120 42 L110 58 L116 40 Z" />
              <path d="M46 92 L66 96 L46 100 Z" />
              <path d="M154 92 L134 96 L154 100 Z" />
            </g>
          )}
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={21} ry={14} fill={l.muzzle} />
          <path d="M94 104 L106 104 L100 110 Z" fill={animal === 'tiger' ? INK : '#C9756A'} />
          <Smile y={114} />
        </g>
      );
    case 'raccoon':
      return (
        <g>
          <path d="M44 92 Q56 72 82 84 Q100 92 118 84 Q144 72 156 92 Q144 106 120 100 Q100 96 80 100 Q56 106 44 92 Z" fill={l.inner} />
          {[80, 120].map((x) => (
            <g key={x}>
              <circle cx={x} cy={90} r={6} fill="#FFFFFF" />
              <circle cx={x + 1} cy={90} r={3.5} fill={INK} />
            </g>
          ))}
          <ellipse cx={100} cy={116} rx={22} ry={15} fill={l.muzzle} />
          <ellipse cx={100} cy={109} rx={6} ry={4.5} fill={INK} />
          <Smile y={117} />
          <Blush y={114} dx={38} />
        </g>
      );
    case 'beaver':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={22} ry={15} fill={l.muzzle} />
          <ellipse cx={100} cy={104} rx={8} ry={5} fill={l.inner} />
          <rect x={92} y={116} width={7} height={10} rx={2} fill="#FFFFFF" />
          <rect x={101} y={116} width={7} height={10} rx={2} fill="#FFFFFF" />
        </g>
      );
    case 'moose':
      return (
        <g>
          <Eyes y={84} />
          <Blush y={100} dx={38} />
          <ellipse cx={100} cy={122} rx={30} ry={22} fill={l.muzzle} />
          <g fill={shade(l.fur, -0.4)}>
            <ellipse cx={89} cy={118} rx={4} ry={5} />
            <ellipse cx={111} cy={118} rx={4} ry={5} />
          </g>
          <path d="M92 132 Q100 136 108 132" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        </g>
      );
    case 'goose':
      return (
        <g>
          {mirror(() => <ellipse cx={70} cy={114} rx={16} ry={12} transform="rotate(-20 70 114)" fill={l.muzzle} />)}
          {[80, 120].map((x) => (
            <g key={x}>
              <circle cx={x} cy={88} r={7} fill="#FFFFFF" />
              <circle cx={x + 1} cy={88} r={4} fill={INK} />
            </g>
          ))}
          <ellipse cx={100} cy={108} rx={14} ry={7} fill="#1F2126" />
          <Blush y={100} dx={36} />
        </g>
      );
    case 'polar-bear':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={21} ry={15} fill={l.muzzle} />
          <ellipse cx={100} cy={105} rx={6.5} ry={4.5} fill={INK} />
          <Smile y={113} />
        </g>
      );
    case 'magpie':
    case 'pigeon':
      return (
        <g>
          {animal === 'magpie' && <path d="M60 60 Q100 30 140 60 Q120 50 100 50 Q80 50 60 60 Z" fill={l.inner} opacity={0.7} />}
          {[80, 120].map((x) => (
            <g key={x}>
              <circle cx={x} cy={90} r={animal === 'pigeon' ? 8 : 7} fill={animal === 'pigeon' ? '#F2A03D' : '#FFFFFF'} />
              <circle cx={x + 1} cy={90} r={4} fill={INK} />
              <circle cx={x + 2.5} cy={88} r={1.3} fill="#FFFFFF" />
            </g>
          ))}
          <path d="M92 104 L108 104 L100 118 Z" fill={l.muzzle} />
          {animal === 'pigeon' && <ellipse cx={100} cy={103} rx={6} ry={3} fill="#F1F1F1" />}
          <Blush y={112} dx={34} />
        </g>
      );
    case 'squirrel':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={18} ry={13} fill={l.muzzle} />
          <ellipse cx={100} cy={105} rx={5} ry={3.5} fill={INK} />
          <path d="M94 112 Q100 117 106 112" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          <rect x={97} y={114} width={6} height={7} rx={1.5} fill="#FFFFFF" />
        </g>
      );
    case 'haetae':
      return (
        <g>
          <Eyes />
          <Blush />
          <ellipse cx={100} cy={112} rx={23} ry={16} fill={l.muzzle} />
          <ellipse cx={100} cy={105} rx={7} ry={4.5} fill={l.mane} />
          <path d="M88 116 Q100 126 112 116" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />
          <path d="M90 117 L92 123 L95 118 M110 117 L108 123 L105 118" fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={1} />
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
      <path d={BODY_PATH} fill={l.mane ?? l.body ?? l.fur} />
      {l.mane && <path d="M56 220 L56 186 Q56 154 100 154 Q144 154 144 186 L144 220 Z" fill={l.fur} />}
      {l.belly && <ellipse cx={100} cy={196} rx={34} ry={34} fill={l.belly} />}
    </g>
  );
}
