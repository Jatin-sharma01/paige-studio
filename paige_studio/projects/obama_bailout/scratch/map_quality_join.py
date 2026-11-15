import json,subprocess as sp,sys,time
from pathlib import Path
root=Path(__file__).resolve().parents[3]
work=root/"out/obama_bailout/map_quality_v2"
jobs=json.loads((work/"jobs.json").read_text())
parts=sorted(work.glob("part[0-9][0-9][0-9].mp4"))
if "--sample" in sys.argv:parts=parts[:3]
def run(args):sp.run(["ffmpeg","-loglevel","error","-xerror","-y",*map(str,args)],check=True)
lines=[]
for part in parts:
    new=part.with_name(part.name.replace("part","map"))
    use=new if any(Path(j["path"]).name==new.name for j in jobs) else part
    target=work/("normal_"+part.name)
    if use==new:
        deadline=time.monotonic()+1800
        while not new.exists():
            if time.monotonic()>deadline:raise TimeoutError(str(new))
            time.sleep(5)
        run(["-i",str(new)+".4k.mp4","-vf","scale=1920:1080:flags=lanczos,unsharp=5:5:0.2:5:5:0","-c:v","libx264","-crf","14","-preset","fast","-pix_fmt","yuv420p","-video_track_timescale","90000",target])
    else:
        run(["-i",use,"-map","0:v","-c","copy","-video_track_timescale","90000",target])
    n=int(sp.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","stream=nb_frames","-of","csv=p=0",str(part)]))
    lines.append(f"file '{target.name}'\nduration {n/30:.9f}\n")
manifest=work/"normalized.txt"
manifest.write_text("".join(lines))
sample="--sample" in sys.argv
movie=work/("join_sample.mp4" if sample else "verified.mp4")
run(["-f","concat","-safe","0","-i",manifest,"-i",work.parent/"obama_bailout.mp4","-map","0:v","-map","1:a","-c","copy",*(["-shortest"] if sample else []),"-movflags","+faststart",movie])
run(["-i",movie,"-f","null","NUL"])


