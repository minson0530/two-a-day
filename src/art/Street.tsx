// The café street scene (SPEC 8): sky, a row of shopfronts and invite lots,
// each owner's character in front, and decor built from bricks.
// One SVG; the screen lays buttons and name signs over it using `streetLayout`.
import { Character, type CharacterProps } from './Character';
import { INK, shade } from './color';
import type { Decor } from '../game/street';

/** Café colors by member order: coral, lavender (Sis in the mockups), sky, mint, gold, pink. */
export const STREET_COLORS = [
  { awning: '#FF8A6B', wall: '#FFE3D6', ink: '#C4502B' },
  { awning: '#9C7BE0', wall: '#EADFFB', ink: '#6B4FC0' },
  { awning: '#6FB6E0', wall: '#DCEFFA', ink: '#2F7FB0' },
  { awning: '#5DBB8E', wall: '#DDF3E8', ink: '#2E7D5B' },
  { awning: '#F6B93B', wall: '#FDF0D2', ink: '#A8701A' },
  { awning: '#E77FA0', wall: '#FBE0E9', ink: '#B8456E' },
] as const;
export type StreetColor = (typeof STREET_COLORS)[number];

export type Lot = { kind: 'cafe'; color: StreetColor; character: CharacterProps } | { kind: 'invite' };

// Geometry, in SVG units. Lots are LOT wide after a small left margin; the
// street ends in a strip where the bridge goes.
const LOT = 86;
const LEFT = 8;
const END = 48;
/** Extra sky above the shops. */
const SKY = 44;
export const STREET_H = 260 + SKY;
const PATH_Y = 186;
const GRASS_Y = 212;
const CHAR = 62;

export function streetWidth(lots: number): number {
  return LEFT + lots * LOT + END;
}

/** Where each lot is, for laying HTML over the scene. Fractions of the scene's width and height. */
export function streetLayout(lots: number) {
  const w = streetWidth(lots);
  return Array.from({ length: lots }, (_, i) => {
    const x = LEFT + i * LOT;
    return {
      left: x / w,
      width: LOT / w,
      /** Top of the name sign / invite sign. */
      signTop: (SKY + 66) / STREET_H,
      /** Top of the invite sign on its post. */
      inviteTop: (SKY + 96) / STREET_H,
      /** The tappable area: shopfront down to the character's feet. */
      top: (SKY + 76) / STREET_H,
      height: (250 - 76) / STREET_H,
    };
  });
}

export function StreetArt({ lots, built }: { lots: Lot[]; built: readonly Decor[] }) {
  const w = streetWidth(lots.length);
  const boundary = (k: number) => LEFT + k * LOT;
  const has = (d: Decor) => built.includes(d);
  return (
    <svg viewBox={`0 0 ${w} ${STREET_H}`} width="100%" role="img" aria-label="Your circle's café street" className="street-svg">
      <rect width={w} height={STREET_H} fill="#C3E3F4" />
      <circle cx={w - 70} cy={58} r={26} fill="#FFF6C2" />
      <g fill="#FFFFFF">
        <ellipse cx={62} cy={58} rx={36} ry={12} />
        <ellipse cx={90} cy={49} rx={21} ry={11} />
      </g>
      <g transform={`translate(0 ${SKY})`}>

      {/* path and grass */}
      <rect y={PATH_Y} width={w} height={GRASS_Y - PATH_Y} fill="#F3DDB5" />
      <line x1={0} x2={w} y1={(PATH_Y + GRASS_Y) / 2} y2={(PATH_Y + GRASS_Y) / 2} stroke="#E2C793" strokeWidth={2} strokeDasharray="9 8" />
      <rect y={GRASS_Y} width={w} height={260 - GRASS_Y} fill="#9ED9B5" />
      {has('bridge') && <Bridge x={w - END / 2 - 4} />}

      {lots.map((lot, i) => {
        const x = boundary(i);
        return lot.kind === 'cafe' ? <Shopfront key={i} x={x} color={lot.color} /> : <InviteLot key={i} x={x} />;
      })}

      {/* decor sits between the lots, behind the characters */}
      {has('lamp') && <Lamp x={boundary(1)} />}
      {has('bench') && <Bench x={boundary(2)} />}
      {has('fountain') && <Fountain x={boundary(3)} />}
      {[boundary(1) + 4, boundary(lots.length) + 6].map((x, i) =>
        i === 1 && has('bridge') ? null : <circle key={x} cx={x} cy={238} r={9} fill="#5FB68A" />,
      )}

      {lots.map((lot, i) =>
        lot.kind === 'cafe' ? (
          <g key={i} transform={`translate(${boundary(i) + LOT / 2 - CHAR / 2} ${250 - (CHAR * 220) / 200})`}>
            <Character {...lot.character} size={CHAR} />
          </g>
        ) : null,
      )}
      </g>
    </svg>
  );
}

function Shopfront({ x, color }: { x: number; color: StreetColor }) {
  const left = x + 3;
  const width = LOT - 6;
  const stripes = 6;
  const sw = width / stripes;
  return (
    <g>
      <rect x={left + 3} y={104} width={width - 6} height={PATH_Y - 104} fill={color.wall} />
      {Array.from({ length: stripes }, (_, k) => (
        <path
          key={k}
          d={`M${left + k * sw} 104 L${left + k * sw + 4} 84 L${left + (k + 1) * sw + 4} 84 L${left + (k + 1) * sw} 104 Z`}
          fill={k % 2 ? '#FFFFFF' : color.awning}
        />
      ))}
      <rect x={left + 12} y={116} width={22} height={18} rx={3} fill="#BFE1F2" />
      <rect x={left + width - 34} y={136} width={22} height={50} rx={10} fill={shade('#A86B3C', -0.05)} />
      <rect x={left + width - 34} y={176} width={22} height={10} fill={shade('#A86B3C', -0.05)} />
    </g>
  );
}

function InviteLot({ x }: { x: number }) {
  const cx = x + LOT / 2;
  return (
    <g>
      <rect x={x + 6} y={146} width={LOT - 12} height={PATH_Y - 146} rx={5} fill="#D3EEDF" stroke="#8FD1AE" strokeWidth={2} strokeDasharray="6 5" />
      <rect x={cx - 2.5} y={108} width={5} height={50} fill="#A8743F" />
    </g>
  );
}

function Lamp({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 2} y={128} width={4} height={80} fill={INK} />
      <rect x={x - 7} y={206} width={14} height={5} rx={2} fill={INK} />
      <path d={`M${x - 9} 128 L${x + 9} 128 L${x + 6} 116 L${x - 6} 116 Z`} fill={INK} />
      <circle cx={x} cy={131} r={6} fill="#FFE9A8" />
    </g>
  );
}

function Bench({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 20} y={206} width={40} height={6} rx={2} fill="#A8743F" />
      <rect x={x - 20} y={196} width={40} height={5} rx={2} fill="#A8743F" />
      <rect x={x - 17} y={212} width={4} height={12} fill="#7A522C" />
      <rect x={x + 13} y={212} width={4} height={12} fill="#7A522C" />
    </g>
  );
}

function Fountain({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x} cy={236} rx={22} ry={7} fill="#B9C2CC" />
      <path d={`M${x - 22} 236 L${x - 18} 224 L${x + 18} 224 L${x + 22} 236 Z`} fill="#CDD5DD" />
      <ellipse cx={x} cy={224} rx={18} ry={4} fill="#8FCBEA" />
      <rect x={x - 2.5} y={204} width={5} height={20} fill="#B9C2CC" />
      <path d={`M${x} 204 Q${x - 12} 196 ${x - 14} 218 M${x} 204 Q${x + 12} 196 ${x + 14} 218`} fill="none" stroke="#8FCBEA" strokeWidth={2.5} />
    </g>
  );
}

function Bridge({ x }: { x: number }) {
  return (
    <g>
      <rect x={x - 12} y={GRASS_Y} width={24} height={260 - GRASS_Y} fill="#8FCBEA" />
      <path d={`M${x - 24} 236 Q${x} 214 ${x + 24} 236 L${x + 24} 242 Q${x} 222 ${x - 24} 242 Z`} fill="#A8743F" />
      <path d={`M${x - 22} 230 Q${x} 208 ${x + 22} 230`} fill="none" stroke="#7A522C" strokeWidth={2} />
    </g>
  );
}
