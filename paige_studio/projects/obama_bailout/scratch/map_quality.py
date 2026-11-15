import bisect, json, subprocess as sp, os
from pathlib import Path
root=Path(__file__).resolve().parents[3]
os.chdir(root)
project=Path("projects/obama_bailout")
out=Path("out/obama_bailout")
work=out/"map_quality_v2"
work.mkdir(exist_ok=True)
original=out/"obama_bailout.mp4"
def run(args):
    sp.run([str(x) for x in args],check=True)
def probe(file, *args):
    return json.loads(sp.check_output(["ffprobe","-v","error",*args,"-of","json",str(file)]))
props=json.loads((out/"props.json").read_text("utf8"))
packets=probe(original,"-select_streams","v","-show_packets","-show_entries","packet=pts_time,flags")["packets"]
count=len(packets)
keys=sorted(round(float(p["pts_time"])*30) for p in packets if "K" in p["flags"])+[count]
spans=[]
sec=0
for shot in props["history"]["shots"]:
    start=round(sec*30)
    sec+=shot["dur"]
    if shot["template"]=="map":
        a=keys[bisect.bisect_right(keys,start)-1]
        b=keys[bisect.bisect_left(keys,round(sec*30))]
        if spans and a<=spans[-1][1]: spans[-1][1]=max(spans[-1][1],b)
        else: spans.append([a,b])
cuts=sorted({0,count,*[x for pair in spans for x in pair]})
jobs=[]
run(["ffmpeg","-loglevel","error","-y","-i",original,"-map","0:v","-c","copy","-f","segment","-segment_frames",",".join(map(str,cuts[1:-1])),"-reset_timestamps","1",work/"part%03d.mp4"])
parts=[]
for i,(a,b) in enumerate(zip(cuts,cuts[1:])):
    part=work/f"part{i:03}.mp4"
    frames=lambda f:int(probe(f,"-select_streams","v","-show_entries","stream=nb_frames")["streams"][0]["nb_frames"])
    assert frames(part)==b-a,(i,a,b,frames(part))
    if [a,b] in spans:
        part=work/f"map{i:03}.mp4"
        jobs.append(dict(a=a,b=b,path=str(part.resolve())))
    parts.append(part)
(work/"jobs.json").write_text(json.dumps(jobs))
print(f"{len(jobs)} ranges, {sum(j['b']-j['a'] for j in jobs)} frames",flush=True)
run(["node",project/"scratch/map_quality_render.cjs"])
for f,a,b in zip(parts,cuts,cuts[1:]):
    assert frames(f)==b-a
manifest=work/"parts.txt"
manifest.write_text("".join(f"file '{p.name}'\nduration {(b-a)/30:.9f}\n" for p,a,b in zip(parts,cuts,cuts[1:])))
result=work/"obama_bailout.mp4"
run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",manifest,"-i",original,"-map","0:v","-map","1:a","-c","copy","-movflags","+faststart",result])
assert frames(result)==count
run(["ffmpeg","-v","error","-xerror","-i",result,"-f","null","NUL"])
print("Verified full decode",flush=True)
