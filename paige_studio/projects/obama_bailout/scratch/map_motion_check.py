from pathlib import Path
import subprocess as sp
import numpy as np
root=Path(__file__).resolve().parents[3]
work=root/"out/obama_bailout/map_quality_v2"
def track(path,frame):
    data=sp.check_output(["ffmpeg","-v","error","-ss",str(frame/30),"-i",str(path),"-frames:v","22","-vf","crop=650:160:1030:185,format=gray","-f","rawvideo","-"])
    gray=np.frombuffer(data,np.uint8).reshape(-1,160,650)
    weights=np.clip((gray.astype(float)-160)/80,0,1)
    y=np.average(np.arange(160)[None,:,None]*weights,axis=(1,2))/weights.mean(axis=(1,2))
    print(path.name,"label vertical steps",np.diff(y).round(2),"RMS change in per-frame step",round(float(np.mean(np.diff(y,2)**2)**.5),3),flush=True)
track(work.parent/"obama_bailout.mp4",1075)
if (work/"normal_part001.mp4").exists():track(work/"normal_part001.mp4",1075-913)

