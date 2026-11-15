// The owner's Claude plan limits: how much of the 5-hour session window and of
// the weekly window is used, the numbers Claude Code's /usage shows. They come
// from two places:
// - every chat answer: Claude Code reports the windows with each message it sends;
// - on demand: Claude Code started without a message (no tokens) and asked for
//   its /usage data. The SDK marks that call experimental, so a failure only
//   leaves the numbers out, and the page links to claude.ai's usage page.
// The limits belong to the account, not a project, so the last numbers are kept
// in out/limits.json and shown again after a restart.
import {query, type SDKRateLimitEvent, type SDKUserMessage} from '@anthropic-ai/claude-agent-sdk';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT} from '../../cli/project';
import type {LimitWindow, Limits} from '../shared/types';

const FILE = join(ROOT, 'out', 'limits.json');

let last: Limits | null = (() => {
  try {
    return existsSync(FILE) ? (JSON.parse(readFileSync(FILE, 'utf8')) as Limits) : null;
  } catch {
    return null;
  }
})();
let reading: Promise<Limits> | null = null;

export const limits = () => last;

const keep = (l: Limits) => {
  // a "no numbers" answer doesn't wipe numbers read earlier
  last = l.session || l.week || !(last?.session || last?.week) ? l : {...last, none: l.none};
  try {
    mkdirSync(join(ROOT, 'out'), {recursive: true});
    writeFileSync(FILE, JSON.stringify(last, null, 2));
  } catch {
    // only a cache
  }
  return last;
};

const iso = (s: number | undefined) => (s ? new Date(s * 1000).toISOString() : null);

// From the rate-limit message Claude Code sends during each answer. Its windows
// are fractions (0.59 is 59 %).
type Window = {utilization?: number; resetsAt?: number};
export const fromEvent = (e: SDKRateLimitEvent): Limits | null => {
  const info = e.rate_limit_info as SDKRateLimitEvent['rate_limit_info'] & {
    unifiedWindows?: Record<string, Window>;
  };
  const w = info.unifiedWindows ?? {};
  const win = (x?: Window): LimitWindow | undefined => (typeof x?.utilization === 'number' ? {used: Math.round(x.utilization * 1000) / 10, resets: iso(x.resetsAt)} : undefined);
  const session = win(w.five_hour);
  const week = win(w.seven_day);
  if (!session && !week) return null;
  return keep({
    checked: new Date().toISOString(),
    plan: last?.plan,
    session,
    week,
    status: info.status,
  });
};

// Asks Claude Code for its /usage data. At most once a minute unless forced.
export const readLimits = (force = false): Promise<Limits> => {
  if (!force && last && Date.now() - new Date(last.checked).getTime() < 60_000) return Promise.resolve(last);
  reading ??= ask().finally(() => (reading = null));
  return reading;
};

const ask = async (): Promise<Limits> => {
  let release = () => {};
  const idle = new Promise<void>((r) => (release = r));
  async function* none(): AsyncGenerator<SDKUserMessage> {
    await idle; // no message is ever sent, so nothing is spent
  }
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20_000);
  try {
    const q = query({
      prompt: none(),
      options: {cwd: ROOT, abortController: abort, settingSources: []},
    });
    const u = await q.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({skipBehaviors: true});
    const r = u.rate_limits;
    const win = (x?: {utilization: number | null; resets_at: string | null} | null): LimitWindow | undefined =>
      typeof x?.utilization === 'number' ? {used: x.utilization, resets: x.resets_at} : undefined;
    const out: Limits = {
      checked: new Date().toISOString(),
      plan: u.subscription_type,
      session: win(r?.five_hour),
      week: win(r?.seven_day),
    };
    if (!out.session && !out.week)
      out.none = u.rate_limits_available ? 'Claude Code had no numbers this time.' : "Claude Code didn't report plan limits for this login. They show after your next message to Claude, or on claude.ai.";
    return keep(out);
  } catch (e) {
    return keep({
      checked: new Date().toISOString(),
      none: `Claude Code could not read the limits: ${(e as Error).message}`,
    });
  } finally {
    clearTimeout(timer);
    release();
    abort.abort();
  }
};
