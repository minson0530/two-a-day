// <Furniture>: a base shape drawn in a theme palette, in a 100×100 box.
// a = main, b = second, c = accent, d = light.
import type { ReactNode } from 'react';
import type { FurnitureShape, Palette } from './registry';
import { INK, shade } from './color';

type Draw = (p: Palette) => ReactNode;

const SHAPES: Record<FurnitureShape, Draw> = {
  chair: (p) => (
    <g>
      <rect x={30} y={14} width={40} height={42} rx={8} fill={p.a} />
      <rect x={36} y={20} width={28} height={30} rx={5} fill={p.b} />
      <rect x={26} y={56} width={48} height={10} rx={5} fill={shade(p.a, -0.15)} />
      <rect x={30} y={66} width={6} height={28} rx={3} fill={shade(p.a, -0.25)} />
      <rect x={64} y={66} width={6} height={28} rx={3} fill={shade(p.a, -0.25)} />
    </g>
  ),
  stool: (p) => (
    <g>
      <ellipse cx={50} cy={40} rx={28} ry={9} fill={p.b} />
      <rect x={30} y={44} width={6} height={48} rx={3} fill={shade(p.a, -0.2)} transform="rotate(8 33 44)" />
      <rect x={64} y={44} width={6} height={48} rx={3} fill={shade(p.a, -0.2)} transform="rotate(-8 67 44)" />
      <rect x={34} y={70} width={32} height={5} rx={2.5} fill={p.a} />
    </g>
  ),
  table: (p) => (
    <g>
      <ellipse cx={50} cy={40} rx={40} ry={11} fill={p.a} />
      <ellipse cx={50} cy={37} rx={40} ry={9} fill={shade(p.a, 0.15)} />
      <rect x={46} y={46} width={8} height={40} fill={shade(p.a, -0.25)} />
      <ellipse cx={50} cy={89} rx={20} ry={5} fill={shade(p.a, -0.25)} />
      <rect x={42} y={24} width={14} height={12} rx={3} fill={p.d} />
      <path d="M56 27 q6 0 6 4 q0 4 -6 4" fill="none" stroke={p.d} strokeWidth={2} />
    </g>
  ),
  lamp: (p) => (
    <g>
      <rect x={49} y={0} width={2} height={34} fill={INK} />
      <path d="M24 62 Q24 32 50 32 Q76 32 76 62 Z" fill={p.b} />
      <rect x={22} y={60} width={56} height={5} rx={2.5} fill={shade(p.b, -0.2)} />
      <circle cx={50} cy={70} r={8} fill="#FFE9A8" />
    </g>
  ),
  pot: (p) => (
    <g>
      <circle cx={38} cy={36} r={16} fill={p.b} />
      <circle cx={62} cy={34} r={15} fill={shade(p.b, -0.12)} />
      <circle cx={50} cy={22} r={16} fill={shade(p.b, 0.1)} />
      <rect x={48} y={38} width={4} height={18} fill={shade(p.b, -0.35)} />
      <path d="M30 56 L70 56 L64 92 L36 92 Z" fill={p.c} />
      <rect x={27} y={52} width={46} height={9} rx={3} fill={shade(p.c, -0.15)} />
    </g>
  ),
  shelf: (p) => (
    <g>
      <rect x={18} y={34} width={18} height={26} rx={5} fill="#F7C2D3" />
      <rect x={18} y={30} width={18} height={6} rx={2} fill={shade('#F7C2D3', -0.15)} />
      <rect x={41} y={40} width={18} height={20} rx={5} fill="#BFE1F2" />
      <rect x={41} y={36} width={18} height={6} rx={2} fill={shade('#BFE1F2', -0.15)} />
      <rect x={64} y={30} width={18} height={30} rx={5} fill="#FDE59A" />
      <rect x={64} y={26} width={18} height={6} rx={2} fill={shade('#FDE59A', -0.15)} />
      <rect x={8} y={60} width={84} height={8} rx={4} fill={p.a} />
      <rect x={18} y={68} width={5} height={10} fill={shade(p.a, -0.25)} />
      <rect x={77} y={68} width={5} height={10} fill={shade(p.a, -0.25)} />
    </g>
  ),
  frame: (p) => (
    <g>
      <rect x={14} y={18} width={72} height={60} rx={6} fill={p.a} />
      <rect x={21} y={25} width={58} height={46} rx={3} fill={p.d} />
      <circle cx={64} cy={38} r={7} fill={p.c} />
      <path d="M21 71 L40 46 L54 62 L62 54 L79 71 Z" fill={p.b} />
    </g>
  ),
  rug: (p) => (
    <g>
      <ellipse cx={50} cy={64} rx={46} ry={20} fill={p.c} />
      <ellipse cx={50} cy={64} rx={39} ry={15} fill={p.b} />
      <ellipse cx={50} cy={64} rx={26} ry={9} fill={p.d} />
      <ellipse cx={50} cy={64} rx={12} ry={4} fill={p.c} />
    </g>
  ),
  cabinet: (p) => (
    <g>
      <rect x={20} y={14} width={60} height={72} rx={6} fill={p.a} />
      <rect x={26} y={20} width={22} height={28} rx={3} fill={shade(p.a, 0.12)} />
      <rect x={52} y={20} width={22} height={28} rx={3} fill={shade(p.a, 0.12)} />
      <rect x={26} y={54} width={48} height={26} rx={3} fill={shade(p.a, 0.12)} />
      <circle cx={44} cy={34} r={2.5} fill={p.c} />
      <circle cx={56} cy={34} r={2.5} fill={p.c} />
      <rect x={44} y={64} width={12} height={3} rx={1.5} fill={p.c} />
      <rect x={24} y={86} width={6} height={8} fill={shade(p.a, -0.3)} />
      <rect x={70} y={86} width={6} height={8} fill={shade(p.a, -0.3)} />
    </g>
  ),
  clock: (p) => (
    <g>
      <circle cx={50} cy={50} r={36} fill={p.a} />
      <circle cx={50} cy={50} r={29} fill={p.d} />
      {Array.from({ length: 12 }, (_, i) => {
        const t = (i / 12) * Math.PI * 2;
        return <circle key={i} cx={50 + Math.cos(t) * 23} cy={50 + Math.sin(t) * 23} r={i % 3 ? 1.2 : 2} fill={INK} />;
      })}
      <rect x={49} y={32} width={2.5} height={19} rx={1.2} fill={INK} />
      <rect x={49} y={49} width={14} height={2.5} rx={1.2} fill={p.c} />
      <circle cx={50} cy={50} r={3} fill={INK} />
    </g>
  ),
  lights: (p) => {
    const colors = [p.c, '#FDE59A', p.b, '#BFE1F2', '#F7C2D3'];
    return (
      <g>
        <path d="M4 22 Q27 44 50 24 Q73 44 96 22" fill="none" stroke={INK} strokeWidth={1.5} />
        {[12, 28, 42, 58, 72, 88].map((x, i) => {
          const y = x < 50 ? 22 + Math.sin(((x - 4) / 46) * Math.PI) * 14 : 22 + Math.sin(((x - 50) / 46) * Math.PI) * 14;
          return (
            <g key={x}>
              <rect x={x - 2.5} y={y} width={5} height={4} fill={INK} />
              <ellipse cx={x} cy={y + 10} rx={5} ry={7} fill={colors[i % colors.length]} />
            </g>
          );
        })}
      </g>
    );
  },
  curtain: (p) => (
    <g>
      <rect x={14} y={20} width={72} height={60} rx={4} fill="#CFE8F5" />
      <rect x={8} y={12} width={84} height={5} rx={2.5} fill={p.a} />
      <path d="M12 16 L42 16 Q34 50 40 84 Q26 86 12 84 Z" fill={p.d} />
      <path d="M88 16 L58 16 Q66 50 60 84 Q74 86 88 84 Z" fill={p.d} />
      <rect x={20} y={48} width={14} height={5} rx={2.5} fill={p.c} />
      <rect x={66} y={48} width={14} height={5} rx={2.5} fill={p.c} />
    </g>
  ),
  cakestand: (p) => (
    <g>
      <rect x={28} y={42} width={44} height={14} rx={4} fill={p.d} />
      <rect x={28} y={50} width={44} height={6} fill="#F7C2D3" />
      <rect x={32} y={28} width={36} height={14} rx={4} fill={p.c} />
      <rect x={32} y={34} width={36} height={3} fill={p.d} />
      <circle cx={50} cy={24} r={5} fill="#D9473B" />
      <ellipse cx={50} cy={60} rx={34} ry={5} fill="#FFFFFF" />
      <rect x={47} y={62} width={6} height={20} fill="#ECE6DF" />
      <ellipse cx={50} cy={84} rx={16} ry={4} fill="#ECE6DF" />
    </g>
  ),
  basket: (p) => (
    <g>
      <path d="M22 44 L78 44 L70 90 L30 90 Z" fill={p.a} />
      {[52, 62, 72, 82].map((y) => (
        <rect key={y} x={24} y={y} width={52} height={3.5} fill={shade(p.a, -0.2)} />
      ))}
      <rect x={18} y={38} width={64} height={10} rx={5} fill={p.c} />
      <path d="M30 40 Q50 6 70 40" fill="none" stroke={shade(p.a, -0.25)} strokeWidth={2} />
    </g>
  ),
  baobab: (p) => (
    <g>
      <ellipse cx={50} cy={22} rx={38} ry={13} fill={p.b} />
      <path d="M43 32 Q40 50 38 64 L62 64 Q60 50 57 32 Z" fill={shade(p.a, -0.3)} />
      <path d="M44 32 L36 24 M56 32 L64 24" stroke={shade(p.a, -0.3)} strokeWidth={2} />
      <path d="M32 64 L68 64 L64 92 L36 92 Z" fill={p.c} />
      <rect x={30} y={62} width={40} height={8} rx={3} fill={p.a} />
    </g>
  ),
  drum: (p) => (
    <g>
      <ellipse cx={50} cy={20} rx={26} ry={8} fill={p.d} />
      <path d="M24 20 L76 20 L64 56 L58 92 L42 92 L36 56 Z" fill={p.c} />
      <path d="M24 20 L76 20 L72 32 L28 32 Z" fill={shade(p.c, -0.15)} />
      {[30, 42, 54, 66].map((x) => (
        <path key={x} d={`M${x} 34 L${x + 6} 46 L${x + 12} 34`} fill="none" stroke={p.d} strokeWidth={2} />
      ))}
      <path d="M38 58 L62 58" stroke={p.a} strokeWidth={2} />
      <path d="M30 26 L42 58 M70 26 L58 58" stroke={p.a} strokeWidth={1.5} />
      <ellipse cx={50} cy={92} rx={10} ry={3} fill={shade(p.c, -0.3)} />
    </g>
  ),
};

export interface FurnitureProps {
  shape: FurnitureShape;
  palette: Palette;
  size?: number;
  title?: string;
  locked?: boolean;
}

export function Furniture({ shape, palette, size = 80, title, locked = false }: FurnitureProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      style={locked ? { filter: 'grayscale(1)', opacity: 0.55 } : undefined}
    >
      {title && <title>{title}</title>}
      {SHAPES[shape](palette)}
    </svg>
  );
}
