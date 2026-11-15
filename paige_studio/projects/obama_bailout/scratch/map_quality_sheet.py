from pathlib import Path
import subprocess as sp,json,io
from PIL import Image,ImageDraw
import numpy as np
root=Path(__file__).resolve().parents[3]
work=root/"out/obama_bailout/map_quality_v2"
props=json.loads((work.parent/"props.json").read_text("utf8"))
jobs=json.loads((work/"jobs.json").read_text())
sheet=Image.new("RGB",(5*256,8*168),"white")
draw=ImageDraw.Draw(sheet)
def frame(path,idx):
    return Image.open(io.BytesIO(sp.check_output(["ffmpeg","-v","error","-ss",str(idx/30),"-i",str(path),"-frames:v","1","-vf","scale=256:144:flags=lanczos","-c:v","png","-f","image2pipe","-"]))).convert("RGB")
sec=0
n=0
for i,s in enumerate(props["history"]["shots"]):
    start=sec
    sec+=s["dur"]
    if s["template"]!="map":continue
    f=int((start+0.8*s["dur"])*30)
    job=next(j for j in jobs if j["a"]<=f<j["b"])
    old=frame(work.parent/"obama_bailout.mp4",f)
    new=frame(work/"verified.mp4",f)
    difference=np.abs(np.asarray(old,dtype=float)-np.asarray(new)).mean()
    assert difference<15,(i+1,difference)
    x,y=n%5*256,n//5*168
    sheet.paste(new,(x,y))
    draw.text((x+3,y+145),f"Shot {i+1}   {f//1800}:{f//30%60:02}",fill="black")
    n+=1
assert n==39
sheet.save(work/"map_review.jpg",quality=92)
print(f"Checked matching frames across {n} map shots")


