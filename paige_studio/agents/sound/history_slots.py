"""Render owner-assigned history sound slots into out/. Empty assignments produce silence."""
import argparse
import json
import re
import subprocess
import wave
from collections import Counter
from pathlib import Path
import numpy as np
from history_sfx import load_table, plan

RATE = 48000
SLOTS = "pop whoosh page pen gavel footsteps crowd_cheer crowd_boo phone_ring keyboard camera_flash coins cash_register engine horn siren rotor hooves rain wind fire clock_tick typing paper_shuffle door applause murmur".split()
BEDS = "office courtroom crowd street wind factory night rain television".split()
MUSIC = "tension neutral reveal".split()
FORBIDDEN = {"stamp", "thud", "blip", "blips", "slam", "slam_text"}

def load_audio(path):
    result = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ar", str(RATE), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(result.stdout, dtype="<f4")

def save_audio(path, samples):
    with wave.open(str(path), "wb") as writer:
        writer.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
        writer.writeframes((np.clip(samples, -1, 1)*32767).astype("<i2").tobytes())

def mix_slots(events, seconds, assignments, library, voice=None):
    warnings, played = [], []
    track = np.zeros(round(seconds*RATE), dtype=np.float32)
    for event in events:
        key = event.get("slot")
        if event.get("kind") in FORBIDDEN or key in FORBIDDEN:
            continue
        if key not in SLOTS:
            if key: warnings.append(f"Unknown slot {key}")
            continue
        if not assignments.get(key): continue
        if key not in library: continue
        samples = library[key]
        start = round(event["t"]*RATE)
        if not 0 <= start < len(track): continue
        length = min(len(samples), len(track)-start)
        peak = np.max(np.abs(samples)) if len(samples) else 0
        if peak:
            track[start:start+length] += samples[:length] / peak * 10**(-20/20)
            played.append(event["t"])
    if voice is not None and len(voice):
        limit = max(np.max(np.abs(voice))*10**(-10/20), 0)
        peak = np.max(np.abs(track))
        if peak > limit: track *= limit/peak
    return track, warnings, played

def mix_bed(target, samples, voice, start, end, level, previous=True):
    if end <= start or len(samples)==0: return
    length=end-start
    source=np.resize(samples,length).astype(np.float32)
    rms=np.sqrt(np.mean(source**2))
    if not rms: return
    source *= 10**(level/20)/rms
    for offset in range(0,length,480):
        stop=min(length,offset+480)
        speech=voice[start+offset:start+stop]
        if len(speech) and np.sqrt(np.mean(speech**2))>.008: source[offset:stop]*=10**(-12/20)
    fade=min(length//2,round(RATE*1.5))
    if fade:
        source[:fade]*=np.linspace(0,1,fade)
        source[-fade:]*=np.linspace(1,0,fade)
    target[start:end]+=source

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("project");parser.add_argument("--config",type=Path);parser.add_argument("--mix",action="store_true")
    args=parser.parse_args()
    if not re.fullmatch(r"[\w-]+",args.project): parser.error("Invalid project name")
    out=Path("out")/args.project
    source=Path("projects")/args.project
    props=json.loads((out/"history_props.json").read_text())
    cues=json.loads((out/"history_cues.json").read_text())
    total=sum(s["dur"] for s in props["shots"])
    defaults={"slots":dict.fromkeys(SLOTS),"ambience":dict.fromkeys(BEDS),"music":dict.fromkeys(MUSIC),"events":[],"beds":[]}
    template = out / "sound_slots.json"
    if not template.exists():
        template.write_text(json.dumps(defaults, indent=2) + "\n")
    config=json.loads(args.config.read_text()) if args.config else defaults
    base=args.config.parent if args.config else out
    warnings=[]
    for group,known in (("slots",SLOTS),("ambience",BEDS),("music",MUSIC)):
        for key in config.get(group,{}):
            if key not in known: warnings.append(f"Unknown {group} key {key}")
    library={k:load_audio(base/v) for k,v in config.get("slots",{}).items() if k in SLOTS and v and (base/v).is_file()}
    automatic, _ = plan(cues, load_table(args.config))
    manual = config.get("events", [])
    manual_times = {round(e["t"], 3) for e in manual}
    events = [e for e in automatic if round(e["t"], 3) not in manual_times] + manual
    forbidden_times={round(c["t"],3) for c in cues if c["kind"] in FORBIDDEN}
    events=[e for e in events if round(e["t"],3) not in forbidden_times]
    voice=None
    if args.mix:
        sheet=json.loads((source/"beats.json").read_text())
        voice=load_audio(source/sheet["audio"])[:round(total*RATE)]
    track,issues,played=mix_slots(events,total,config.get("slots",{}),library,voice)
    warnings+=issues
    demo=Path("out/history_format/T16");demo.mkdir(parents=True,exist_ok=True)
    save_audio(demo/"silent_default_60s.wav",np.zeros(RATE*60,dtype=np.float32))
    if args.mix:
        narration=np.zeros_like(track);narration[:len(voice)]=voice
        for bed in config.get("beds",[]):
            group=bed.get("group");key=bed.get("slot")
            if group not in ("ambience","music") or key not in defaults[group]:
                warnings.append(f"Unknown bed {group}/{key}");continue
            file=config.get(group,{}).get(key)
            if not file:continue
            begin=max(0,round(bed["start"]*RATE));end=min(len(track),round(bed["end"]*RATE))
            if group=="music" and begin==0 and not bed.get("allowColdOpen"):continue
            mix_bed(track,load_audio(base/file),narration,begin,end,-26 if group=="music" else -30)
        raw=out/"history_slot_mix_raw.wav";save_audio(raw,np.clip(narration+track,-1,1))
        subprocess.run(["ffmpeg","-y","-v","error","-i",str(raw),"-af","loudnorm=I=-16:TP=-1.5:LRA=7","-ar",str(RATE),str(out/"history_slot_mix.wav")],check=True)
    planned=sorted(c["t"] for c in cues);ends=[0]+sorted(played)+[total]
    report=["# History sound review","",f"Duration {total:.2f} seconds. {len(planned)} visual cue records. {len(played)} audible events. {len(played)*60/total:.2f} audible events/minute.",f"Longest interval without an audible event {max(b-a for a,b in zip(ends,ends[1:])):.2f}s.",f"Visual cue pairs under 0.15s apart: {sum(b-a<.15 for a,b in zip(planned,planned[1:]))}.",f"Effect-track sample peak {np.max(np.abs(track)):.6f}.","", "Slot | Assigned file | Duration seconds | Sample peak","---|---|---:|---:"]
    for k in SLOTS:
        a=library.get(k,[]);report.append(f"{k} | {config.get('slots',{}).get(k) or 'silent'} | {len(a)/RATE:.3f} | {max(np.abs(a),default=0):.4f}")
    report += ["","Warnings",*(warnings or ["None"]),"","Owner assignments: sound_slots.json. First listening file: out/history_format/T16/silent_default_60s.wav."]
    (out/"sound_report.md").write_text("\n".join(report)+"\n")
    print("\n".join(report[:6]))
if __name__=="__main__":main()
