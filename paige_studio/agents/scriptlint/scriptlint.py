#!/usr/bin/env python3
"""Script lint: reads script.md (+ research.md claims table) and reports problems.

Usage (from paige_studio/):
  npm run scriptlint -- "<episode folder or number>" [--research] [--strict] [--json]
  python agents/scriptlint/scriptlint.py <folder> [--script FILE] [--research-file FILE]

Read-only. Exit code 1 if any ERROR. Rules are in rules/WRITING.md and rules/RESEARCH_PACK.md.
"""
import argparse, json, re, sys
from pathlib import Path

WPM = 130                 # measured at voice speed 1.1, see rules/RESEARCH_PACK.md
FLOOR_WORDS = 40 * WPM    # 5200
CEILING_WORDS = 60 * WPM  # 7800

# errors: owner-banned vocabulary (WRITING.md sections 1, 6, 8, 9)
BANNED = [r"delv\w*", r"harness\w*", r"leverag\w*", r"unlock\w*", r"elevat(?:e|es|ed|ing)", r"foster\w*",
          r"empower\w*", r"navigat(?:e|es|ed|ing)", r"spearhead\w*", r"bolster\w*", r"unravel\w*",
          r"underscor(?:e|es|ed|ing)", r"tapestry", r"crucible", r"symphony", r"robust", r"seamless\w*",
          r"cutting-edge", r"pivotal", r"intricate", r"profound\w*", r"monumental", r"unprecedented",
          r"stark reminder", r"cautionary tale", r"quietly", r"fundamentally", r"deeply", r"remarkabl\w+",
          r"inextricabl\w+", r"catalyst", r"dive into", r"unleash\w*", r"furthermore", r"moreover",
          r"in addition", r"it(?: is|'s|’s) worth noting", r"needless to say", r"indeed", r"in fact",
          r"as previously mentioned", r"as we will see", r"buckle up", r"here(?:'s|’s) the kicker",
          r"picture this", r"let(?:'s|’s) take a look", r"let(?:'s|’s) dive in",
          r"while some (?:critics|argue|say)", r"it remains to be seen", r"opinions remain divided",
          r"lessons? of history"]
# warnings: real words that are sometimes fine (a named monument, a will's testament)
BANNED_CHECK = [r"beacon", r"monument", r"testament"]
VAGUE = [r"one of the (?:largest|biggest|greatest|most|richest|worst|best|first|few)", r"arguably",
         r"perhaps the", r"among the (?:largest|biggest|most|worst|best)", r"some of the (?:largest|biggest|most)",
         r"a (?:massive|huge|enormous|vast) (?:amount|number|sum)", r"countless",
         r"many (?:experts|historians|economists|critics)"]
NEGPAR = [r"\b(?:wasn't|isn't|weren't|aren't|wasn’t|isn’t|was not|is not|were not)\s+(?:just|only|merely|simply)\b",
          r"\bnot (?:just|only|merely|simply)\b[^.?!]{0,60}\bbut\b"]
NUMWORDS = r"(?:hundred|thousand|million|billion|trillion|percent|per cent|dozen)"
SPELLED = r"\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)\b"
CLAIM_RE = re.compile(r"\d|\$|%|[\"“”]|\b" + NUMWORDS + r"\b", re.I)
MARKER_RE = re.compile(r"\[\s*(S\d+[a-z]?(?:\s*[,;]\s*S\d+[a-z]?)*)\s*\]")
VERIFY_RE = re.compile(r"\[VERIFY[^\]]*\]", re.I)
ABBR = re.compile(r"\b(?:Mr|Mrs|Ms|Dr|St|No|Jr|Sr|vs|Gen|Col|Sen|Rep|Gov|Pres|Co|Corp|Inc|Ltd|Mt|Lt|Capt|Rev|Hon)\.|\b(?:[A-Z]\.){1,}")

CONCRETE = set("""law bill act charter decree ledger letter map ship fleet bank vote ballot court judge senate house
army navy fort port harbor city town river island bridge factory mine farm field church palace parliament treaty
contract memo report speech telegram newspaper poster photograph painting coin gold silver note check cash dollar
pound debt loan stock share price tariff tax budget deficit crowd soldier troop protester voter worker sailor
merchant president king queen emperor general senator governor secretary chairman office room desk door gate
wall window train truck plane tower building home street road mountain desert sea ocean border camp prison jail
hospital school university library table chart graph number figure""".split())
STOP_CAPS = set("""I The A An It He She They We You This That These Those There Here And But So Then Now When While If
In On At By For With As After Before Within Over Under Yet Or Nor What Why How Who Where Which His Her Their Its
Our My Your One Two Three Some Most Many Each Every No Not""".split())


def read(p):
    return Path(p).read_text(encoding="utf-8", errors="replace")


def split_sentences(par):
    t = ABBR.sub(lambda m: m.group(0).replace(".", "․"), par)
    parts = re.split(r"(?<=[.!?])[\"”]?\s+(?=[A-Z\"“\[])", t)
    return [s.replace("․", ".").strip() for s in parts if s.strip()]


def clean(s):
    s = MARKER_RE.sub("", s)
    s = VERIFY_RE.sub("", s)
    return re.sub(r"\s+", " ", s).strip()


def words(s):
    return len(re.findall(r"[A-Za-z0-9$%][A-Za-z0-9$%'’.,\-]*", s))


def parse_script(text):
    """-> chapters: list of dict(title, line, paragraphs=[(line, raw)])"""
    chapters, state = [], {"cur": None, "par": [], "pl": 0}

    def flush():
        if state["par"] and state["cur"] is not None:
            state["cur"]["paragraphs"].append((state["pl"], " ".join(state["par"])))
        state["par"] = []

    def new(title, ln):
        flush()
        state["cur"] = {"title": title, "line": ln, "paragraphs": []}
        chapters.append(state["cur"])

    for i, line in enumerate(text.splitlines(), 1):
        st = line.strip()
        if st.startswith("## "):
            new(st[3:].strip(), i)
            continue
        if st.startswith("#") or st.startswith(">") or st.startswith("<!--") or re.fullmatch(r"[-*_]{3,}", st) or not st:
            flush()
            continue
        if state["cur"] is None:
            new("(before first chapter)", i)
        if not state["par"]:
            state["pl"] = i
        state["par"].append(st)
    flush()
    return [c for c in chapters if c["paragraphs"] or c["title"] != "(before first chapter)"]


def split_row(line):
    return [c.strip() for c in line.strip().strip("|").split("|")]


def parse_tables(text):
    """-> list of (heading, header cells lowercase, rows[(line, cells)])"""
    lines = text.splitlines()
    out, heading, i = [], "", 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith("#"):
            heading = ln.lstrip("# ").strip()
        if ln.strip().startswith("|") and i + 1 < len(lines) and re.fullmatch(r"[\s|:\-]+", lines[i + 1].strip()):
            head = [c.lower() for c in split_row(ln)]
            rows, j = [], i + 2
            while j < len(lines) and lines[j].strip().startswith("|"):
                rows.append((j + 1, split_row(lines[j])))
                j += 1
            out.append((heading, head, rows))
            i = j
            continue
        i += 1
    return out


def _int(s):
    d = re.sub(r"\D", "", s or "")
    return int(d) if d else None


def load_research(text):
    claims, budget, notes = {}, [], []
    for heading, head, rows in parse_tables(text):
        if "id" in head and "status" in head:
            for ln, cells in rows:
                def g(name, cells=cells, head=head):
                    for k, h in enumerate(head):
                        if h.startswith(name) and k < len(cells):
                            return cells[k]
                    return ""
                cid = g("id")
                if cid:
                    claims.setdefault(cid, []).append(dict(
                        line=ln, chapter=g("chapter"), claim=g("claim"), figure=g("figure"), date=g("date"),
                        s1=g("source 1"), s2=g("source 2"), quote=g("quote"), status=g("status").lower()))
        elif "chapter" in head and "words" in head:
            for ln, cells in rows:
                w = _int(cells[head.index("words")]) if len(cells) > head.index("words") else None
                if w is None:
                    notes.append("budget row not understood on line %d" % ln)
                    continue
                need = None
                if "claims needed" in head and len(cells) > head.index("claims needed"):
                    need = _int(cells[head.index("claims needed")])
                budget.append(dict(chapter=cells[head.index("chapter")], words=w, need=need))
    return claims, budget, notes


def check_research(F, claims, budget):
    add = lambda *a: F.append(a)
    if not budget:
        add("ERROR", "R02", 0, "research.md has no 'Length budget' table (Chapter | Words | Claims needed | Claims in table)")
    if not claims:
        add("ERROR", "R03", 0, "research.md has no claims table (needs ID and Status columns)")
    per_ch = {}
    for cid, rows in claims.items():
        if len(rows) > 1 and not all(r["status"] == "conflict" for r in rows):
            add("ERROR", "R04", rows[1]["line"], "claim ID %s is used for more than one row" % cid)
        for r in rows:
            st = r["status"]
            if st not in ("verified", "[verify]", "verify", "conflict"):
                add("ERROR", "R05", r["line"], "%s: status must be verified, [VERIFY] or conflict (got '%s')" % (cid, st))
            if st == "verified" and r["s1"].strip().lower() in ("", "n/a"):
                add("ERROR", "R06", r["line"], "%s: verified with no Source 1" % cid)
            if st == "verified" and re.search(r"\d", r["figure"]) and not r["s2"].strip():
                add("WARN", "R07", r["line"], "%s: has a figure but no Source 2 (key figures need two)" % cid)
            if st == "verified" and re.search(r"wikipedia|gemini|antigravity|chatgpt|ai report", r["s1"] + " " + r["s2"], re.I):
                add("ERROR", "R08", r["line"], "%s: Wikipedia or an AI report is a lead, not a source; cite the primary" % cid)
            q = r["quote"].strip().lower()
            if q not in ("", "n/a", "-", "none") and not re.search(r"p\.|page|ch\.|\d", q):
                add("WARN", "R09", r["line"], "%s: quote has no stated place where it is documented" % cid)
            if st == "conflict":
                add("WARN", "R10", r["line"], "%s: conflict row; the script must name both sources or drop the number" % cid)
            m = re.search(r"\d+", r["chapter"])
            key = m.group(0) if m else r["chapter"].strip().lower()
            per_ch[key] = per_ch.get(key, 0) + (1 if st == "verified" else 0)
    for k, b in enumerate(budget):
        if b["need"] is None:
            continue
        m = re.search(r"\d+", b["chapter"])
        key = m.group(0) if m else ("0" if k == 0 else b["chapter"].strip().lower())
        have = per_ch.get(key, 0)
        if have < b["need"]:
            add("WARN", "R11", 0, "budget: '%s' needs %d verified claims for %d words, has %d: write research_requests.md, do not pad" % (b["chapter"], b["need"], b["words"], have))
    tot = sum(b["words"] for b in budget)
    if budget and tot < FLOOR_WORDS:
        add("ERROR", "R12", 0, "budget totals %d words, under the 40-minute floor of %d" % (tot, FLOOR_WORDS))
    if budget and tot > CEILING_WORDS:
        add("WARN", "R13", 0, "budget totals %d words, over the 60-minute ceiling of %d" % (tot, CEILING_WORDS))


def lint(script_text, research_text=None, strict=False, research_only=False):
    F = []
    add = lambda *a: F.append(a)
    claims, budget = {}, []
    if research_text is not None:
        claims, budget, notes = load_research(research_text)
        for n in notes:
            add("WARN", "R01", 0, n)
        check_research(F, claims, budget)
    if research_only or script_text is None:
        return F, {}

    chapters = parse_script(script_text)
    stats = {"chapters": [], "total_words": 0}
    allsent, markers_used = [], set()
    for ci, ch in enumerate(chapters):
        cw = 0
        for pl, raw in ch["paragraphs"]:
            for grp in MARKER_RE.findall(raw):
                markers_used.update(m.strip() for m in re.split(r"[,;]\s*", grp))
            cw += words(clean(raw))
            has = bool(MARKER_RE.search(raw))
            for s in split_sentences(raw):
                allsent.append((ci, pl, s, has))
        stats["chapters"].append((ch["title"], cw))
        stats["total_words"] += cw
    total = stats["total_words"]

    if total < FLOOR_WORDS:
        add("ERROR", "L01", 0, "script is %d narration words (about %.1f min at %d wpm), under the 40-minute floor of %d. Do not pad: list the research needed in research_requests.md" % (total, total / WPM, WPM, FLOOR_WORDS))
    elif total > CEILING_WORDS:
        add("WARN", "L02", 0, "script is %d words, over the 60-minute ceiling of %d" % (total, CEILING_WORDS))
    for k, (title, cw) in enumerate(stats["chapters"]):
        if budget and k < len(budget):
            b = budget[k]["words"]
            if cw < 0.85 * b:
                add("ERROR", "L03", chapters[k]["line"], "'%s': %d words, budget %d (under by %d). Short chapter: add sourced material, not filler" % (title, cw, b, b - cw))
            elif cw > 1.2 * b:
                add("WARN", "L04", chapters[k]["line"], "'%s': %d words, budget %d (over by %d)" % (title, cw, b, cw - b))
        else:
            lo, hi = (180, 260) if k == 0 else (600, 950)
            if k > 0 and re.search(r"ending|close|outro|final", title, re.I):
                lo, hi = 160, 950
            if not (lo <= cw <= hi):
                add("WARN", "L05", chapters[k]["line"], "'%s': %d words, usual range %d to %d" % (title, cw, lo, hi))
    if budget and len(budget) != len(chapters):
        add("WARN", "L06", 0, "budget has %d chapters, script has %d" % (len(budget), len(chapters)))

    qcount = so_count = heres = 0
    for ci, pl, s, has in allsent:
        c = clean(s)
        lc = c.lower()
        for pat in BANNED:
            m = re.search(r"(?<![\w-])" + pat + r"(?![\w-])", lc)
            if m:
                add("ERROR", "W01", pl, "banned wording '%s' in: %s" % (m.group(0), c[:90]))
        for pat in BANNED_CHECK:
            m = re.search(r"(?<![\w-])" + pat + r"(?![\w-])", lc)
            if m:
                add("WARN", "W02", pl, "'%s' is on the banned list unless it is a proper name; check: %s" % (m.group(0), c[:90]))
        if re.search("—|–|(?<!-)--(?!-)", c):
            add("ERROR", "W03", pl, "em or en dash or double hyphen: " + c[:90])
        for pat in NEGPAR:
            if re.search(pat, lc):
                add("ERROR", "W04", pl, "negative parallelism ('not just X but Y'): " + c[:90])
        for pat in VAGUE:
            m = re.search(pat, lc)
            if m:
                add("ERROR", "W05", pl, "vague superlative '%s' (state it plainly or flag it): %s" % (m.group(0), c[:90]))
        if re.search(r"\?[\"”]?$", c):
            qcount += 1
            if ci != 0:
                add("ERROR", "W06", pl, "rhetorical question outside the cold open: " + c[:90])
        if c.startswith("So,"):
            so_count += 1
        if "here's what" in lc or "here’s what" in lc:
            heres += 1
        n = words(c)
        if n > 35:
            add("WARN", "W07", pl, "%d-word sentence (spoken thoughts rarely pass 15; split it): %s" % (n, c[:70]))
    if qcount > 1:
        add("WARN", "W08", 0, "%d question sentences; the cold open gets one framing question" % qcount)
    if so_count > 15:
        add("WARN", "W09", 0, "%d sentences start with 'So,' (limit 15)" % so_count)
    if heres > 5:
        add("WARN", "W10", 0, "%d uses of \"here's what\" (limit 5)" % heres)

    for i, line in enumerate(script_text.splitlines(), 1):
        if VERIFY_RE.search(line):
            add("ERROR", "S03", i, "[VERIFY] left in script: " + line.strip()[:90])

    for ci, pl, s, has in allsent:
        c = clean(s)
        if not CLAIM_RE.search(c) and not re.search(SPELLED + r"\s+" + NUMWORDS, c, re.I):
            continue
        ok = bool(MARKER_RE.search(s)) if strict else has
        if not ok:
            add("ERROR" if strict else "WARN", "C01", pl, "number, date or quote with no [S#] marker%s: %s" % ("" if strict else " in its paragraph", c[:90]))

    if research_text is not None:
        for m in sorted(markers_used):
            if m not in claims:
                add("ERROR", "C02", 0, "marker [%s] is in the script but has no row in the claims table" % m)
            else:
                st = claims[m][0]["status"]
                if st in ("[verify]", "verify"):
                    add("ERROR", "S04", 0, "marker [%s] points to a [VERIFY] claim" % m)
                if st == "conflict":
                    add("WARN", "S05", 0, "marker [%s] points to a conflict row: the script must name both sources" % m)
        unused = [k for k in claims if k not in markers_used]
        if unused:
            add("INFO", "C03", 0, "%d claim rows never used in the script (e.g. %s)" % (len(unused), ", ".join(unused[:6])))
    elif markers_used:
        add("INFO", "C04", 0, "no research.md found, markers not cross-checked")

    noshow = 0
    for ci, pl, s, _ in allsent:
        c = clean(s)
        if words(c) < 9:
            continue
        toks = re.findall(r"[A-Za-z][A-Za-z'’\-]*", c)
        has_proper = any(t[0].isupper() and t not in STOP_CAPS for t in toks[1:])
        has_num = bool(re.search(r"\d|\$|[\"“]", c)) or bool(re.search(NUMWORDS, c, re.I))
        has_obj = any(t.lower() in CONCRETE or t.lower().rstrip("s") in CONCRETE for t in toks)
        if not (has_proper or has_num or has_obj):
            noshow += 1
            if noshow <= 40:
                add("WARN", "V01", pl, "nothing showable (name a person, place, number, document or object): " + c[:100])
    if noshow > 40:
        add("WARN", "V01", 0, "%d sentences with nothing showable in total (first 40 listed)" % noshow)
    stats["sentences"] = len(allsent)
    stats["noshow"] = noshow
    return F, stats


def find_episode(arg, root):
    p = Path(arg)
    if p.is_dir():
        return p
    base = root / "01_ACTIVE_PRODUCTION"
    if base.is_dir():
        for d in sorted(base.iterdir()):
            if d.is_dir() and (d.name == arg or d.name.lower().startswith(arg.lower() + " ") or arg.lower() in d.name.lower()):
                return d
    return None


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episode", help="episode folder, or its number or part of its title (searched in 01_ACTIVE_PRODUCTION)")
    ap.add_argument("--script")
    ap.add_argument("--research-file")
    ap.add_argument("--research", action="store_true", help="research pack only (no script needed)")
    ap.add_argument("--strict", action="store_true", help="a marker is needed in the same sentence (default: same paragraph)")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--quiet", action="store_true", help="hide INFO and show at most 8 lines per rule")
    a = ap.parse_args(argv)
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    root = Path(__file__).resolve().parents[3]
    ep = find_episode(a.episode, root)
    if ep is None:
        print("episode folder not found: " + a.episode)
        return 2
    sp = Path(a.script) if a.script else ep / "script.md"
    rp = Path(a.research_file) if a.research_file else (ep / "research.md" if (ep / "research.md").exists() else None)
    if rp is None and not a.research_file:
        subs = sorted(ep.glob("research_revision_*/research.md"))
        rp = subs[-1] if subs else None
    script_text = read(sp) if (sp.exists() and not a.research) else None
    if not a.research and script_text is None:
        print("no script at %s" % sp)
        return 2
    F, stats = lint(script_text, read(rp) if rp else None, strict=a.strict, research_only=a.research)
    order = {"ERROR": 0, "WARN": 1, "INFO": 2}
    if a.json:
        print(json.dumps({"findings": F, "stats": stats}, indent=1, default=str))
    else:
        print("script: %s | research: %s" % (sp if script_text else "(none)", rp or "(none)"))
        if stats:
            print("narration words: %d (%.1f min at %d wpm; floor %d), sentences: %d" % (stats["total_words"], stats["total_words"] / WPM, WPM, FLOOR_WORDS, stats["sentences"]))
            for t, w in stats["chapters"]:
                print("  %5d  %s" % (w, t))
        shown = {}
        for lvl, rule, ln, msg in sorted(F, key=lambda f: (order[f[0]], f[1], f[2])):
            if a.quiet and lvl == "INFO":
                continue
            shown[(lvl, rule)] = shown.get((lvl, rule), 0) + 1
            if a.quiet and shown[(lvl, rule)] > 8:
                continue
            print("%-5s %s %s %s" % (lvl, rule, ("L%d" % ln) if ln else "--", msg))
        c = {l: sum(1 for f in F if f[0] == l) for l in order}
        print("errors %d, warnings %d, info %d" % (c["ERROR"], c["WARN"], c["INFO"]))
    return 1 if any(f[0] == "ERROR" for f in F) else 0


if __name__ == "__main__":
    sys.exit(main())
