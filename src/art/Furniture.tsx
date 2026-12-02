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
  mug: (p) => (
    <g>
      <path d="M24 34 L68 34 L64 86 Q63 92 57 92 L35 92 Q29 92 28 86 Z" fill={p.a} />
      <path d="M67 44 Q84 44 84 58 Q84 72 65 72" fill="none" stroke={p.a} strokeWidth={7} />
      <rect x={30} y={52} width={32} height={12} rx={3} fill={p.d} />
      <path d="M38 24 Q34 16 40 10 M52 24 Q48 16 54 10" fill="none" stroke="#D9CFC5" strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  vase: (p) => (
    <g>
      <circle cx={40} cy={22} r={9} fill={p.c} />
      <circle cx={58} cy={18} r={8} fill={shade(p.c, 0.2)} />
      <circle cx={50} cy={30} r={7} fill="#FDE59A" />
      <path d="M44 36 L44 46 M56 34 L54 46" stroke="#5E9E6E" strokeWidth={2.5} />
      <path d="M40 46 L60 46 Q76 62 66 84 Q62 92 50 92 Q38 92 34 84 Q24 62 40 46 Z" fill={p.b} />
      <path d="M32 70 Q50 76 68 70" fill="none" stroke={p.d} strokeWidth={3} />
    </g>
  ),
  mask: (p) => (
    <g>
      <path d="M50 6 Q80 8 80 40 Q80 76 50 94 Q20 76 20 40 Q20 8 50 6 Z" fill={p.a} />
      <path d="M28 30 L44 34 L28 40 Z M72 30 L56 34 L72 40 Z" fill={INK} />
      <path d="M50 38 L46 62 L54 62 Z" fill={shade(p.a, -0.25)} />
      <rect x={40} y={70} width={20} height={6} rx={3} fill={p.c} />
      <path d="M26 52 L36 52 M64 52 L74 52 M30 58 L36 58 M64 58 L70 58" stroke={p.d} strokeWidth={3} strokeLinecap="round" />
    </g>
  ),
  cntower: (p) => (
    <g>
      <path d="M48 4 L52 4 L52 22 L48 22 Z" fill={p.c} />
      <path d="M46 22 L54 22 L58 82 L42 82 Z" fill="#C9CED6" />
      <ellipse cx={50} cy={40} rx={14} ry={7} fill="#8C96A6" />
      <ellipse cx={50} cy={37} rx={14} ry={4} fill="#B4BCC9" />
      <ellipse cx={50} cy={58} rx={6} ry={3} fill="#8C96A6" />
      <rect x={30} y={82} width={40} height={8} rx={4} fill={p.a} />
      {[[24, 16], [76, 22], [30, 50], [72, 60], [20, 70]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2.5} fill="#FFFFFF" stroke="#DCE6EE" />
      ))}
    </g>
  ),
  fireplace: (p) => (
    <g>
      <rect x={12} y={20} width={76} height={74} rx={4} fill={p.a} />
      <rect x={8} y={16} width={84} height={10} rx={3} fill={shade(p.a, -0.25)} />
      {[34, 48, 62].map((y) => (
        <rect key={y} x={12} y={y} width={76} height={2} fill={shade(p.a, -0.15)} />
      ))}
      <path d="M28 94 L28 58 Q50 36 72 58 L72 94 Z" fill="#3A2C26" />
      <path d="M40 92 Q36 76 46 66 Q46 76 52 72 Q50 62 58 56 Q66 74 60 92 Z" fill="#F6B93B" />
      <path d="M46 92 Q44 82 50 76 Q54 84 56 92 Z" fill="#FF7A59" />
      <rect x={34} y={88} width={32} height={5} rx={2.5} fill="#8A5A3C" />
    </g>
  ),
  snowglobe: (p) => (
    <g>
      <circle cx={50} cy={46} r={32} fill="#DCEFF8" />
      <path d="M26 60 Q50 50 74 60 L74 66 L26 66 Z" fill="#FFFFFF" />
      <path d="M50 30 L60 56 L40 56 Z" fill={p.b} />
      <rect x={48} y={56} width={4} height={6} fill="#8A5A3C" />
      {[[34, 30], [64, 34], [42, 22], [58, 46], [30, 46]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={2} fill="#FFFFFF" />
      ))}
      <path d="M22 72 L78 72 L72 92 L28 92 Z" fill={p.a} />
      <rect x={30} y={80} width={40} height={4} rx={2} fill={p.c} />
    </g>
  ),
  pearlcabinet: (p) => (
    <g>
      <rect x={16} y={14} width={68} height={72} rx={4} fill={INK} />
      <rect x={22} y={20} width={27} height={60} rx={2} fill="#2A211D" />
      <rect x={51} y={20} width={27} height={60} rx={2} fill="#2A211D" />
      <circle cx={35} cy={40} r={6} fill="#CFE8F5" />
      <path d="M28 60 Q35 52 42 60 Q35 68 28 60 Z" fill="#F7C2D3" />
      <circle cx={64} cy={34} r={4} fill="#F7C2D3" />
      <path d="M56 56 Q64 46 72 56 Q64 66 56 56 Z" fill="#CFE8F5" />
      <circle cx={64} cy={72} r={3} fill="#FDE59A" />
      <rect x={46} y={46} width={8} height={8} rx={1.5} fill={p.c} />
      <rect x={20} y={86} width={6} height={8} fill={INK} />
      <rect x={74} y={86} width={6} height={8} fill={INK} />
    </g>
  ),
  lantern: (p) => (
    <g>
      <rect x={49} y={0} width={2} height={16} fill={INK} />
      <path d="M30 16 L70 16 L66 22 L34 22 Z" fill={p.a} />
      <path d="M32 22 L68 22 Q74 48 68 70 L32 70 Q26 48 32 22 Z" fill={p.c} />
      <path d="M32 46 L68 46" stroke={p.d} strokeWidth={6} />
      <path d="M34 70 L66 70 L62 76 L38 76 Z" fill={p.a} />
      {[38, 46, 54, 62].map((x) => (
        <rect key={x} x={x} y={76} width={2.5} height={16} fill={p.b} />
      ))}
    </g>
  ),
  screen: (p) => (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={10 + i * 20} y={16} width={19} height={70} fill={p.a} />
          <rect x={13 + i * 20} y={20} width={13} height={62} fill={p.d} />
        </g>
      ))}
      <path d="M14 70 Q30 46 46 62 Q60 40 86 64 L86 82 L13 82 Z" fill={p.b} opacity={0.8} />
      <circle cx={70} cy={34} r={7} fill={p.c} />
      <path d="M20 40 Q24 30 32 36" fill="none" stroke={INK} strokeWidth={1.5} />
      <rect x={12} y={86} width={6} height={6} fill={shade(p.a, -0.3)} />
      <rect x={82} y={86} width={6} height={6} fill={shade(p.a, -0.3)} />
    </g>
  ),
  eiffel: (p) => (
    <g>
      <rect x={18} y={10} width={64} height={80} rx={5} fill={p.c} />
      <rect x={24} y={16} width={52} height={68} rx={3} fill={p.d} />
      <path d="M50 22 L54 40 L58 58 L64 80 L56 80 Q50 66 44 80 L36 80 L42 58 L46 40 Z" fill={INK} />
      <rect x={42} y={56} width={16} height={3} fill={INK} />
      <rect x={45} y={39} width={10} height={2.5} fill={INK} />
      <circle cx={34} cy={30} r={5} fill={p.a} />
    </g>
  ),
  croissants: (p) => (
    <g>
      <rect x={10} y={26} width={80} height={58} rx={8} fill="#EAF4F8" opacity={0.95} />
      <rect x={10} y={26} width={80} height={58} rx={8} fill="none" stroke={p.a} strokeWidth={4} />
      <rect x={14} y={56} width={72} height={3} fill={p.a} />
      {[30, 50, 70].map((x) => (
        <path key={x} d={`M${x - 10} 52 Q${x} 36 ${x + 10} 52 Q${x} 46 ${x - 10} 52 Z`} fill={p.c} />
      ))}
      {[36, 64].map((x) => (
        <circle key={x} cx={x} cy={74} r={7} fill={x === 36 ? '#F7C2D3' : '#BFE1F2'} />
      ))}
      <rect x={14} y={84} width={72} height={8} rx={3} fill={shade(p.a, -0.2)} />
    </g>
  ),
  easel: (p) => (
    <g>
      <path d="M50 4 L22 94 M50 4 L78 94 M50 30 L50 94" stroke="#8A5A3C" strokeWidth={5} strokeLinecap="round" />
      <rect x={20} y={18} width={60} height={46} rx={3} fill="#FFFFFF" />
      <rect x={20} y={18} width={60} height={46} rx={3} fill="none" stroke="#C9965A" strokeWidth={3} />
      <circle cx={38} cy={36} r={8} fill={p.a} />
      <path d="M24 60 Q40 42 56 56 Q66 48 76 58 L76 60 L24 60 Z" fill={p.b} />
      <circle cx={64} cy={30} r={5} fill="#F6B93B" />
      <rect x={18} y={64} width={64} height={5} rx={2} fill="#8A5A3C" />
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
