// Claude in the review page. Each message the owner sends becomes one turn of
// a Claude Code session (the same login as the `claude` command), working in
// paige_studio/ with the guard in guard.ts. The session id is kept in
// review/chat.json, so closing the page doesn't lose the conversation.
import {query, type HookCallback, type SDKMessage, type SDKUserMessage} from '@anthropic-ai/claude-agent-sdk';
import {relative, resolve, sep} from 'node:path';
import {ROOT} from '../../cli/project';
import {checkProject} from '../../rules/check/check';
import type {ChatContext, ChatEntry, ChatTool, ServerEvent} from '../shared/types';
import {makeGuard} from './guard';
import {fromEvent, readLimits} from './limits';
import type {Stills} from '../../cli/stills';
import type {Store} from './store';

const prompt = (project: string) => `
You are working inside the Paige Studio review page with the owner, who is watching a live preview of the video "${project}".
- The video is projects/${project}/scenes.json. When you save it, the preview reloads by itself within a second. Make the smallest edit that does what the owner asked; do not rewrite scenes they did not mention.
- Before your first edit in this conversation, read paige_studio/rules/RULES.md and paige_studio/library/CATALOG.md (pose, look, object, template names and when to use them). Use only names that exist there.
- Each message starts with a [Review page] block: the playhead time, the scene it is in, any selection the owner drew on the video (a rectangle, a circle or a freehand pen outline, in 1920x1080 frame pixels) and any comments they picked. With a selection, a picture of that frame is attached at half size with the selection drawn on in magenta: look at it to see which thing the owner means (a character, a label, a map pin, part of a picture), then find that thing in the scene.
- After every edit to scenes.json the server runs the checker and tells you what it found. Fix any errors you caused before you answer.
- Comments live in projects/${project}/review/comments.json. When you fix one, set its status to "fixed", fixedBy to "claude-review" and reply to one sentence saying what you changed. Never set "done"; only the owner does that.
- Need a picture, document or clip you don't have? Do not guess a file name. Add an entry to projects/${project}/assets/requests.json (id, need, scene, use, why, search, sources, status "open") and tell the owner. Public domain sources only (archive.org, LOC, NARA, Wikimedia public domain, NASA, DVIDS, destockd.com).
- If the owner asks for something no template covers, build it, then ask whether to save it as a template in library/templates/.
- Never invent historical facts, dates, numbers or quotes. If unsure, write [VERIFY] and say so.
- Answer in a few plain sentences: what you changed and where to look. The owner reads these between edits.
`;

// The owner's selection in words. The picture shows it too; the numbers let
// Claude match it to x/y values in scenes.json.
const selection = (ctx: ChatContext) => {
  const [x, y, w, h] = ctx.box!.map(Math.round);
  const where = `x=${x} y=${y} w=${w} h=${h} in the 1920x1080 frame (centre ${Math.round(x + w / 2)}, ${Math.round(y + h / 2)})`;
  if (ctx.shape === 'ellipse') return `The owner circled an area: an ellipse filling ${where}.`;
  if (ctx.shape === 'pen' && ctx.points?.length) {
    // every few points is enough to follow the outline
    const step = Math.max(1, Math.ceil(ctx.points.length / 24));
    const path = ctx.points.filter((_, i) => i % step === 0).map(([px, py]) => `${Math.round(px)},${Math.round(py)}`).join(' ');
    return `The owner drew round an area freehand with the pen. Its outline fits in ${where}; the outline runs through ${path}.`;
  }
  return `The owner drew a box at ${where}.`;
};

// one content block of a user message (text or image)
type Block = Exclude<SDKUserMessage['message']['content'], string> extends (infer U)[] ? U : never;

const summarize = (name: string, input: Record<string, unknown>): string => {
  const file = input.file_path ?? input.notebook_path ?? input.path;
  if (typeof file === 'string') return relative(ROOT, resolve(ROOT, file)).split(sep).join('/');
  if (typeof input.command === 'string') return input.command;
  if (typeof input.pattern === 'string') return input.pattern;
  if (typeof input.url === 'string') return input.url;
  if (typeof input.query === 'string') return input.query;
  return name;
};

export class ClaudeChat {
  busy = false;
  available = true;
  reason?: string;
  private abort: AbortController | null = null;
  private entries: ChatEntry[];
  private session?: string;
  private guard;
  private model?: string;

  constructor(
    private name: string,
    private store: Store,
    private stills: Stills,
    private emit: (e: ServerEvent) => void,
    opts: {allowEngine: boolean; model?: string},
  ) {
    const saved = store.chat();
    this.entries = saved.entries ?? [];
    this.session = saved.session;
    this.guard = makeGuard(name, opts);
    this.model = opts.model;
  }

  history = () => this.entries;

  reset() {
    this.stop();
    this.session = undefined;
    this.entries = [];
    this.store.saveChat(undefined, []);
  }

  stop() {
    this.abort?.abort();
  }

  private add(entry: ChatEntry) {
    this.entries.push(entry);
    this.store.saveChat(this.session, this.entries);
    this.emit({type: 'chat-entry', entry});
  }

  // The [Review page] block that tells Claude where the owner is looking.
  private describe(ctx: ChatContext | undefined): {block: string; line: string} {
    if (!ctx) return {block: '', line: ''};
    let props;
    try {
      props = JSON.parse(this.store.scenesText());
    } catch {
      return {block: '[Review page] scenes.json does not parse right now.\n', line: ''};
    }
    const fps = props.fps ?? 30;
    const t = ctx.frame / fps;
    const scene = props.scenes?.find((s: {id: string}) => s.id === ctx.scene) ?? props.scenes?.find((s: {start: number; end: number}) => t >= s.start && t < s.end);
    const lines = [`[Review page] Playhead at ${t.toFixed(2)} s (frame ${ctx.frame}, ${fps} fps).`];
    const short: string[] = [`${t.toFixed(1)} s`];
    if (scene) {
      lines.push(`Scene ${scene.id} (${scene.layout}${scene.template ? `, template ${scene.template}` : ''}, ${scene.start}–${scene.end} s, ${(t - scene.start).toFixed(2)} s into it):`);
      lines.push(JSON.stringify(scene));
      short.unshift(`scene ${scene.id}`);
    }
    if (ctx.box) {
      lines.push(selection(ctx));
      short.push(ctx.shape === 'pen' ? 'pen selection' : ctx.shape === 'ellipse' ? 'circle selection' : 'box selection');
    }
    const picked = this.store.comments().filter((c) => ctx.comments?.includes(c.id));
    for (const c of picked) {
      lines.push(`Comment ${c.id} (${c.status}, ${c.scene ?? '?'} at ${c.time.toFixed(1)} s${c.box ? `, ${c.shape ?? 'rect'} selection in box ${c.box.map(Math.round).join(',')}` : ''}): ${c.text}`);
    }
    if (picked.length) short.push(picked.map((c) => c.id).join(', '));
    return {block: lines.join('\n') + '\n\n', line: short.join(' · ')};
  }

  async send(text: string, ctx?: ChatContext) {
    if (this.busy) throw new Error('Claude is still working on the last message. Wait, or press Stop.');
    this.busy = true;
    this.emit({type: 'chat-busy', busy: true, phase: ctx?.picture || ctx?.box ? 'Rendering the frame' : 'Thinking'});
    const {block, line} = this.describe(ctx);
    this.add({role: 'owner', text, at: new Date().toISOString(), context: line || undefined});

    const content: Block[] = [];
    if (ctx && (ctx.picture || ctx.box)) {
      try {
        const jpg = await this.stills.frame(ctx.frame, {mark: ctx.box ? {box: ctx.box, shape: ctx.shape, points: ctx.points} : undefined});
        content.push({type: 'image', source: {type: 'base64', media_type: 'image/jpeg', data: jpg.toString('base64')}});
      } catch (e) {
        content.push({type: 'text', text: `(The picture of this frame could not be rendered: ${(e as Error).message})`});
      }
    }
    content.push({type: 'text', text: block + text});
    this.emit({type: 'chat-busy', busy: true, phase: 'Thinking'});

    const tools: ChatTool[] = [];
    let reply = '';
    this.abort = new AbortController();

    const pre: HookCallback = async (input) => {
      if (input.hook_event_name !== 'PreToolUse') return {};
      const v = this.guard(input.tool_name, (input.tool_input ?? {}) as Record<string, unknown>);
      const tool: ChatTool = {name: input.tool_name, summary: summarize(input.tool_name, (input.tool_input ?? {}) as Record<string, unknown>)};
      if (!v.ok) tool.denied = v.reason;
      tools.push(tool);
      this.emit({type: 'chat-tool', tool});
      return {hookSpecificOutput: {hookEventName: 'PreToolUse', permissionDecision: v.ok ? 'allow' : 'deny', permissionDecisionReason: v.ok ? undefined : v.reason}};
    };
    // After an edit to scenes.json, tell Claude what the checker thinks right away.
    const post: HookCallback = async (input) => {
      if (input.hook_event_name !== 'PostToolUse') return {};
      const file = String((input.tool_input as Record<string, unknown>)?.file_path ?? '');
      if (!file.endsWith('scenes.json')) return {};
      const issues = checkProject(this.name).filter((i) => i.level !== 'note');
      const text = issues.length
        ? `Checker after this edit:\n${issues.map((i) => `${i.level} ${i.rule} ${i.scene ?? ''} ${i.msg}${i.fix ? ` (fix: ${i.fix})` : ''}`).join('\n')}`
        : 'Checker after this edit: no errors or warnings.';
      return {hookSpecificOutput: {hookEventName: 'PostToolUse', additionalContext: text}};
    };

    async function* once(): AsyncGenerator<SDKUserMessage> {
      yield {type: 'user', message: {role: 'user', content}, parent_tool_use_id: null};
    }

    try {
      const run = query({
        prompt: once(),
        options: {
          cwd: ROOT,
          resume: this.session,
          model: this.model,
          abortController: this.abort,
          includePartialMessages: true,
          permissionMode: 'default',
          settingSources: ['project'],
          systemPrompt: {type: 'preset', preset: 'claude_code', append: prompt(this.name)},
          hooks: {PreToolUse: [{hooks: [pre]}], PostToolUse: [{matcher: 'Edit|Write|MultiEdit', hooks: [post]}]},
          // anything the hook didn't decide is refused: there is no one at a terminal to ask
          canUseTool: async (name) => ({behavior: 'deny', message: `${name} needs a permission the review page can't give.`}),
        },
      });
      for await (const m of run as AsyncIterable<SDKMessage>) {
        if (m.type === 'system' && 'session_id' in m) this.session = m.session_id;
        if (m.type === 'stream_event') {
          const ev = m.event;
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta' && !m.parent_tool_use_id) {
            reply += ev.delta.text;
            this.emit({type: 'chat-delta', text: ev.delta.text});
          }
          if (ev.type === 'message_start' && !m.parent_tool_use_id && reply && !reply.endsWith('\n\n')) {
            reply += '\n\n'; // text from the next step after a tool call starts a new paragraph
            this.emit({type: 'chat-delta', text: '\n\n'});
          }
        }
        if (m.type === 'rate_limit_event') {
          const l = fromEvent(m);
          if (l) this.emit({type: 'limits', limits: l});
        }
        if (m.type === 'result') {
          this.session = m.session_id;
          if (m.subtype !== 'success' && !reply) reply = `(Claude stopped: ${m.subtype})`;
          // usage is this answer's own; total_cost_usd and modelUsage run on over the whole conversation
          const u = m.usage;
          const tokens = u ? {input: u.input_tokens ?? 0, output: u.output_tokens ?? 0, cacheRead: u.cache_read_input_tokens ?? 0, cacheWrite: u.cache_creation_input_tokens ?? 0} : undefined;
          this.add({role: 'claude', text: reply.trim() || '(no reply)', at: new Date().toISOString(), tools, tokens});
        }
      }
    } catch (e) {
      const msg = this.abort.signal.aborted ? 'Stopped.' : `Claude could not run: ${(e as Error).message}`;
      if (!this.abort.signal.aborted && /auth|login|api key|credential/i.test(msg)) {
        this.available = false;
        this.reason = 'Claude Code is not logged in on this computer. Run `claude` in a terminal once and log in, then restart the review page.';
      }
      this.add({role: reply ? 'claude' : 'system', text: reply ? `${reply.trim()}\n\n(${msg})` : msg, at: new Date().toISOString(), tools});
    } finally {
      this.busy = false;
      this.abort = null;
      this.emit({type: 'chat-busy', busy: false});
      if (this.available) readLimits().then((limits) => this.emit({type: 'limits', limits})); // the plan name, if the answer didn't bring numbers
    }
  }
}
