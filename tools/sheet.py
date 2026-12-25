import sys,glob,os
from PIL import Image
fs=sys.argv[2:] or sorted(glob.glob('stills/*.jpg')); n=len(fs); c=min(n,int(os.environ.get('C','3'))); w=int(os.environ.get('W','560')); h=w*16//9; S=Image.new('RGB',(c*w,-(-n//c)*h))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((w,h),Image.LANCZOS),((i%c)*w,i//c*h))
S.save(sys.argv[1],quality=90)
