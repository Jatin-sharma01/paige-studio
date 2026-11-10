import {BENCH_SEAT} from '../../actions/performance/postureTransition';
/** Own profile bench; geometry shares the action's support plane. */
export const SideBench=()=> <g stroke="#4d4138" strokeWidth={3} strokeLinejoin="round">
  <path d="M151 497H169V749H151ZM256 658H273V749H256Z" fill="#786149"/>
  <path d="M147 490H170V612H147Z" fill="#a58760"/>
  <path d={`M143 ${BENCH_SEAT}H283V666H143Z`} fill="#9d7e58"/>
  <path d={`M145 ${BENCH_SEAT-7}H282V${BENCH_SEAT}H145Z`} fill="#c8af83"/>
  <path d="M169 700H256V712H169Z" fill="#8f714e"/>
</g>;
