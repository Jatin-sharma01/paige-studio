from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps
W,H=1920,1080
P='projects/why_us_rich_latin_america_poor/assets/'
bg=Image.open(P+'textures/paper.jpg').convert('RGB'); bg=ImageOps.fit(bg,(W,H))
bg=Image.blend(bg,Image.new('RGB',(W,H),(214,176,112)),0.45)
# vignette
v=Image.new('L',(W,H),0); ImageDraw.Draw(v).ellipse((-300,-250,W+300,H+250),fill=255); v=v.filter(ImageFilter.GaussianBlur(220))
bg=Image.composite(bg,Image.new('RGB',(W,H),(120,80,35)),v)
canvas=bg.convert('RGBA')
def shadow(im,off=(18,22),blur=22,op=150):
    a=im.split()[3].filter(ImageFilter.GaussianBlur(blur)).point(lambda x:x*op//255)
    s=Image.new('RGBA',im.size,(30,15,0,0)); s.putalpha(a); return s
def paste(im,xy,rot=0):
    if rot: im=im.rotate(rot,expand=True,resample=Image.BICUBIC)
    canvas.alpha_composite(shadow(im),(xy[0]+18,xy[1]+22)); canvas.alpha_composite(im,xy)
def fith(im,h): return im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
def card(path,w,crop=0):
    im=Image.open(P+'images/'+path).convert('RGB')
    if crop: im=im.crop((crop,crop,im.width-crop,im.height-crop))
    im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    fr=Image.new('RGBA',(im.width+34,im.height+34),(246,240,224,255)); fr.paste(im,(17,17)); return fr
mex=card('mexico_city_plaza_mayor_villalpando_1695.jpg',860,crop=25)
bos=card('boston_bonner_map_1722.jpg',540)
coin=fith(Image.open('out/thumb_v1/spanish_real_de_a_ocho_silver.png').convert('RGBA'),400)
paste(mex,(40,370),rot=3)
paste(bos,(1330,500),rot=-5)
paste(coin,(820,590),rot=-8)
d=ImageDraw.Draw(canvas)
big=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',215); it=ImageFont.truetype('C:/Windows/Fonts/georgiaz.ttf',112)
def txt(xy,t,f,fill,stroke=0,sf=(255,246,225)):
    d.text(xy,t,font=f,fill=fill,stroke_width=stroke,stroke_fill=sf)
txt((W//2-0,20),'LATIN AMERICA',big,(18,12,8),anchor_off:=0) if False else None
d.text((W//2,125),'LATIN AMERICA',font=big,fill=(20,12,6),anchor='mm')
d.text((W//2-30,300),'Was ',font=it,fill=(20,12,6),anchor='rm') if False else None
sub1=ImageFont.truetype('C:/Windows/Fonts/georgiaz.ttf',120)
d.text((W//2+60,285),'Was',font=sub1,fill=(20,12,6),anchor='rm')
red=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',150)
d.text((W//2+90,285),'RICHER',font=red,fill=(176,18,18),anchor='lm',stroke_width=3,stroke_fill=(255,240,215))
lab=ImageFont.truetype('C:/Windows/Fonts/georgiabi.ttf' if False else 'C:/Windows/Fonts/georgiaz.ttf',60)
def strip(xy,s):
    w=d.textlength(s,font=lab)
    d.rounded_rectangle((xy[0]-w/2-26,xy[1]-44,xy[0]+w/2+26,xy[1]+44),14,fill=(246,240,224),outline=(20,12,6),width=4)
    d.text(xy,s,font=lab,fill=(20,12,6),anchor='mm')
strip((420,935),'Mexico City, 1695')
strip((1560,420),'Boston, 1722')
d.text((1730,925),'?',font=ImageFont.truetype('C:/Windows/Fonts/georgiab.ttf',260),fill=(176,18,18),anchor='mm',stroke_width=5,stroke_fill=(255,240,215))
canvas.convert('RGB').save('out/thumb_v1/thumb_full.png')
canvas.convert('RGB').resize((1280,720),Image.LANCZOS).save('out/thumb_v1/thumbnail_v1_new_a.jpg',quality=93)
