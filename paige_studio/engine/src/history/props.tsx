import {C, FONT} from './theme';

// Small drawn objects for studio exhibits and icon rows. Each is centred on (0, 0) and fits in about 300 x 300.
// Add new ones here and name them in the beat sheet; never draw one-off props inside a shot.
const ink = {stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const PROPS: Record<string, () => React.ReactNode> = {
  drop: () => (
    <g>
      <path d="M0 -140 C60 -50 96 0 96 50 A96 96 0 0 1 -96 50 C-96 0 -60 -50 0 -140 Z" fill="#2f8fd6" {...ink} />
      <path d="M-52 52 A54 54 0 0 0 -10 104" fill="none" stroke="#bfe3fb" strokeWidth={12} strokeLinecap="round" />
    </g>
  ),
  stone: () => (
    <g>
      <ellipse cx={0} cy={136} rx={120} ry={14} fill="rgba(40,32,28,0.18)" />
      <path d="M-70 136 L-82 -90 Q-70 -140 0 -144 Q70 -140 78 -84 L72 136 Z" fill="#9a9a94" {...ink} />
      <path d="M-40 -60 l18 24 M20 10 l-14 30 M36 -96 l10 20" fill="none" stroke="#6f6f6a" strokeWidth={5} strokeLinecap="round" />
    </g>
  ),
  crown: () => (
    <g>
      <path d="M-120 70 L-136 -70 L-66 -4 L0 -110 L66 -4 L136 -70 L120 70 Z" fill="#f0b429" {...ink} />
      <rect x={-120} y={70} width={240} height={34} fill="#d99a1c" {...ink} />
      {[-136, 0, 136].map((x, i) => (
        <circle key={i} cx={x} cy={i === 1 ? -110 : -70} r={13} fill={C.red} {...ink} strokeWidth={4} />
      ))}
    </g>
  ),
  coin: () => (
    <g>
      <circle r={120} fill="#f0b429" {...ink} />
      <circle r={92} fill="none" stroke="#b67f10" strokeWidth={5} />
      <text y={38} fontFamily={FONT} fontSize={120} fill="#8a5f0a" textAnchor="middle">
        $
      </text>
    </g>
  ),
  stopwatch: () => (
    <g>
      <rect x={-18} y={-150} width={36} height={30} rx={6} fill="#8d8d8d" {...ink} />
      <circle cy={8} r={122} fill="#f4f1ea" {...ink} />
      {[...Array(12)].map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * 98} y1={8 - Math.cos(a) * 98} x2={Math.sin(a) * 110} y2={8 - Math.cos(a) * 110} stroke={C.ink} strokeWidth={5} />;
      })}
      <line x1={0} y1={8} x2={62} y2={-48} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      <circle cy={8} r={9} fill={C.ink} />
    </g>
  ),
  question: () => (
    <text y={90} fontFamily={FONT} fontSize={300} fill={C.ink} textAnchor="middle">
      ?
    </text>
  ),
  biplane: () => (
    <g>
      <rect x={-150} y={-62} width={300} height={16} rx={6} fill="#e9dfc6" {...ink} strokeWidth={5} />
      <rect x={-150} y={34} width={300} height={16} rx={6} fill="#e9dfc6" {...ink} strokeWidth={5} />
      {[-120, -60, 0, 60, 120].map((x) => (
        <line key={x} x1={x} y1={-46} x2={x} y2={34} stroke={C.ink} strokeWidth={4} />
      ))}
      <path d="M-120 -46 L-60 34 M-60 -46 L0 34 M0 -46 L60 34 M60 -46 L120 34" fill="none" stroke={C.ink} strokeWidth={2} opacity={0.6} />
      <path d="M-34 60 L-70 96 M34 60 L70 96 M-96 96 L96 96" fill="none" {...ink} strokeWidth={5} />
      <ellipse cx={0} cy={20} rx={30} ry={11} fill="#7a5133" {...ink} strokeWidth={4} />
    </g>
  ),
  camera: () => (
    <g>
      <path d="M0 10 L-90 150 M0 10 L90 150 M0 10 L0 150" fill="none" {...ink} strokeWidth={8} />
      <rect x={-78} y={-110} width={156} height={120} rx={8} fill="#7a5133" {...ink} />
      <path d="M78 -90 L136 -70 L136 -30 L78 -10 Z" fill="#3a2c24" {...ink} />
      <circle cx={140} cy={-50} r={24} fill="#9fd0ee" {...ink} />
      <rect x={-50} y={-134} width={60} height={26} rx={5} fill="#5a3b26" {...ink} />
    </g>
  ),
  wheel: () => (
    <g>
      <circle r={120} fill="#8a5a33" {...ink} />
      <circle r={92} fill="#e9dfc6" {...ink} />
      {[...Array(8)].map((_, i) => (
        <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * Math.PI * 2) * 92} y2={Math.sin((i / 8) * Math.PI * 2) * 92} stroke={C.ink} strokeWidth={7} />
      ))}
      <circle r={20} fill="#5a3b26" {...ink} />
    </g>
  ),
  banknote: () => (
    <g>
      <rect x={-140} y={-74} width={280} height={148} rx={10} fill="#8fc49a" {...ink} />
      <circle r={44} fill="#c9e6cf" {...ink} strokeWidth={4} />
      <text y={22} fontFamily={FONT} fontSize={64} fill="#2f6d3f" textAnchor="middle">
        $
      </text>
    </g>
  ),
};

export const Prop: React.FC<{name: string}> = ({name}) => {
  const draw = PROPS[name];
  if (!draw) throw new Error(`Unknown prop "${name}". Add it to engine/src/history/props.tsx. Known: ${Object.keys(PROPS).join(', ')}`);
  return <>{draw()}</>;
};
