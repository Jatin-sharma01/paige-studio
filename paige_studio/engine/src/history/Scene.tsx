import {ExteriorBack, ExteriorFront, exteriorTime} from './Exteriors';
import {isExterior, EXTERIOR_MARKS, type ExteriorSet} from './exteriorRecipes';
import {placeLabels} from "./autoLayout";
import {cameraBox} from './transitions';
import type {Camera} from './types';
import {RoomBack,RoomFront,Foreground,type ForegroundItem} from './RoomArt';
import {isRoom,roomMarks,type RoomSet} from './roomRecipes';
import {ActingPerson} from './ActingPerson';
import {schedule,type Action} from './actions';
import {CrowdLayer,type LayeredCrowd} from './CrowdLayer';
import type {CastUse, CastEra} from './castPack';
import { AbsoluteFill } from "remotion";
import { useId, cloneElement, type ReactElement } from "react";
import {
  actorAt,
  handOf,
  handOfLook,
  lookOf,
  Person,
  variant,
  type ActorKey,
  type ActorPose,
  type Face,
} from "./Cast";
import {
  DateSpotlight,
  DateTag, dateScale,
  Label,
  PillTag,
  Pop,
  spotlightDate,
  StampMark,
  toneOf,
} from "./devices";
import { Paige, talkMouth } from "./Paige";
import { useMouth } from "./voice";
import { Prop, PROP_SYMBOLS, type PropOptions } from "./props";
import { actAt, isMover, Mover, moveAt, type Fleet, type MoverAct, type MoverMove } from "./Movers";
import {
  EXT_GROUND,
  INT_GROUND,
  SetBack,
  SetDefs,
  SetFront,
  type SetSpec,
} from "./Sets";
import { PlaceBack, PlaceFront, placeStage, type PlaceSpec } from "./Places";
import { RallyBack, RallyFront, rallyStage, type RallySpec } from "./Rally";
import { C, clamp01, easeInOut, easeOut, H, W, LIGHT, SHADE, DEPTH } from "./theme";
import type { Stamp, Tone } from "./types";

// The scene family (C01 to C04, C07, C08, C10 to C12 in ZIRO_STYLE_BIBLE.md): a set, a few actors who act out
// the sentence, an optional crowd row, lettering and speech lines. Optional focus (a spotlight on one actor)
// and aside (the scene blurs and Paige steps in front to comment).

// A mark that declares its own ground line sets where a standing actor's feet go; no mark ground = the set's ground.
export const markGroundLine = (setGround: number, back?: boolean, markGround?: number) => (markGround ?? setGround) - (back ? 110 : 0);
export type SceneActor = CastUse & {
  look: string; // a name in CAST
  x?: number;
  at?: `mark:${string}`;
  back?: boolean; // stands further away: smaller, higher, slightly faded
  scale?: number;
  facing?: 1 | -1;
  pose?: ActorPose;
  face?: Face;
  side?: boolean; // starts turned to a three-quarter view (towards `facing`); keys can turn it with side: true / false
  actions?: Action[];
  keys?: ActorKey[];
  talk?: [number, number][];
  sit?: boolean; // seated on a chair of the set: put x on the chair; the actor is raised onto the seat
};
export type SceneShotBody = {
  pills?: (import('./types').Pill & {scale?:number})[];
  template: "scene";
  actorShade?: boolean; // T17b: a flat darker tone on the shadow side of each actor, from the set's light (off unless true)
  foreground?: ForegroundItem[]; // T17b: dark low-detail pieces cut by the frame edge, drawn in front of everything
  depthFade?: boolean; // T17b: the backdrop is veiled by a flat grey so it sits behind the actors (off unless true)
  vivid?: boolean; // retain saturated, readable foregrounds in a night scene
  set: (SetSpec | RallySpec | PlaceSpec | RoomSet | ExteriorSet) & {era?: CastEra}; // place: a whole drawn modern location (Places.tsx); // rally: a mass crowd and a stage drawn as one composition (Rally.tsx)
  cheer?: { at: number }; // rally sets: when the crowd's arms go up (left out: they cheer throughout)
  actors?: SceneActor[];
  crowd?: LayeredCrowd | {
    look: string;
    count: number;
    x0: number;
    x1: number;
    back?: boolean;
    pose?: ActorPose;
    face?: Face;
    keys?: { at: number; pose?: ActorPose; face?: Face }[];
    signs?: {symbol: (typeof PROP_SYMBOLS)[number]; tone?: PropOptions['tone']}[]; // repeat symbol-only placards across the row
    march?: { by: number; at?: number; speed?: number };
  }; // march: the whole row walks `by` pixels
  props?: (PropOptions & {
    prop: string;
    x: number;
    y: number;
    scale?: number;
    at?: number;
    flip?: boolean;
    front?: boolean;
    move?: MoverMove;
    // movers only (vehicles, animals, machines: Movers.tsx). x, y = the ground under the middle.
    colour?: string;
    gait?: "stand" | "walk" | "gallop";
    rider?: CastUse & { look: string; pose?: ActorPose; face?: Face };
    fleet?: Fleet;
    act?: MoverAct;
  })[]; // front: drawn in front of the actors (a podium, a desk). move: travels to x (pixels a second, default 260); an animal trots, a vehicle rolls
  // a named prop (props.tsx) in an actor's hand from `at`; each `give` hands it to another actor: both turn to
  // each other and reach out, and the prop crosses from hand to hand. Stand the two about 250 px apart.
  holds?: (PropOptions & {
    prop: string;
    actor: number;
    at?: number;
    until?: number;
    scale?: number;
    give?: { at: number; to: number }[];
  })[];
  labels?: {
    at: number;
    x?: number; // hint only; the engine places labels (autoLayout.ts)
    y?: number;
    actor?: number; // tie the label to an actor: it sits above that head
    text: string;
    caps?: boolean;
    tone?: Tone;
    size?: number;
  }[];
  says?: { at: number; actor: number; text: string; until?: number }[];
  stamps?: Stamp[];
  focus?: { at: number; actor: number; until?: number; label?: string };
  aside?: { at: number; until?: number };
  push?: number; // total slow push over the shot, e.g. 1.06
};

const SCALE = 0.95;
const INTERIOR_SCALE = 1.18; // rooms frame closer than landscapes

export const Scene: React.FC<{
  shot: SceneShotBody & {
    dur: number;
    date?: string;
    spotlight?: { at: number; to: string; from?: string };
  };
  t: number;
  id: string;
}> = ({ shot, t, id }) => {
  const rally =
    shot.set.kind === "rally"
      ? rallyStage(shot.set.view)
      : shot.set.kind === "place"
        ? placeStage(shot.set.name)
        : null;
  const ground = rally
    ? rally.ground
    : (isRoom(shot.set)||shot.set.kind === "interior")
      ? INT_GROUND
      : EXT_GROUND;
  // a rally set lights its own crowd, so actors keep their colours there
  const night =
    shot.set.kind === "rally" || shot.set.kind === "place"
      ? false
      : shot.set.kind === "interior"
        ? !!shot.set.night
        : isRoom(shot.set)? shot.set.light==="night" || !!shot.set.state?.lightsOff : isExterior(shot.set) ? exteriorTime(shot.set) === "night" : shot.set.sky === "night";
  const marks=isRoom(shot.set)?roomMarks(shot.set.kind):isExterior(shot.set)?EXTERIOR_MARKS:{};
  const actors=(shot.actors??[]).map(a=>{
    const mark=a.at?.startsWith('mark:')?marks[a.at.slice(5)]:undefined;
    return {...a,x:mark?.x??a.x??960,sit:a.sit??mark?.sit,markGround:mark?.ground};
  });
  const holds = shot.holds ?? [];
  // holding and handing over are acted out with ordinary keys, added here so the beat sheet only names the prop
  const extra: ActorKey[][] = actors.map(() => []);
  const busy = new Set(
    holds.flatMap((h) => [h.actor, ...(h.give ?? []).map((g) => g.to)]),
  );
  for (const h of holds) {
    let who = h.actor;
    extra[who].push({ at: h.at ?? 0, pose: "hold" });
    for (const g of [...(h.give ?? [])].sort((a, b) => a.at - b.at)) {
      const dir = actors[g.to].x >= actors[who].x ? 1 : -1;
      extra[who].push(
        { at: g.at - 0.3, pose: "point", side: true, facing: dir as 1 | -1 },
        { at: g.at + 0.45, pose: "idle", side: false },
      );
      extra[g.to].push(
        { at: g.at - 0.2, pose: "point", side: true, facing: -dir as 1 | -1 },
        { at: g.at + 0.45, pose: "hold", side: false },
      );
      who = g.to;
    }
    if (h.until !== undefined) extra[who].push({ at: h.until, pose: "idle" });
  }
  const states = actors.map((a, i) =>
    actorAt(
      t,
      { x: a.x, facing: a.facing, pose: a.pose, face: a.face, side: a.side },
      [...(a.keys ?? []), ...extra[i]],
    ),
  );
  const base = rally
    ? rally.scale
    : SCALE * (shot.set.kind === "interior" ? INTERIOR_SCALE : 1);
  const place = (back?: boolean, scale?: number, markGround?: number) => ({
    g: markGroundLine(ground, back, markGround),
    s: (scale ?? 1) * base * (back ? 0.74 : 1),
  });
  const events=schedule(actors);
  const order = actors
    .map((_, i) => i)
    .sort((a, b) => Number(!!actors[b].back) - Number(!!actors[a].back));
  const zoom = 1 + ((shot.push ?? 1) - 1) * clamp01(t / shot.dur);
  const cam = cameraBox((shot as {camera?: Camera}).camera, shot.dur, t);
  const zk = (zoom + (shot.aside ? 0 : 0)) * (cam ? 1.0042 : 1);
  const holdText = `translate(960 540) scale(${1 / zk}) translate(-960 -540)` + (cam ? ` scale(${1 / cam.s}) translate(${-cam.tx} ${-cam.ty})` : '');
  const aside = shot.aside
    ? easeOut((t - shot.aside.at) / 0.3) *
      (shot.aside.until !== undefined
        ? 1 - easeOut((t - shot.aside.until) / 0.3)
        : 1)
    : 0;
  const focusOn =
    shot.focus &&
    t >= shot.focus.at &&
    (shot.focus.until === undefined || t < shot.focus.until)
      ? shot.focus
      : null;
  const date = shot.spotlight ? spotlightDate(t, shot.spotlight) : shot.date;
  const crowd = shot.crowd;
  const asideMouth = useMouth(
    t,
    shot.aside ? [[shot.aside.at + 0.2, shot.aside.until ?? shot.dur]] : [],
  );
  const tone = night
    ? { filter: shot.vivid ? "brightness(1.12) saturate(1.4)" : "brightness(0.72) saturate(0.75)" }
    : undefined;

  const placed = placeLabels(shot);
  const shadeId = useId();
  const lightKey = isRoom(shot.set) ? (shot.set.state?.lightsOff ? "night" : shot.set.light ?? "day") : isExterior(shot.set) ? exteriorTime(shot.set) : "day";
  const L = LIGHT[(lightKey === "dusk" ? "evening" : lightKey) as keyof typeof LIGHT] ?? LIGHT.day;
  // the shadow side is the side the light travels towards; a light from straight above shades the lower body instead
  const shade = (el: ReactElement, i: number, cx: number, gy: number, s: number) => {
    if (!shot.actorShade) return el;
    const side = Math.abs(L.dir[0]) >= 0.15 ? Math.sign(L.dir[0]) : 0;
    const rect = side
      ? { x: side > 0 ? cx + SHADE.edge * s : cx - SHADE.edge * s - 260 * s, y: gy - 480 * s, w: 260 * s, h: 500 * s }
      : { x: cx - 200 * s, y: gy - 150 * s, w: 400 * s, h: 170 * s };
    const id = `${shadeId}-sh${i}`;
    return (
      <g key={i}>
        {el}
        <g clipPath={`url(#${id})`}>
          <clipPath id={id}><rect x={rect.x} y={rect.y} width={rect.w} height={rect.h} /></clipPath>
          <g style={{ filter: `brightness(${1 - (SHADE.base + L.strength * SHADE.gain)})` }}>{cloneElement(el, { key: undefined })}</g>
        </g>
      </g>
    );
  };

  const headOf = (i: number) => {
    const p = place(actors[i].back, actors[i].scale);
    return {
      x: states[i].x,
      y: p.g - 326 * p.s,
      r: 62 * p.s,
      top: p.g - 440 * p.s,
    };
  };

  const drawProps = (front: boolean) =>
    (shot.props ?? []).map((p, i) => {
      if (!!p.front !== front) return null;
      if (!isMover(p.prop)) return undefined;
      // a mover faces the way it travels, tips along a climbing path, and carries its rider
      const m = moveAt([p.x, p.y], p.move, t), s = p.scale ?? 1, r = p.rider;
      const end = p.move?.path?.at(-1)?.[0] ?? p.move?.x ?? p.x;
      const face = m.dir || (end < p.x ? -1 : 1);
      return (
        <Pop key={`p${i}`} x={m.x} y={m.y} t={t} at={p.at ?? 0}>
          <g transform={`scale(${s * face * (p.flip ? -1 : 1)} ${s}) rotate(${m.tilt})`}>
            <Mover name={p.prop} t={t} d={m.d / s} go={m.go} p={actAt(p.act, p.state, t)} colour={p.colour} state={p.state} gait={p.gait} fleet={p.fleet}
              rider={r ? (x, y, k) => <Person look={lookOf(r.look, r)} state={actorAt(t, { x, pose: r.pose, face: r.face })} ground={y} scale={k} t={t} seed={5 + i} /> : undefined} />
          </g>
        </Pop>
      );
    }).map((node, i) => {
      const p = (shot.props ?? [])[i];
      return node !== undefined ? node : (
        <Pop
          key={`p${i}`}
          x={
            p.x +
            (p.move
              ? ((p.move.x ?? p.x) - p.x) *
                easeInOut(
                  clamp01(
                    (t - p.move.at) /
                      (Math.abs((p.move.x ?? p.x) - p.x) / (p.move.speed ?? 260)),
                  ),
                )
              : 0)
          }
          y={
            p.y -
            (p.move &&
            t > p.move.at &&
            t < p.move.at + Math.abs((p.move.x ?? p.x) - p.x) / (p.move.speed ?? 260)
              ? Math.abs(
                  Math.sin(
                    t * (p.prop === "horse" || p.prop === "dog" ? 11 : 23),
                  ),
                ) * (p.prop === "horse" || p.prop === "dog" ? 9 : 2)
              : 0)
          }
          t={t}
          at={p.at ?? 0}
        >
          <g
            transform={`scale(${(p.scale ?? 1) * (p.flip ? -1 : 1)} ${p.scale ?? 1})`}
          >
            <Prop name={p.prop} tone={p.tone} label={p.label} stack={p.stack} open={p.open} state={p.state} />
          </g>
        </Pop>
      );
    });

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom + aside * 0.03})`,
          filter:
            aside > 0.01
              ? `blur(${aside * 9}px) brightness(${1 - aside * 0.28})`
              : undefined,
        }}
      >
        {/* T17: while a camera move runs the art is drawn 0.42% larger (about 4 px a side), so outlines that end on the frame edge stay off screen; at rest nothing changes */}
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={(shot as {camera?: unknown}).camera ? {transform: "scale(1.0042)", transformOrigin: "50% 50%"} : undefined}>
          <SetDefs />
          {shot.set.kind === "rally" ? (
            <RallyBack set={shot.set} t={t} cheer={shot.cheer?.at} />
          ) : shot.set.kind === "place" ? (
            <PlaceBack set={shot.set} t={t} />
          ) : (
            isRoom(shot.set)?<RoomBack set={shot.set} t={t}/>:isExterior(shot.set)?<ExteriorBack set={shot.set} t={t}/>:<SetBack set={shot.set} t={t} />
          )}
          {shot.depthFade && <rect width={W} height={H} fill={night ? DEPTH.night : DEPTH.day} opacity={DEPTH.opacity} />}
          <g style={tone}>
            {crowd && "layout" in crowd ? <CrowdLayer crowd={crowd} ground={ground} t={t} actorHeads={actors.map((a,i)=>{
                const p=place(a.back,a.scale), height=lookOf(a.look,a).recipe?.height;
                const scale=p.s*({short:.9,tall:1.1,child:.7,average:1})[height??'average'];
                return {x:states[i].x,y:p.g-(a.sit?96:0)-(a.sit?285:340)*scale,w:230*scale,h:245*scale};
              })}/> : crowd
              ? [...Array(crowd.count)].map((_, i) => {
                  const x =
                    crowd.x0 +
                    ((crowd.x1 - crowd.x0) * i) / Math.max(1, crowd.count - 1);
                  const p = place(crowd.back, 0.86);
                  // each member reacts a beat after the last, so the row ripples instead of moving as one
                  const st = actorAt(
                    t - (i % 4) * 0.07,
                    {
                      x,
                      facing: i % 2 ? -1 : 1,
                      pose: crowd.signs?.length ? "hold" : crowd.pose,
                      face: crowd.face,
                    },
                    crowd.keys,
                  );
                  const sign = crowd.signs?.[i % crowd.signs.length];
                  const drawCrowd = (state: typeof st) => <g key={`c${i}`}>
                    <Person look={variant(crowd.look, i)} state={state} ground={p.g + (i % 2) * 14} scale={p.s} t={t} seed={i+3} dim={crowd.back ? .5 : .15} bare={!!sign}/>
                    {sign && (PROP_SYMBOLS as readonly string[]).includes(sign.symbol) && <g transform={`translate(${handOfLook(variant(crowd.look, i), state, p.g + (i % 2) * 14, p.s, t, i+3).join(" ")}) scale(${p.s})`}>
                      <path d="M0 0 V-185" stroke={C.ink} strokeWidth={7}/>
                      <rect x={-70} y={-275} width={140} height={105} rx={8} fill={C.parchment} stroke={C.ink} strokeWidth={4}/>
                      <g transform="translate(0 -222) scale(.25)"><Prop name={sign.symbol} held tone={sign.tone}/></g>
                    </g>}
                  </g>;
                  const m = crowd.march;
                  if (m) {
                    const mt = clamp01(
                      (t - (m.at ?? 0)) / (Math.abs(m.by) / (m.speed ?? 170)),
                    );
                    return drawCrowd({...st, x:x+m.by*mt, facing:m.by>0?1:-1, walking:t >= (m.at ?? 0) && mt<1, turn:clamp01(Math.min((t-(m.at ?? 0))/.2,(1-mt)*8))});
                  }
                  return drawCrowd({...st,x});
                })
              : null}
            {drawProps(false)}
            {order.map((i) => {
              const a = actors[i];
              const p = place(a.back, a.scale, a.sit ? undefined : a.markGround);
              if(events.some(e=>e.actor===i||e.partner===i))return <ActingPerson key={i} events={events} i={i} t={t}
                places={actors.map((actor,j)=>({...place(actor.back,actor.scale,actor.sit?undefined:actor.markGround),x:states[j].x}))}
                look={lookOf(a.look,{...a,occurrence:actors.slice(0,i).filter(other=>other.look===a.look).length})}
                state={states[i]} seated={!!a.sit} talk={talkMouth(t,a.talk??[])} bare={busy.has(i)}/>;
              if (a.sit)
                return shade(
                  <Person
                    key={i}
                    look={lookOf(a.look, {...a, occurrence: actors.slice(0, i).filter(other => other.look === a.look).length})}
                    state={states[i]}
                    ground={(a.markGround??p.g) - 96}
                    scale={p.s}
                    t={t}
                    seed={i}
                    talk={talkMouth(t, a.talk ?? [])}
                    sit
                    bare={busy.has(i)}
                  />, i, states[i].x, (a.markGround??p.g) - 96, p.s
                );
              return shade(
                <Person
                  key={i}
                  look={lookOf(a.look, {...a, occurrence: actors.slice(0, i).filter(other => other.look === a.look).length})}
                  state={states[i]}
                  ground={p.g}
                  scale={p.s}
                  t={t}
                  seed={i}
                  talk={talkMouth(t, a.talk ?? [])}
                  dim={a.back ? 0.45 : 0}
                  bare={busy.has(i)}
                />, i, states[i].x, p.g, p.s
              );
            })}
            {drawProps(true)}
            {holds.map((h, i) => {
              if (t < (h.at ?? 0) || (h.until !== undefined && t >= h.until))
                return null;
              const hand = (n: number) => {
                const p = place(actors[n].back, actors[n].scale);
                return {
                  v: handOfLook(lookOf(actors[n].look, {...actors[n], occurrence:actors.slice(0,n).filter(a=>a.look===actors[n].look).length}), states[n], actors[n].sit ? p.g - 96 : p.g, p.s, t, n, !!actors[n].sit),
                  s: p.s,
                };
              };
              let a = hand(h.actor);
              for (const g of [...(h.give ?? [])].sort((x, y) => x.at - y.at)) {
                if (t < g.at) break;
                const b = hand(g.to);
                const k = easeInOut((t - g.at) / 0.3);
                a = {
                  v: [
                    a.v[0] + (b.v[0] - a.v[0]) * k,
                    a.v[1] + (b.v[1] - a.v[1]) * k - Math.sin(k * Math.PI) * 14,
                  ],
                  s: a.s + (b.s - a.s) * k,
                };
              }
              return (
                <Pop
                  key={`h${i}`}
                  x={a.v[0]}
                  y={a.v[1] - 26 * a.s}
                  t={t}
                  at={h.at ?? 0}
                >
                  <g transform={`scale(${(h.scale ?? 0.3) * a.s})`}>
                    <Prop name={h.prop} held tone={h.tone} label={h.label} stack={h.stack} open={h.open} state={h.state} />
                  </g>
                </Pop>
              );
            })}
          </g>
          {shot.set.kind === "rally" ? (
            <RallyFront set={shot.set} t={t} cheer={shot.cheer?.at} />
          ) : shot.set.kind === "place" ? (
            <PlaceFront set={shot.set} t={t} />
          ) : (
            isRoom(shot.set)?<RoomFront set={shot.set}/>:isExterior(shot.set)?<ExteriorFront set={shot.set} t={t}/>:<SetFront set={shot.set} />
          )}
          {shot.foreground?.length ? <Foreground items={shot.foreground} /> : null}
        </svg>
      </AbsoluteFill>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        style={{ position: "absolute" }}
      >
        {focusOn
          ? (() => {
              const h = headOf(focusOn.actor);
              const k = easeInOut((t - focusOn.at) / 0.3);
              const r = 2300 + (h.r * 2.6 - 2300) * k;
              return (
                <g>
                  <mask id={`focus-${id}`}>
                    <rect width={W} height={H} fill="white" />
                    <circle cx={h.x} cy={h.y} r={r} fill="black" />
                  </mask>
                  <rect
                    width={W}
                    height={H}
                    fill="#000"
                    opacity={0.6}
                    mask={`url(#focus-${id})`}
                  />
                  <circle
                    cx={h.x}
                    cy={h.y}
                    r={r}
                    fill="none"
                    stroke="#fff"
                    strokeOpacity={0.5 * k}
                    strokeWidth={4}
                  />
                  {focusOn.label ? (
                    <Label
                      x={h.x}
                      y={h.y - h.r * 2.6 - 26}
                      text={focusOn.label}
                      t={t}
                      at={focusOn.at + 0.3}
                      size={64}
                      outline
                      caps
                    />
                  ) : null}
                </g>
              );
            })()
          : null}
        {(shot.says ?? []).map((s, i) => {
          if (t < s.at || (s.until !== undefined && t >= s.until)) return null;
          const h = headOf(s.actor);
          return (
            <Label
              key={i}
              x={Math.max(260, Math.min(W - 260, h.x))}
              y={h.top - 26}
              text={s.text}
              t={t}
              at={s.at}
              size={54}
              outline
            />
          );
        })}
        {/* owner 15 Nov 2026: lettering holds still on screen while the camera and push move the picture under it */}
        <g transform={holdText}>
        {(shot.pills ?? []).map((p,i)=><g key={`standin-${i}`} transform={`translate(${p.x ?? 960} ${p.y ?? 960}) scale(${p.scale ?? 1})`}><PillTag p={{...p,x:0,y:0}} t={t}/></g>)}
        {(shot.labels ?? []).map((l, i) => {
          const pl = placed[i];
          if (!pl || t >= pl.to) return null;
          return (
            <Label
              key={i}
              x={Math.round(pl.x)}
              y={Math.round(pl.y)}
              text={l.text}
              t={t}
              at={l.at}
              size={pl.size}
              outline
              halo={!!l.tone && l.tone !== "white" && l.tone !== "yellow"}
              colour={toneOf(l.tone)}
              caps={pl.caps}
              cps={pl.caps ? 20 : 30}
            />
          );
        })}
        {(shot.stamps ?? []).map((s, i) => (
          <StampMark key={i} s={s} t={t} />
        ))}
        </g>
        {aside > 0.01 ? (
          <g transform={`translate(${(1 - aside) * 520} 0)`}>
            <Paige
              x={1560}
              ground={1330}
              scale={1.55}
              t={t}
              flip
              brows="up"
              mouth={asideMouth}
              poses={[{ at: shot.aside!.at + 0.3, pose: "present" }]}
            />
          </g>
        ) : null}
        {shot.spotlight ? (
          <DateSpotlight t={t} at={shot.spotlight.at} id={`sspot-${id}`} />
        ) : null}
        {date ? <DateTag text={date} scale={dateScale(t, shot.spotlight)} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
