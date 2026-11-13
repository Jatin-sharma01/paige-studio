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
  // animals and vehicles face right; in a scene, "flip": true turns one round and "move" makes it travel
  horse: () => (
    <g>
      <path d="M-78 30 L-84 132 M-40 34 L-36 132 M52 34 L48 132 M88 26 L96 132" fill="none" {...ink} strokeWidth={13} />
      <path d="M-112 -6 C-140 10 -134 60 -122 84" fill="none" stroke="#4a3122" strokeWidth={16} strokeLinecap="round" />
      <path d="M-108 -30 C-112 -62 -60 -60 -10 -58 C30 -58 56 -70 70 -112 L112 -140 C132 -120 150 -92 146 -76 C132 -66 118 -76 106 -78 C104 -40 110 -6 100 28 C60 48 -60 48 -98 34 C-112 20 -108 -8 -108 -30 Z" fill="#a8703f" {...ink} />
      <path d="M70 -112 C56 -126 66 -150 84 -150 C80 -136 96 -128 112 -140" fill="#4a3122" {...ink} strokeWidth={5} />
      <path d="M96 -150 L100 -172 L114 -148 Z" fill="#a8703f" {...ink} strokeWidth={5} />
      <circle cx={118} cy={-110} r={5} fill={C.ink} />
      <path d="M-44 -58 C-40 -30 20 -28 30 -58 Z" fill="#b3402f" {...ink} strokeWidth={5} />
    </g>
  ),
  dog: () => (
    <g>
      <path d="M-58 30 L-60 96 M-30 34 L-28 96 M34 34 L32 96 M60 28 L64 96" fill="none" {...ink} strokeWidth={11} />
      <path d="M-80 -6 C-104 -30 -98 -58 -84 -66" fill="none" {...ink} strokeWidth={11} />
      <path d="M-84 0 C-86 -26 -40 -30 20 -28 C40 -30 48 -52 56 -74 C80 -92 122 -78 124 -50 L146 -40 C148 -22 128 -16 106 -18 C96 0 84 30 70 38 C30 50 -50 48 -76 36 C-84 26 -84 12 -84 0 Z" fill="#d9b382" {...ink} />
      <path d="M62 -78 C50 -60 52 -30 66 -22 C78 -40 78 -64 74 -82 Z" fill="#8a5a3c" {...ink} strokeWidth={5} />
      <circle cx={102} cy={-54} r={5} fill={C.ink} />
      <circle cx={144} cy={-38} r={7} fill={C.ink} />
    </g>
  ),
  car: () => (
    <g>
      <path d="M-146 40 L-146 -6 C-140 -22 -112 -26 -96 -30 L-60 -84 C-52 -94 40 -94 54 -84 L94 -30 C126 -26 146 -16 146 2 L146 40 Z" fill="#3d6aa3" {...ink} />
      <path d="M-78 -32 L-50 -74 L-8 -74 L-8 -32 Z M6 -32 L6 -74 L44 -74 L74 -32 Z" fill="#cfe6f5" {...ink} strokeWidth={5} />
      <path d="M-146 14 L146 14" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.4} />
      <rect x={128} y={-10} width={18} height={14} rx={4} fill="#f3d36b" {...ink} strokeWidth={4} />
      <circle cx={-86} cy={44} r={30} fill="#2b2623" {...ink} /><circle cx={-86} cy={44} r={12} fill="#b9bec2" />
      <circle cx={88} cy={44} r={30} fill="#2b2623" {...ink} /><circle cx={88} cy={44} r={12} fill="#b9bec2" />
    </g>
  ),
  bus: () => (
    <g>
      <rect x={-150} y={-96} width={300} height={140} rx={16} fill="#e0a52e" {...ink} />
      <path d="M-150 6 L150 6" fill="none" stroke={C.ink} strokeWidth={5} />
      {[-128, -76, -24, 28].map((x) => <rect key={x} x={x} y={-76} width={42} height={50} rx={5} fill="#cfe6f5" {...ink} strokeWidth={5} />)}
      <rect x={86} y={-76} width={50} height={104} rx={5} fill="#cfe6f5" {...ink} strokeWidth={5} />
      <circle cx={-90} cy={48} r={28} fill="#2b2623" {...ink} /><circle cx={-90} cy={48} r={11} fill="#b9bec2" />
      <circle cx={78} cy={48} r={28} fill="#2b2623" {...ink} /><circle cx={78} cy={48} r={11} fill="#b9bec2" />
    </g>
  ),
  podium: () => (
    <g>
      <path d="M-70 -70 L70 -70 L56 140 L-56 140 Z" fill="#8a5a3c" {...ink} />
      <rect x={-86} y={-92} width={172} height={26} rx={6} fill="#a8703f" {...ink} />
      <circle cy={30} r={34} fill="#27344f" {...ink} strokeWidth={5} /><circle cy={30} r={22} fill="none" stroke="#e2c36b" strokeWidth={4} />
      <path d="M-18 -92 L-26 -140 M18 -92 L26 -140" fill="none" {...ink} strokeWidth={5} />
      <ellipse cx={-28} cy={-146} rx={9} ry={12} fill="#2b2623" /><ellipse cx={28} cy={-146} rx={9} ry={12} fill="#2b2623" />
    </g>
  ),
  tv_camera: () => (
    <g>
      <path d="M0 10 L-70 146 M0 10 L70 146 M0 10 L0 146" fill="none" {...ink} strokeWidth={9} />
      <rect x={-96} y={-96} width={150} height={104} rx={12} fill="#3b4252" {...ink} />
      <path d="M54 -72 L128 -100 L128 12 L54 -16 Z" fill="#2b2623" {...ink} />
      <circle cx={128} cy={-44} r={30} fill="#9fd4f5" {...ink} strokeWidth={5} />
      <rect x={-70} y={-128} width={70} height={30} rx={8} fill="#3b4252" {...ink} strokeWidth={5} />
      <circle cx={-66} cy={-66} r={9} fill="#d6402c" />
    </g>
  ),
  microphone: () => (
    <g>
      <path d="M0 40 L0 130 M-50 134 L50 134" fill="none" {...ink} strokeWidth={10} />
      <path d="M-52 -30 C-52 60 52 60 52 -30" fill="none" {...ink} strokeWidth={8} />
      <rect x={-34} y={-140} width={68} height={150} rx={34} fill="#b9bec2" {...ink} />
      <path d="M-34 -90 H34 M-34 -56 H34 M-34 -22 H34" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.5} />
    </g>
  ),
  briefcase: () => (
    <g>
      <path d="M-44 -70 L-44 -106 L44 -106 L44 -70" fill="none" {...ink} strokeWidth={10} />
      <rect x={-136} y={-72} width={272} height={176} rx={16} fill="#7a5230" {...ink} />
      <path d="M-136 -6 H136" fill="none" stroke={C.ink} strokeWidth={5} />
      <rect x={-20} y={-24} width={40} height={36} rx={6} fill="#e2c36b" {...ink} strokeWidth={5} />
    </g>
  ),
  ballot_box: () => (
    <g>
      <rect x={-34} y={-150} width={84} height={104} rx={4} fill={C.white} {...ink} strokeWidth={5} transform="rotate(8)" />
      <path d="M-8 -118 l14 14 l26 -30" fill="none" stroke="#3f8f4f" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform="rotate(8)" />
      <rect x={-124} y={-50} width={248} height={176} rx={10} fill="#4f6a8a" {...ink} />
      <rect x={-136} y={-70} width={272} height={34} rx={8} fill="#3d5470" {...ink} />
      <rect x={-50} y={-58} width={100} height={10} rx={5} fill={C.ink} />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={-72} y={-136} width={144} height={272} rx={22} fill="#2b2623" {...ink} />
      <rect x={-58} y={-110} width={116} height={206} rx={6} fill="#9fd4f5" />
      <circle cy={116} r={9} fill="#b9bec2" />
    </g>
  ),
  newspaper: () => (
    <g>
      <rect x={-130} y={-110} width={260} height={220} rx={6} fill="#f1ede2" {...ink} />
      <rect x={-108} y={-90} width={216} height={30} fill={C.ink} />
      <rect x={-108} y={-44} width={96} height={80} fill="#b9bec2" />
      <path d="M4 -40 H108 M4 -18 H108 M4 4 H108 M4 26 H90 M-108 54 H108 M-108 76 H108" fill="none" stroke="#8b8478" strokeWidth={7} strokeLinecap="round" />
    </g>
  ),
};

export const Prop: React.FC<{name: string}> = ({name}) => {
  const draw = PROPS[name];
  if (!draw) throw new Error(`Unknown prop "${name}". Add it to engine/src/history/props.tsx. Known: ${Object.keys(PROPS).join(', ')}`);
  return <>{draw()}</>;
};
