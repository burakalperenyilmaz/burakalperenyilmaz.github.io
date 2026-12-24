# Turns rendered PNG stills into the WebP files the site loads.
# usage: pack.py RENDER_DIR   (holds day/)
import glob,os,sys
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../assets/'); B=os.path.join(sys.argv[1],'')
def bloom(im,k=.55):
    q=im.resize((im.width//4,im.height//4),Image.BILINEAR); hi=q.point(lambda v:max(0,v-150)*255//105)
    g=ImageChops.add(hi.filter(ImageFilter.GaussianBlur(4)),hi.filter(ImageFilter.GaussianBlur(16)),scale=1.5); return ImageChops.screen(im,ImageEnhance.Brightness(g).enhance(k).resize(im.size,Image.BICUBIC))
def save(s,d,q,k):
    os.makedirs(os.path.dirname(d),exist_ok=True); bloom(Image.open(s).convert('RGB'),k).save(d,quality=q,method=5)
for f in glob.glob(B+'day/*.png'): save(f,f"{R}day/{os.path.basename(f)[:-4]}.webp",80,.28)
