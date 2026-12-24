# Turns rendered PNG frames into the WebP files the site loads.
# usage: pack.py RENDER_DIR   (holds land/ port/ day/ and mask_land/ mask_port/)
import glob,os,sys
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/'); B=os.path.join(sys.argv[1],'')
def bloom(im,k=.55):
    q=im.resize((im.width//4,im.height//4),Image.BILINEAR); hi=q.point(lambda v:max(0,v-150)*255//105)
    g=ImageChops.add(hi.filter(ImageFilter.GaussianBlur(4)),hi.filter(ImageFilter.GaussianBlur(16)),scale=1.5); return ImageChops.screen(im,ImageEnhance.Brightness(g).enhance(k).resize(im.size,Image.BICUBIC))
def save(s,d,q,k):
    os.makedirs(os.path.dirname(d),exist_ok=True); bloom(Image.open(s).convert('RGB'),k).save(d,quality=q,method=5)
for a in('land','port'):
    for f in glob.glob(B+a+'/f*.png'): save(f,f"{R}film/{a}/{os.path.basename(f)[1:4]}.webp",62,.5)
    w,h=(96,54) if a=='land' else (63,112); at=Image.new('L',(w*12,h*10))
    for i in range(120):
        m=Image.open(f'{B}mask_{a}/f{i:03d}.png').getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.7)); at.paste(m,(i%12*w,i//12*h))
    at.convert('RGB').save(f'{R}film/{a}/mask.webp',quality=60)
for f in glob.glob(B+'day/*.png'): save(f,f"{R}day/{os.path.basename(f)[:-4]}.webp",80,.28)
