import hashlib,json,os,subprocess as sp,time
from pathlib import Path
root=Path(__file__).resolve().parents[3]
out=root/"out/obama_bailout"
work=out/"map_quality_v2"
new=work/"verified.mp4"
old=out/"obama_bailout.mp4"
release=json.loads((root/"projects/obama_bailout/release.json").read_text("utf8"))
dest=root.parent/release["folder"]/"final"/old.name
def audio_hash(path):
    return sp.check_output(["ffmpeg","-v","error","-i",str(path),"-map","0:a","-c","copy","-f","hash","-hash","sha256","-"]).strip()
def frames(path):
    packets=json.loads(sp.check_output(["ffprobe","-v","error","-select_streams","v","-show_entries","packet=pts_time","-of","json",str(path)]))["packets"]
    return sorted(float(p["pts_time"]) for p in packets)
before=frames(old)
after=frames(new)
assert len(before)==len(after) and max(abs(x-y) for x,y in zip(before,after))<.001
assert audio_hash(old)==audio_hash(new)
assert os.path.samefile(dest,old) or hashlib.file_digest(dest.open("rb"),"sha256").digest()==hashlib.file_digest(old.open("rb"),"sha256").digest()
archive=work/"original_delivery.mp4"
if not archive.exists():os.link(old,archive)
for path in [dest,old]:
    temp=path.with_name(path.stem+".verified-"+str(time.time_ns())+".mp4")
    os.link(new,temp)
    os.replace(temp,path)
assert os.path.samefile(dest,new) and os.path.samefile(old,new)
print("Published",dest,"with",len(after),"frames and matching audio")

