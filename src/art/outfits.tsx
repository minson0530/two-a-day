// Hats, clothes and extras for <Character>, in the shared 200×220 space.
import { useId } from 'react';
import type { ClothesShape, ExtraShape, HatShape, Palette } from './registry';
import { BODY_PATH } from './animals';
import { shade } from './color';

export const DEFAULT_PART_PALETTE: Palette = { a: '#D9473B', b: '#7BC8A4', c: '#8A5A3C', d: '#FFFFFF' };

export function Hat({ shape, p }: { shape: HatShape; p: Palette }) {
  switch (shape) {
    case 'beret':
      return (
        <g>
          <ellipse cx={100} cy={46} rx={50} ry={12} fill={shade(p.a, -0.2)} />
          <ellipse cx={100} cy={38} rx={46} ry={17} fill={p.a} />
          <circle cx={100} cy={21} r={4} fill={shade(p.a, -0.2)} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <path d="M50 54 Q50 6 100 6 Q150 6 150 54 Z" fill={p.a} />
          <rect x={46} y={44} width={108} height={17} rx={8.5} fill={p.c} />
          <circle cx={100} cy={7} r={9} fill="#F2F2F2" />
        </g>
      );
    case 'chef':
      return (
        <g>
          <circle cx={76} cy={20} r={17} fill="#FFFFFF" />
          <circle cx={124} cy={20} r={17} fill="#FFFFFF" />
          <circle cx={100} cy={12} r={20} fill="#FFFFFF" />
          <rect x={68} y={20} width={64} height={26} rx={4} fill="#FFFFFF" />
          <rect x={68} y={38} width={64} height={8} rx={3} fill="#ECE6DF" />
        </g>
      );
    case 'safari':
      return (
        <g>
          <ellipse cx={100} cy={48} rx={66} ry={12} fill={p.a} />
          <path d="M64 48 Q64 16 100 16 Q136 16 136 48 Z" fill={shade(p.a, 0.12)} />
          <rect x={64} y={36} width={72} height={8} fill={p.c} />
        </g>
      );
    case 'gat':
      return (
        <g>
          <ellipse cx={100} cy={44} rx={72} ry={11} fill={p.a} opacity={0.88} />
          <path d="M76 44 L78 10 Q100 4 122 10 L124 44 Z" fill={p.a} />
          <rect x={77} y={34} width={46} height={6} fill={shade(p.a, 0.25)} />
        </g>
      );
    case 'earmuffs':
      return (
        <g>
          <path d="M46 96 Q46 22 100 22 Q154 22 154 96" fill="none" stroke={p.c} strokeWidth={7} />
          {[44, 156].map((x) => (
            <g key={x}>
              <circle cx={x} cy={98} r={18} fill={p.a} />
              <circle cx={x} cy={98} r={10} fill={p.d} />
            </g>
          ))}
        </g>
      );
    case 'bow':
      return (
        <g>
          <path d="M128 40 L104 24 L106 56 Z" fill={p.a} />
          <path d="M128 40 L152 24 L150 56 Z" fill={p.a} />
          <circle cx={128} cy={40} r={8} fill={shade(p.a, -0.2)} />
        </g>
      );
  }
}

export function Clothes({ shape, p, color }: { shape: ClothesShape; p: Palette; color?: string }) {
  const clipId = useId();
  switch (shape) {
    case 'apron': {
      const main = color ?? p.b;
      return (
        <g>
          <rect x={74} y={138} width={8} height={22} rx={3} fill={main} transform="rotate(-18 78 150)" />
          <rect x={118} y={138} width={8} height={22} rx={3} fill={main} transform="rotate(18 122 150)" />
          <path d="M70 160 Q70 154 76 154 L124 154 Q130 154 130 160 L134 220 L66 220 Z" fill={main} />
          <rect x={86} y={184} width={28} height={16} rx={5} fill="#FFFFFF" opacity={0.35} />
        </g>
      );
    }
    case 'stripes': {
      const main = color ?? p.a;
      return (
        <g>
          <clipPath id={clipId}>
            <path d={BODY_PATH} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect x={0} y={140} width={200} height={80} fill={p.d} />
            {Array.from({ length: 7 }, (_, i) => (
              <rect key={i} x={0} y={150 + i * 12} width={200} height={6} fill={main} />
            ))}
          </g>
        </g>
      );
    }
    case 'sweater': {
      const main = color ?? p.a;
      return (
        <g>
          <clipPath id={clipId}>
            <path d={BODY_PATH} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect x={0} y={140} width={200} height={80} fill={main} />
            <rect x={0} y={176} width={200} height={14} fill={p.d} />
            {[56, 76, 96, 116, 136].map((x) => (
              <path key={x} d={`M${x} 183 l5 -5 l5 5 l-5 5 Z`} fill={p.c} />
            ))}
            <rect x={70} y={140} width={60} height={10} rx={5} fill={shade(main, -0.15)} />
          </g>
        </g>
      );
    }
    case 'hanbok': {
      const main = color ?? p.a;
      return (
        <g>
          <clipPath id={clipId}>
            <path d={BODY_PATH} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect x={0} y={140} width={200} height={80} fill={main} />
            <path d="M78 142 L100 182 L122 142" fill="none" stroke={p.d} strokeWidth={7} />
            <path d="M100 182 L130 150" stroke={shade(main, -0.2)} strokeWidth={3} />
          </g>
          <rect x={92} y={178} width={16} height={10} rx={4} fill={p.c} />
          <path d="M98 186 L90 216 L98 214 Z M102 186 L112 214 L104 216 Z" fill={p.c} />
        </g>
      );
    }
    case 'smock': {
      const main = color ?? p.d;
      return (
        <g>
          <clipPath id={clipId}>
            <path d={BODY_PATH} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <rect x={0} y={140} width={200} height={80} fill={main} />
            <rect x={110} y={186} width={24} height={20} rx={4} fill={shade(main, -0.08)} />
            {[[70, 170, '#FF7A59'], [84, 196, '#6FB6E0'], [124, 164, '#F6B93B'], [62, 204, '#7BC8A4']].map(([x, y, c]) => (
              <circle key={`${x}-${y}`} cx={x as number} cy={y as number} r={6} fill={c as string} />
            ))}
          </g>
          <path d="M80 142 Q100 160 120 142" fill="none" stroke={shade(main, -0.2)} strokeWidth={4} />
        </g>
      );
    }
  }
}

const BEAD_COLORS = ['#C4502B', '#F6B93B', '#2E7D5B', '#FFFFFF', '#6FB6E0'];

export function Extra({ shape, p }: { shape: ExtraShape; p: Palette }) {
  switch (shape) {
    case 'glasses':
      return (
        <g fill={p.a}>
          {[80, 120].map((x) => (
            <path
              key={x}
              fillRule="evenodd"
              d={`M${x - 14} 92 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 Z M${x - 11} 92 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 Z`}
            />
          ))}
          <rect x={93} y={89} width={14} height={3} rx={1.5} />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <rect x={56} y={138} width={88} height={17} rx={8.5} fill={p.a} />
          <rect x={112} y={146} width={17} height={40} rx={4} fill={p.a} />
          <rect x={112} y={170} width={17} height={3.5} fill={p.d} />
          <rect x={112} y={177} width={17} height={3.5} fill={p.d} />
        </g>
      );
    case 'beads':
      return (
        <g>
          {Array.from({ length: 11 }, (_, i) => {
            const t = Math.PI * (0.15 + (0.7 * i) / 10);
            return (
              <circle
                key={i}
                cx={100 - Math.cos(t) * 46}
                cy={136 + Math.sin(t) * 16}
                r={5}
                fill={BEAD_COLORS[i % BEAD_COLORS.length]}
              />
            );
          })}
        </g>
      );
    case 'bowtie':
      return (
        <g fill={p.a}>
          <path d="M100 148 L80 138 L80 158 Z" />
          <path d="M100 148 L120 138 L120 158 Z" />
          <circle cx={100} cy={148} r={5} fill={shade(p.a, -0.2)} />
        </g>
      );
  }
}
