import type {Shape} from '../shared/types';
export const W=1920,H=1080;
// Small pictures of the three tools, for the toolbar and the chat chip.
export const ShapeIcon: React.FC<{shape: Shape}> = ({shape}) => (
  <svg className="shape-icon" viewBox="0 0 20 20" width="16" height="16" aria-hidden>
    {shape === 'rect' ? <rect x="3" y="4" width="14" height="12" /> : null}
    {shape === 'ellipse' ? <ellipse cx="10" cy="10" rx="7.5" ry="6" /> : null}
    {shape === 'pen' ? <path d="M3 15c2-6 5 2 7-4s4-3 7-7" /> : null}
  </svg>
);
