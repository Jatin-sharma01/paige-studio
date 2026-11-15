import ts from 'typescript';
import {mkdirSync,writeFileSync} from 'node:fs';
import {CAST} from '../engine/src/history/Cast';
import {CAST_PACK} from '../engine/src/history/castPack';
import {PROPS} from '../engine/src/history/props';
import {ROOMS} from '../engine/src/history/roomRecipes';
import {EXTERIORS} from '../engine/src/history/exteriorRecipes';
const program=ts.createProgram(['engine/src/history/types.ts'],{target:ts.ScriptTarget.ES2022,moduleResolution:ts.ModuleResolutionKind.Bundler,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX,strict:true,skipLibCheck:true});
const checker=program.getTypeChecker();
type Schema=Record<string,any>;
const cache=new Map<ts.Type,Schema>();
function convert(t:ts.Type,depth=0):Schema {
 if(depth>35) throw new Error('Schema recursion exceeded');
 if(t.flags & (ts.TypeFlags.Any|ts.TypeFlags.Unknown))return {};
 if(t.isStringLiteral())return {const:t.value};
 if(t.isNumberLiteral())return {const:t.value};
 if(t.flags & ts.TypeFlags.BooleanLiteral)return {const:checker.typeToString(t)==='true'};
 if(t.flags & ts.TypeFlags.String)return {type:'string'};
 if(t.flags & ts.TypeFlags.TemplateLiteral)return {type:'string',pattern:'^'+(t as ts.TemplateLiteralType).texts.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('.*')+'$'};
 if(t.flags & ts.TypeFlags.Number)return {type:'number'};
 if(t.flags & ts.TypeFlags.Boolean)return {type:'boolean'};
 if(t.flags & ts.TypeFlags.Null)return {type:'null'};
 if(t.isUnion())return {anyOf:t.types.filter(v=>!(v.flags&ts.TypeFlags.Undefined)).map(v=>convert(v,depth+1))};
 if(checker.isTupleType(t)){const args=checker.getTypeArguments(t as ts.TypeReference);return {type:'array',prefixItems:args.map(v=>convert(v,depth+1)),minItems:(t as any).target.minLength,maxItems:args.length};}
 if(checker.isArrayType(t))return {type:'array',items:convert(checker.getTypeArguments(t as ts.TypeReference)[0],depth+1)};
 if(cache.has(t))return cache.get(t)!;
 const properties:Schema={},required:string[]=[];
 const result:Schema={type:'object',properties,additionalProperties:false};cache.set(t,result);
 for(const p of checker.getPropertiesOfType(t)){
  const decl=p.valueDeclaration??p.declarations?.[0];if(!decl)continue;
  properties[p.name]=convert(checker.getTypeOfSymbolAtLocation(p,decl),depth+1);
  if(!(p.flags&ts.SymbolFlags.Optional))required.push(p.name);
 }
 if(required.length)result.required=required;
 const index=checker.getIndexTypeOfType(t,ts.IndexKind.String);if(index)result.additionalProperties=convert(index,depth+1);
 return result;
}
const source=program.getSourceFile('engine/src/history/types.ts')!;
const declaration=source.statements.find(n=>ts.isTypeAliasDeclaration(n)&&n.name.text==='Shot')!;
const compiled=convert(checker.getTypeAtLocation(declaration));
const authoring:Schema=JSON.parse(JSON.stringify(compiled));
function adapt(s:Schema){
 // Legacy document exhibits without lines still compile; validator warns explicitly.
 if(s.properties?.kind?.const==='document')s.required=s.required?.filter((k:string)=>k!=='lines');
 if(s.properties){
  for(const [k,v] of Object.entries(s.properties) as [string,Schema][]){
   adapt(v);
   if(['at','until','pulseAt'].includes(k))s.properties[k]={anyOf:[v,{type:'string',pattern:'^@'}]};
   if(k==='set'||k==='terrain')s.properties[k]={anyOf:[v,{type:'string'}]};
  }
 }
 for(const key of ['anyOf','prefixItems'])s[key]?.forEach(adapt);
 if(s.items)adapt(s.items);
}
adapt(authoring);
for(const branch of authoring.anyOf){branch.properties.from={type:'string'};branch.properties.note={type:'string'};branch.properties.gag={type:'boolean'};branch.properties.why={type:'string'};branch.properties.verify={type:'boolean'};branch.required=branch.required.filter((k:string)=>k!=='dur');branch.required.push('from');if(branch.properties.view)branch.properties.view={anyOf:[branch.properties.view,{const:'world'}]};}
const libraries={looks:[...Object.keys(CAST),...Object.keys(CAST_PACK),...Object.keys(CAST_PACK).map(k=>'pack:'+k)],props:Object.keys(PROPS),sets:[...Object.keys(ROOMS),...Object.keys(EXTERIORS)]};
const schema={$schema:'https://json-schema.org/draft/2020-12/schema',title:'History beat sheet',type:'object',required:['words','shots'],properties:{audio:{type:'string'},words:{type:'string'},levels:{type:'string'},until:{type:'string'},standins:{type:'object'},terrains:{type:'object'},sets:{type:'object'},shots:{type:'array',minItems:1,items:authoring}},additionalProperties:false,$defs:{compiledShot:compiled,look:{enum:libraries.looks},prop:{enum:libraries.props},namedSet:{enum:libraries.sets}}};
mkdirSync('engine/schema',{recursive:true});writeFileSync('engine/schema/beatsheet.schema.json',JSON.stringify(schema,null,2)+'\n');
console.log(`Schema generated from Shot types; ${libraries.looks.length} look spellings, ${libraries.props.length} props, ${libraries.sets.length} named sets.`);
