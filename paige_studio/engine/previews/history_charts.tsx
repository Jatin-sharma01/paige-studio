import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import type {ChartSpec} from '../src/history/Charts';
import {Explain} from '../src/history/Explain';

// T11 proof: one chart type per frame, in the order of CHART_TYPES. EVERY number, name and date here is sample
// data made up to test the drawings. None of it is a fact about a bailout, an election or Rome.
const yrs = ['y1', 'y2', 'y3', 'y4', 'y5', 'y6'];
const parties = [{label: 'Party A', value: 212}, {label: 'Party B', value: 187}, {label: 'Party C', value: 24}, {label: 'Others', value: 12}];
export const samples: ChartSpec[] = [
  {type: 'bar', unit: '$bn', yLabel: 'sample: money lent', labels: ['bank 1', 'bank 2', 'bank 3', 'bank 4', 'bank 5'], series: [{values: [45, 25, 25, 10, 8]}], highlight: 0, source: 'sample data'},
  {type: 'hbar', unit: '%', xLabel: 'sample: share of voters', labels: ['economy', 'health', 'security', 'housing'], series: [{values: [41, 24, 19, 12]}]},
  {type: 'grouped', unit: '%', yLabel: 'sample poll', labels: ['north', 'south', 'east', 'west'], series: [{name: 'Party A', values: [48, 39, 52, 44]}, {name: 'Party B', values: [44, 51, 41, 47]}]},
  {type: 'stacked', unit: '$bn', yLabel: 'sample spending', labels: yrs.slice(0, 4), series: [{name: 'loans', values: [20, 60, 90, 40]}, {name: 'shares', values: [10, 80, 120, 60]}, {name: 'other', values: [5, 20, 30, 25]}]},
  {type: 'line', unit: '%', yLabel: 'sample: jobless rate', labels: yrs, series: [{name: 'rate A', values: [4.6, 5.8, 9.3, 9.6, 8.9, 8.1]}, {name: 'rate B', values: [3.9, 4.4, 6.1, 7.0, 6.2, 5.5]}]},
  {type: 'area', unit: '$tn', yLabel: 'sample: debt', labels: yrs, series: [{values: [9, 10, 11.9, 13.6, 14.8, 16.1]}]},
  {type: 'step', unit: '%', yLabel: 'sample: interest rate', labels: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'], series: [{values: [5.25, 4.75, 4.25, 3, 2, 1.5, 1, 0.25]}]},
  {type: 'scatter', unit: '%', yLabel: 'sample: turnout', xLabel: 'sample: income', points: [{x: 20, y: 41, label: 'A'}, {x: 35, y: 52, label: 'B'}, {x: 48, y: 55}, {x: 60, y: 63, label: 'D'}, {x: 72, y: 61}, {x: 85, y: 74, label: 'F'}]},
  {type: 'pie', parts: [{label: 'wages', value: 44}, {label: 'pensions', value: 22}, {label: 'defence', value: 15}, {label: 'interest', value: 11}, {label: 'other', value: 8}]},
  {type: 'donut', centre: '100 coins', parts: [{label: 'army', value: 55}, {label: 'grain', value: 25}, {label: 'roads', value: 12}, {label: 'games', value: 8}]},
  {type: 'waterfall', unit: '$bn', yLabel: 'sample: where the fund went', total: 'left', steps: [{label: 'fund', value: 700}, {label: 'banks', value: -245}, {label: 'cars', value: -80}, {label: 'insurer', value: -68}, {label: 'repaid', value: 120}]},
  {type: 'bullet', unit: '%', items: [{label: 'growth', value: 1.8, target: 3}, {label: 'inflation', value: 2.4, target: 2}, {label: 'jobs', value: 4.2, target: 4}]},
  {type: 'slope', unit: '%', fromLabel: 'before', toLabel: 'after', items: [{label: 'approve', from: 62, to: 47}, {label: 'disapprove', from: 31, to: 46}]},
  {type: 'multiples', unit: '%', labels: yrs, series: [{name: 'north', values: [4, 5, 9, 9, 8, 7]}, {name: 'south', values: [5, 6, 11, 12, 10, 9]}, {name: 'east', values: [3, 4, 7, 8, 8, 6]}, {name: 'west', values: [6, 6, 10, 9, 7, 6]}, {name: 'coast', values: [4, 4, 6, 7, 6, 5]}, {name: 'plains', values: [3, 3, 5, 5, 4, 4]}]},
  {type: 'table', columns: ['', 'asked for', 'got', 'paid back'], rows: [['bank 1', '$45bn', '$45bn', 'yes'], ['bank 2', '$25bn', '$25bn', 'yes'], ['carmaker', '$50bn', '$50bn', 'partly'], ['insurer', '$85bn', '$68bn', 'yes']], highlight: [2, 3]},
  {type: 'seats', majority: 218, parts: parties},
  {type: 'margin', unit: '%', sides: [{label: 'Candidate A', value: 51.2}, {label: 'Candidate B', value: 47.1}], total: 100},
  {type: 'ev_bar', sides: [{label: 'Candidate A', value: 290}, {label: 'Candidate B', value: 214}], total: 538, need: 270},
  {type: 'turnout', value: 62, label: 'sample: voted'},
  {type: 'budget', unit: '%', parts: [{label: 'health', value: 28}, {label: 'pensions', value: 24}, {label: 'defence', value: 15}, {label: 'interest', value: 11}, {label: 'schools', value: 9}, {label: 'other', value: 13}]},
  {type: 'debt_clock', unit: '$', from: 9_000_000_000_000, to: 16_100_000_000_000, label: 'sample: national debt'},
  {type: 'gauge', unit: '%', value: 43, label: 'sample: approval'},
  {type: 'swing', unit: ' pts', items: [{label: 'north', from: 48, to: 52}, {label: 'south', from: 51, to: 45}, {label: 'east', from: 44, to: 47}, {label: 'west', from: 50, to: 41}]},
  {type: 'coalition', majority: 218, centre: 'majority reached', parts: [{label: 'Party B', value: 187}, {label: 'Party C', value: 24}, {label: 'Others', value: 12}]},
  {type: 'cash_pile', unit: '$bn', per: 10, items: [{label: 'small plan', value: 80}, {label: 'big plan', value: 700}]},
  {type: 'gold_stack', unit: ' t', per: 10, items: [{label: 'treasury A', value: 60}, {label: 'treasury B', value: 250}]},
  {type: 'bill_split', unit: '', parts: [{label: 'health', value: 28, show: '$28'}, {label: 'pensions', value: 24, show: '$24'}, {label: 'defence', value: 15, show: '$15'}, {label: 'interest', value: 11, show: '$11'}, {label: 'rest', value: 22, show: '$22'}]},
  {type: 'block_scale', items: [{label: 'million', value: 1, show: '1'}, {label: 'billion', value: 1000, show: '1,000 ×'}, {label: 'trillion', value: 1000000, show: '1,000,000 ×'}]},
  {type: 'pay_gap', ratio: 270, left: 'one boss', right: 'workers'},
  {type: 'basket', unit: '$', fromLabel: 'year 1', toLabel: 'year 10', items: [{label: 'bread', prop: 'bread_loaf', from: 2, to: 3}, {label: 'fuel', prop: 'gas_pump', from: 30, to: 52}, {label: 'rent', prop: 'house', from: 900, to: 1500}, {label: 'phone', prop: 'phone_smart', from: 600, to: 450}]},
  {type: 'shrinking_dollar', fromLabel: 'year 1', toLabel: 'year 20', value: 0.55},
  {type: 'coin_split', parts: [{label: 'health', value: 28}, {label: 'pensions', value: 24}, {label: 'defence', value: 15}, {label: 'interest', value: 11}, {label: 'schools', value: 9}, {label: 'other', value: 13}]},
  {type: 'steps', nodes: ['bill written', 'committee', 'first house', 'second house', 'signed', 'law'].map((label, i) => ({id: `s${i}`, label}))},
  {type: 'flowchart', nodes: [{id: 'a', label: 'bank short of cash'}, {id: 'b', label: 'can it borrow?'}, {id: 'c', label: 'carries on'}, {id: 'd', label: 'state steps in?'}, {id: 'e', label: 'rescued'}, {id: 'f', label: 'fails'}],
    links: [{from: 'a', to: 'b'}, {from: 'b', to: 'c', label: 'yes'}, {from: 'b', to: 'd', label: 'no'}, {from: 'd', to: 'e', label: 'yes'}, {from: 'd', to: 'f', label: 'no'}]},
  {type: 'cycle', nodes: ['prices rise', 'wages chase', 'costs rise', 'firms raise prices'].map((label, i) => ({id: `c${i}`, label}))},
  {type: 'funnel', parts: [{label: 'eligible', value: 240, show: '240m'}, {label: 'registered', value: 168, show: '168m'}, {label: 'voted', value: 137, show: '137m'}, {label: 'decided it', value: 40, show: '40m'}]},
  {type: 'pyramid', parts: [{label: 'emperor', value: 1}, {label: 'senators', value: 2}, {label: 'citizens', value: 3}, {label: 'everyone else', value: 4}]},
  {type: 'tug_of_war', left: {label: 'savers', look: 'pack:retiree', pull: 2}, right: {label: 'borrowers', look: 'pack:banker', pull: 3}},
  {type: 'dominoes', labels: ['house prices', 'mortgages', 'bank 1', 'bank 2', 'insurer', 'jobs']},
  {type: 'bridge', unit: 'bn', limit: 100, load: [{label: 'loans', value: 40}, {label: 'bonds', value: 35}, {label: 'bets', value: 50}]},
  {type: 'web', nodes: [{id: 'bank', label: 'bank', prop: 'vault_door', x: 0.5, y: 0.2}, {id: 'savers', label: 'savers', look: 'pack:retiree', x: 0.14, y: 0.62}, {id: 'cb', label: 'central bank', prop: 'safe', x: 0.86, y: 0.62}, {id: 'firms', label: 'borrowers', look: 'pack:shopkeeper', x: 0.5, y: 0.78}],
    links: [{from: 'savers', to: 'bank', label: 'deposits'}, {from: 'bank', to: 'firms', label: 'long loans', width: 2}, {from: 'savers', to: 'bank', label: 'want it back', dashed: true, both: true}, {from: 'cb', to: 'bank', label: 'emergency cash', width: 3}]},
  {type: 'org', nodes: [{id: 'h', label: 'holding company'}, {id: 'b', label: 'bank'}, {id: 'i', label: 'insurer'}, {id: 'f', label: 'fund'}, {id: 's', label: 'shell 1'}, {id: 't', label: 'shell 2'}],
    links: [{from: 'h', to: 'b', label: '100%'}, {from: 'h', to: 'i', label: '80%'}, {from: 'h', to: 'f', label: '51%'}, {from: 'f', to: 's', label: '100%'}, {from: 'f', to: 't', label: '49%'}]},
  {type: 'network', nodes: [{id: 'a', label: 'minister', look: 'pack:cabinet_minister'}, {id: 'b', label: 'lobbyist', look: 'pack:lobbyist'}, {id: 'c', label: 'banker', look: 'pack:banker'}, {id: 'd', label: 'regulator', look: 'pack:regulator'}, {id: 'e', label: 'editor', look: 'pack:editor'}],
    links: [{from: 'b', to: 'a', label: 'dinners'}, {from: 'c', to: 'b', label: 'fees'}, {from: 'd', to: 'c', label: 'old job', dashed: true}, {from: 'e', to: 'a', label: 'stories'}]},
  {type: 'timeline', events: [{date: 'day 1', label: 'bank fails'}, {date: 'day 3', label: 'markets drop'}, {date: 'day 5', label: 'plan drafted'}, {date: 'day 14', label: 'first vote\nfails'}, {date: 'day 18', label: 'second vote\npasses'}, {date: 'day 30', label: 'money\ngoes out'}]},
  {type: 'before_after', before: {title: 'before', lines: ['banks lend freely', 'rules are loose', 'houses keep rising']}, after: {title: 'after', lines: ['banks hoard cash', 'rules are tight', 'houses fall']}},
  {type: 'said', columns: [{name: 'minister', look: 'pack:cabinet_minister', lines: ['we had no choice', 'it will be repaid']}, {name: 'critic', look: 'pack:activist', lines: ['you saved the banks', 'not the homes']}, {name: 'banker', look: 'pack:banker', lines: ['the system was at risk']}]},
  {type: 'cast_board', people: [{look: 'pack:head_of_state_modern', name: 'the president', role: 'signs it'}, {look: 'pack:central_banker', name: 'the central banker', role: 'prints it'}, {look: 'pack:senator', name: 'the senator', role: 'votes on it'}, {look: 'pack:banker', name: 'the banker', role: 'receives it'},
    {look: 'pack:regulator', name: 'the regulator', role: 'watches it'}, {look: 'pack:worker_blue_collar', name: 'the worker', role: 'pays for it'}]},
];
const Still = () => { const f = useCurrentFrame(), chart = samples[f]; return <Explain shot={{template: 'explain', kind: 'chart', chart, heading: `${chart.type} (sample data)`, dur: 8}} t={7.5} id={`c${f}`} />; };
registerRoot(() => <Composition id="ChartsT11" component={Still} width={1920} height={1080} fps={30} durationInFrames={samples.length} />);
