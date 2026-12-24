"""Pack high-resolution physically rendered 3D masters into optimized alpha WebP assets."""
from pathlib import Path
from PIL import Image
import subprocess,sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('gadget-renders')
repo=Path(__file__).resolve().parents[1]
limits={'mac':560,'phone':560,'pad':520,'lamp':660}
def crop_filter(files,name):
 size=Image.open(files[0]).size
 bounds=[Image.open(f).getchannel('A').point(lambda a:255 if a>9 else 0).getbbox() for f in files]
 margin=max(8,int(max(size)*.018))
 x=max(0,min(r[0] for r in bounds)-margin);y=max(0,min(r[1] for r in bounds)-margin)
 right=min(size[0],max(r[2] for r in bounds)+margin);bottom=min(size[1],max(r[3] for r in bounds)+margin)
 x=x//2*2;y=y//2*2;right=min(size[0],(right+1)//2*2);bottom=min(size[1],(bottom+1)//2*2)
 w=right-x;h=bottom-y;factor=min(1,limits[name]/max(w,h))
 ow=max(2,round(w*factor/2)*2);oh=max(2,round(h*factor/2)*2)
 return f'crop={w}:{h}:{x}:{y},scale={ow}:{oh}:flags=lanczos',ow,oh
def still(source,destination,vf,ow,oh):
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(source),'-vf',vf,'-frames:v','1','-c:v','libwebp','-q:v','88','-pix_fmt','yuva420p',str(destination)],check=True)
 im=Image.open(destination);assert im.mode=='RGBA' and im.size==(ow,oh)
for name in (sys.argv[2:] or ['mac','phone','pad','lamp']):
 static=name=='lamp'
 frames=[root/name/'preview.png',root/name/'off.png'] if static else sorted((root/name).glob('frame-*.png'))
 assert len(frames)==(2 if static else 64),(name,len(frames))
 vf,ow,oh=crop_filter(frames,name)
 print(name,vf,flush=True)
 a=repo/'assets'/f'gadget-{name}-ultra.webp'
 if static:
  off=repo/'assets'/f'gadget-{name}-ultra-off.webp'
  still(frames[0],a,vf,ow,oh);still(frames[1],off,vf,ow,oh)
  print(name,(ow,oh),'bytes',a.stat().st_size,off.stat().st_size,flush=True)
 else:
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','16','-start_number','1','-i',str(root/name/'frame-%04d.png'),'-vf',vf,'-an','-c:v','libwebp_anim','-lossless','0','-q:v','77','-compression_level','5','-loop','0','-pix_fmt','yuva420p',str(a)],check=True)
  anim=Image.open(a);assert anim.n_frames==64 and anim.mode=='RGBA' and anim.size==(ow,oh)
  s=repo/'assets'/f'gadget-{name}-ultra-still.webp'
  still(frames[0],s,vf,ow,oh)
  print(name,(ow,oh),'bytes',a.stat().st_size,s.stat().st_size,flush=True)
