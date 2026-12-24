from pathlib import Path
from PIL import Image
import subprocess,sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('gadget-renders')
repo=Path(__file__).resolve().parents[1]
for name in (sys.argv[2:] or ['mac','phone','pad']):
 frames=sorted((root/name).glob('frame-*.png'))
 assert len(frames)==48,(name,len(frames))
 bounds=[Image.open(f).getchannel('A').point(lambda a:255 if a>10 else 0).getbbox() for f in frames]
 x=max(0,min(r[0] for r in bounds)-6);y=max(0,min(r[1] for r in bounds)-6)
 right=min(280,max(r[2] for r in bounds)+6);bottom=min(280,max(r[3] for r in bounds)+6)
 x=x//2*2;y=y//2*2;right=min(280,(right+1)//2*2);bottom=min(280,(bottom+1)//2*2)
 w=right-x;h=bottom-y;crop=f'crop={w}:{h}:{x}:{y}'
 print(name,crop,flush=True)
 a=repo/'assets'/f'gadget-{name}.webp'
 s=repo/'assets'/f'gadget-{name}-still.webp'
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','12','-start_number','1','-i',str(root/name/'frame-%04d.png'),'-vf',crop,'-an','-c:v','libwebp_anim','-lossless','0','-q:v','83','-compression_level','5','-loop','0','-pix_fmt','yuva420p',str(a)],check=True)
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(frames[0]),'-vf',crop,'-frames:v','1','-c:v','libwebp','-q:v','87','-pix_fmt','yuva420p',str(s)],check=True)
 anim=Image.open(a); still=Image.open(s)
 assert anim.n_frames==48,(name,anim.n_frames)
 assert anim.mode=='RGBA' and still.mode=='RGBA'
 print(name,anim.size,'frames',anim.n_frames,'size bytes',a.stat().st_size,s.stat().st_size,flush=True)
