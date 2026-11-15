export const THUMB_LAYOUTS=[
  {id:'split-focus',name:'Subject + headline',use:'One strong subject beside up to three large words.'},
  {id:'evidence-banner',name:'Evidence + banner',use:'One source image with a clear caption band.'},
  {id:'contrast-panels',name:'Two-image contrast',use:'Compare two source images without inventing a before/after claim.'},
] as const;
export type ThumbnailDesign={layout:typeof THUMB_LAYOUTS[number]['id'];title:string;headline:string;image:string;comparisonImage?:string;accent:string;focus:[number,number];secondFocus:[number,number];zoom:number;
  secondZoom?:number;textScale?:number;textColor?:string;background?:string;imageSide?:'left'|'right'};
export type ThumbnailElement={kind:'frame'|'box'|'headline';[key:string]:unknown};
export type ThumbnailBuilderState={revision:string;readOnly:boolean;designs:{id:string;design:ThumbnailDesign}[]};
export function validateThumbnailDesign(raw:unknown):ThumbnailDesign {
  if(!raw || typeof raw!=='object' || Array.isArray(raw))throw new Error('Expected thumbnail design settings');
  const d=raw as ThumbnailDesign;
  const known=['layout','title','headline','image','comparisonImage','accent','focus','secondFocus','zoom','secondZoom','textScale','textColor','background','imageSide'];
  if(Object.keys(d).some(k=>!known.includes(k)))throw new Error('Unknown thumbnail design setting');
  if(!THUMB_LAYOUTS.some(l=>l.id===d.layout))throw new Error('Unknown thumbnail layout');
  if(typeof d.title!=='string' || d.title.length>160 || typeof d.headline!=='string' || !d.headline.trim() || d.headline.trim().split(/\s+/).length>3 || d.headline.length>40 || /[\r\n\x00-\x1f]/.test(d.headline))throw new Error('Use one to three headline words, up to40 characters, and a title up to160 characters');
  const file=(s:unknown)=>typeof s==='string' && /^assets\/(images|uploads|documents)\/[A-Za-z0-9_./ -]+\.(png|jpe?g|webp)$/i.test(s) && !s.split('/').some(p=>p==='.' || p==='..');
  if(!file(d.image) || (d.comparisonImage!==undefined && d.comparisonImage!=='' && !file(d.comparisonImage)))throw new Error('Choose an existing project image');
  if(d.layout==='contrast-panels' && !file(d.comparisonImage))throw new Error('Choose a second image for the comparison');
  if(!/^#[0-9a-f]{6}$/i.test(d.accent))throw new Error('Use a six-digit accent colour');
  if(!Number.isFinite(d.zoom) || d.zoom<1 || d.zoom>2.5)throw new Error('Image zoom must be between1 and2.5');
  if(d.secondZoom!==undefined && (!Number.isFinite(d.secondZoom) || d.secondZoom<1 || d.secondZoom>2.5))throw new Error('Comparison zoom must be between1 and2.5');
  if(d.textScale!==undefined && (!Number.isFinite(d.textScale) || d.textScale<.75 || d.textScale>1.15))throw new Error('Headline scale must be between0.75 and1.15');
  for(const color of [d.textColor,d.background])if(color!==undefined && !/^#[0-9a-f]{6}$/i.test(color))throw new Error('Use six-digit text and background colours');
  if(d.imageSide!==undefined && !['left','right'].includes(d.imageSide))throw new Error('Image side must be left or right');
  for(const focus of [d.focus,d.secondFocus])if(!Array.isArray(focus) || focus.length!==2 || focus.some(x=>!Number.isFinite(x) || x<0 || x>1))throw new Error('Image focus must stay inside the image');
  return {...d,headline:d.headline.trim().replace(/\s+/g,' ')};
}
/** Same source geometry feeds the layout preview and existing Pillow renderer. */
export function thumbnailElements(input:ThumbnailDesign):ThumbnailElement[] {
  const d=validateThumbnailDesign(input),W=1920,H=1080;
  const box=(x:number,y:number,w:number,h:number,color:string):ThumbnailElement=>({kind:'box',x,y,w,h,color});
  const frame=(file:string,x:number,y:number,w:number,h:number,focus:[number,number],zoom=d.zoom):ThumbnailElement=>({kind:'frame',file,x,y,w,h,focus,zoom});
  const headline=(text:string,x:number,y:number,size:number,maxw:number):ThumbnailElement=>({kind:'headline',text,x,y,size:size*(d.textScale ?? 1),maxw,font:'impact',fill:d.textColor ?? '#ffffff',stroke:'#111318',sw:3});
  const background=d.background ?? '#111318',right=d.imageSide==='right';
  if(d.layout==='split-focus')return [box(0,0,W,H,background),frame(d.image,right?880:0,0,1040,H,d.focus),box(right?864:1040,0,16,H,d.accent),
    ...d.headline.split(' ').map((word,i,words)=>headline(word,right?440:1480,540+(i-(words.length-1)/2)*220,210,750))];
  if(d.layout==='contrast-panels')return [frame(d.image,0,0,950,H,d.focus),frame(d.comparisonImage!,970,0,950,H,d.secondFocus,d.secondZoom ?? d.zoom),box(950,0,20,H,d.accent),box(0,0,W,260,background),box(0,260,W,12,d.accent),headline(d.headline,960,126,190,1770)];
  return [frame(d.image,0,0,W,H,d.focus),box(0,778,W,302,background),box(0,766,W,12,d.accent),headline(d.headline,960,925,205,1770)];
}
