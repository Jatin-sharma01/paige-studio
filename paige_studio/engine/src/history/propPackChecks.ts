import {PROP_SYMBOLS} from './props';
export function propPackWarnings(shots: readonly unknown[]): string[] {
 const warnings:string[]=[];
 shots.forEach((shot,i)=>{
  const s=shot as {props?: Record<string,unknown>[];holds?:Record<string,unknown>[];exhibits?:Record<string,unknown>[];crowd?:{signs?:Record<string,unknown>[]}};
  for (const [field,rows] of [['props',s.props],['holds',s.holds],['exhibits',s.exhibits?.filter(e=>e.kind==='prop')]] as const) (rows??[]).forEach((p,j)=>{
   const where=`shot ${i+1}: ${field}[${j}]`;
   if (p.tone !== undefined && !['primary','warn','neutral',...(field==='exhibits'?['ink','red','green','yellow','blue','purple','white']:[])].includes(String(p.tone))) warnings.push(`${where} tone is unknown`);
   if (p.stack !== undefined && (!Number.isInteger(p.stack)||Number(p.stack)<1||Number(p.stack)>8)) warnings.push(`${where} stack must be an integer from 1 to 8`);
   if (p.open !== undefined && typeof p.open !== 'boolean') warnings.push(`${where} open must be boolean`);
   if (p.state !== undefined && !['open','closed','ajar'].includes(String(p.state))) warnings.push(`${where} state is unknown`);
  });
  (s.crowd?.signs??[]).forEach((sign,j)=>{
   if (!(PROP_SYMBOLS as readonly unknown[]).includes(sign.symbol)) warnings.push(`shot ${i+1}: crowd.signs[${j}] symbol must be a registered symbol`);
  });
 });
 return warnings;
}
