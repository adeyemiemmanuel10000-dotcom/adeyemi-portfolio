import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
args=sys.argv[sys.argv.index('--')+1:]
kind=args[0]; mode=args[1] if len(args)>1 else 'preview'
out=os.path.join(args[2] if len(args)>2 else 'gadget-renders',kind)
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.device='CPU';scene.cycles.samples=96 if mode in ('preview','lamp-off') else 48
scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.043
resolution=int(os.getenv('GADGET_RENDER_SIZE','1200' if kind=='lamp' else ('1000' if mode=='preview' else '768')))
scene.render.resolution_x=resolution
scene.render.resolution_y=resolution
scene.render.resolution_percentage=100;scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.fps=16;scene.render.threads_mode='FIXED';scene.render.threads=3
scene.world.color=(.28,.28,.28)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.cycles.max_bounces=6;scene.cycles.diffuse_bounces=3;scene.cycles.glossy_bounces=3;scene.cycles.transparent_max_bounces=4
repo=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
def mat(name,c,metal=0,rough=.35,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emission:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emission
 return m
silver=mat('satin aluminum',(.70,.73,.77),.92,.24)
silver_edge=mat('polished metal',(.83,.88,.92),.94,.13)
black=mat('black glass bezel',(.007,.010,.016),.24,.11)
keys=mat('matte black keycaps',(.025,.027,.039),.04,.43)
keylegend=mat('key legends',(.67,.73,.77),0,.45)
track=mat('fine matte aluminum',(.49,.54,.60),.62,.36)
white=mat('white polymer',(.86,.87,.91),.02,.28)
dark=mat('soft touch charcoal',(.033,.035,.05),.04,.33)
darkgray=mat('rubber black',(.045,.047,.065),0,.48)
blue=mat('sky blue titanium',(.47,.62,.79),.91,.16)
backglass=mat('sky blue rear glass',(.54,.69,.84),.32,.22)
lens=mat('lens glass',(.018,.04,.074),.55,.09)
lens2=mat('lens reflection',(.05,.12,.19),.38,.13)
flash=mat('flash',(.96,.91,.72),.16,.22)
violet=mat('violet',(.41,.21,.8),.12,.29)
cyan=mat('cyan',(.06,.68,.78),.1,.29)
pink=mat('pink',(.93,.22,.46),.08,.29)
green=mat('green',(.13,.74,.38),.08,.29)
def fine_finish(material,rough_lo,rough_hi,scale=210,coat=.18,anisotropic=0):
 nodes=material.node_tree.nodes;links=material.node_tree.links;p=nodes.get('Principled BSDF')
 noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=2
 tex=nodes.new('ShaderNodeTexCoord');links.new(tex.outputs['Generated'],noise.inputs['Vector'])
 ramp=nodes.new('ShaderNodeMapRange');ramp.inputs['To Min'].default_value=rough_lo;ramp.inputs['To Max'].default_value=rough_hi
 links.new(noise.outputs['Fac'],ramp.inputs['Value']);links.new(ramp.outputs['Result'],p.inputs['Roughness'])
 if 'Coat Weight' in p.inputs:p.inputs['Coat Weight'].default_value=coat
 if 'Coat Roughness' in p.inputs:p.inputs['Coat Roughness'].default_value=.21
 if 'Anisotropic IOR Level' in p.inputs:p.inputs['Anisotropic IOR Level'].default_value=anisotropic
fine_finish(silver,.20,.29,320,.1,.38)
fine_finish(silver_edge,.105,.17,300,.12,.25)
fine_finish(blue,.12,.22,300,.21,.21)
fine_finish(backglass,.18,.27,210,.32)
fine_finish(white,.26,.34,230,.16)
fine_finish(darkgray,.43,.55,350,.03)
for m in [violet,cyan,pink,green]:
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Coat Weight'].default_value=.35;p.inputs['Coat Roughness'].default_value=.13
black.node_tree.nodes.get('Principled BSDF').inputs['Coat Weight'].default_value=.44

def screenmat(name,c1,c2):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear()
 out=n.new('ShaderNodeOutputMaterial');p=n.new('ShaderNodeBsdfPrincipled')
 tex=n.new('ShaderNodeTexCoord');wave=n.new('ShaderNodeTexWave');wave.wave_type='BANDS';wave.bands_direction='DIAGONAL'
 wave.inputs['Scale'].default_value=1.5;wave.inputs['Distortion'].default_value=4.8;wave.inputs['Detail Scale'].default_value=.8
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.0;ramp.color_ramp.elements[0].color=(*c1,1);ramp.color_ramp.elements[1].position=1;ramp.color_ramp.elements[1].color=(*c2,1)
 l.new(tex.outputs['Generated'],wave.inputs['Vector']);l.new(wave.outputs['Color'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color']);l.new(ramp.outputs['Color'],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.65;p.inputs['Roughness'].default_value=.18;p.inputs['Metallic'].default_value=.1;l.new(p.outputs['BSDF'],out.inputs['Surface']);return m
wall=screenmat('laptop wallpaper',(.025,.055,.22),(.26,.65,1))
phonewall=screenmat('iphone wallpaper',(.025,.055,.20),(.44,.77,.94))
screen_bg=mat('editor panel',(.027,.04,.075),0,.25,.25)
screen_card=mat('editor card',(.78,.85,.96),0,.25,.23)
screen_ink=mat('editor ink',(.10,.17,.31),0,.3,.2)
screen_blue=mat('editor blue',(.09,.32,.88),0,.24,.3)
screen_muted=mat('editor line',(.31,.43,.64),0,.32,.25)
def setmat(o,m):o.data.materials.append(m);return o
def parent(o,p):
 if p:o.parent=p
 return o
def empty(name,loc=(0,0,0),p=None):
 o=bpy.data.objects.new(name,None);scene.collection.objects.link(o);o.location=loc;return parent(o,p)
def bevel(o,amount,seg=4):
 if amount>0:
  mod=o.modifiers.new('machined rounded edges','BEVEL');mod.width=amount;mod.segments=max(seg,6);mod.limit_method='ANGLE';mod.affect='EDGES';mod.harden_normals=True
  mod=o.modifiers.new('weighted normals','WEIGHTED_NORMAL');mod.keep_sharp=True
 return o
def box(name,dim,loc,m,p=None,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0));o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.location=loc;setmat(o,m);bevel(o,r,3);return parent(o,p)
def prism(name,w,h,d,r,loc,m,p=None,b=.006,seg=16):
 pts=[]
 for cx,cy,a0 in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(seg+1):
   a=math.radians(a0+90*i/seg);pts.append((cx+r*cos(a),cy+r*sin(a)))
 # The ring traverses CCW: top-right from right to top, then top-left etc.
 return polyprism(name,pts,d,loc,m,p,b)
def photo_screen(name,w,h,r,loc,path,p,flip=False,crop=None):
 # An actual source design is UV-mapped onto a rounded emissive glass display.
 im=bpy.data.images.load(os.path.join(repo,'assets',path),check_existing=True)
 m=bpy.data.materials.new(name+' material');m.use_nodes=True
 nodes=m.node_tree.nodes;links=m.node_tree.links
 shader=nodes.get('Principled BSDF');shader.inputs['Roughness'].default_value=.21
 shader.inputs['Metallic'].default_value=.04;shader.inputs['Emission Strength'].default_value=.65
 shader.inputs['Coat Weight'].default_value=.16;shader.inputs['Coat Roughness'].default_value=.11
 tex=nodes.new('ShaderNodeTexImage');tex.image=im;tex.interpolation='Linear';tex.extension='EXTEND'
 # Keep the real design crisp: emitted screen light mixed with a subtle glass reflection.
 emit=nodes.new('ShaderNodeEmission');emit.inputs['Strength'].default_value=.9;links.new(tex.outputs['Color'],emit.inputs['Color'])
 shader.inputs['Base Color'].default_value=(.008,.012,.02,1);shader.inputs['Metallic'].default_value=.8;shader.inputs['Roughness'].default_value=.15;shader.inputs['Emission Strength'].default_value=0
 mix=nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.075
 links.new(emit.outputs[0],mix.inputs[1]);links.new(shader.outputs[0],mix.inputs[2])
 links.new(mix.outputs[0],nodes.get('Material Output').inputs['Surface'])
 pts=[]
 for cx,cy,a0 in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(13):
   a=math.radians(a0+90*i/12);pts.append((cx+r*cos(a),cy+r*sin(a)))
 coords=[(x,y,0) for x,y in pts];face=tuple(range(len(pts)-1,-1,-1)) if flip else tuple(range(len(pts)))
 me=bpy.data.meshes.new(name);me.from_pydata(coords,[],[face]);me.update()
 uv=me.uv_layers.new(name='Screen UV')
 iw,ih=im.size[:];x0,y0,x1,y1=crop or (0,0,iw,ih)
 source_ratio=(x1-x0)/(y1-y0);target_ratio=w/h
 xscale=min(1,target_ratio/source_ratio);yscale=min(1,source_ratio/target_ratio)
 for loop in me.loops:
  x,y,_=me.vertices[loop.vertex_index].co
  u=.5+(x/w)*xscale;v=.5+(-y/h if flip else y/h)*yscale
  uv.data[loop.index].uv=((x0+u*(x1-x0))/iw,(ih-y1+v*(y1-y0))/ih)
 o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;setmat(o,m);return parent(o,p)
def label(name,value,loc,size,m,p):
 data=bpy.data.curves.new(name,'FONT');data.body=value;data.align_x='CENTER';data.align_y='CENTER';data.size=size
 obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj);obj.location=loc;setmat(obj,m);return parent(obj,p)
def polyprism(name,pts,d,loc,m,p=None,b=.04):
 n=len(pts);verts=[(x,y,-d/2) for x,y in pts]+[(x,y,d/2) for x,y in pts]
 faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;setmat(o,m);bevel(o,b,7)
 for face in o.data.polygons:face.use_smooth=True
 return parent(o,p)
def cyl(name,r,d,loc,m,p=None,be=.012):
 bpy.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=d,location=(0,0,0));o=bpy.context.object;o.name=name;o.location=loc;setmat(o,m);bevel(o,be,3)
 for poly in o.data.polygons:poly.use_smooth=True
 return parent(o,p)
def ellipsoid(name,scale,loc,m,p=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=(0,0,0));o=bpy.context.object;o.name=name;o.scale=scale;o.location=loc;setmat(o,m)
 for poly in o.data.polygons:poly.use_smooth=True
 return parent(o,p)
def ellipsecurve(name,pts,r,m,p=None):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=3;sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
 for elem,pt in zip(sp.points,pts):elem.co=(*pt,1)
 o=bpy.data.objects.new(name,cu);scene.collection.objects.link(o);setmat(o,m);return parent(o,p)
def logo(loc,p,scale=.13,material=silver_edge):
 # Small generic bitten-apple emblem modeled on the metal shell.
 x,y,z=loc
 body=[(-.8,.15),(-.75,.48),(-.5,.70),(-.15,.66),(0,.57),(.29,.69),(.52,.56),(.38,.31),(.49,.07),(.72,-.03),(.58,-.38),(.34,-.67),(.08,-.58),(-.13,-.58),(-.37,-.69),(-.62,-.43),(-.81,-.08)]
 polyprism('polished lid emblem',[(a*scale,b*scale) for a,b in body],.003,(x,y,z),material,p,.001)
 leaf=[(0,.64),(.08,.99),(.38,1.08),(.30,.81),(.10,.67)]
 polyprism('emblem leaf',[(a*scale,b*scale) for a,b in leaf],.003,(x,y,z),material,p,.001)
def area(name,loc,power,size,color,target):
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.data.color=color;l.rotation_euler=(Vector(target)-l.location).to_track_quat('-Z','Y').to_euler()
def camera(loc,target,scale):
 bpy.ops.object.camera_add(location=loc);o=bpy.context.object;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();o.data.type='ORTHO';o.data.ortho_scale=scale;scene.camera=o
def lights(target,scale=1):
 area('large softbox',(4*scale,-4*scale,6*scale),500*scale**2,4.0*scale,(1,.96,.91),target)
 area('cool fill',(-5*scale,-1*scale,3*scale),270*scale**2,3.8*scale,(.67,.82,1),target)
 area('rim light',(1*scale,5*scale,5*scale),780*scale**2,3.5*scale,(.88,.94,1),target)
 area('long highlight',(3.7*scale,1.2*scale,2.7*scale),210*scale**2,2*scale,(1,.96,.93),target)
 area('front reflector',(0,-6*scale,1.4*scale),95*scale**2,3.5*scale,(1,1,1),target)
def kf(o,prop,frame):o.keyframe_insert(data_path=prop,frame=1+round((frame-1)*4/3))
def rot_x(o,frame,a):o.rotation_euler.x=math.radians(a);kf(o,'rotation_euler',frame)
def rot_z(o,frame,a):o.rotation_euler.z=math.radians(a);kf(o,'rotation_euler',frame)
frames=64
if kind=='mac':
 root=empty('MacBook Air assembly')
 # Full unibody lid and base, with polished chamfer, movable hinge, real keys and trackpad.
 prism('machined aluminum chassis',3.13,2.13,.098,.10,(0,0,.05),silver,root,.018)
 prism('top-case aluminum',3.10,2.10,.022,.09,(0,0,.106),silver_edge,root,.009)
 prism('keyboard well',2.7,.89,.006,.035,(0,.27,.12),dark,root,.003)
 for row, y in enumerate([.61,.425,.24,.055]):
  for col in range(13):
   x=-1.24+col*.207
   box('individual key',( .186,.158,.019),(x,y,.136),keys,root,.018)
   # Tiny translucent legend detail, visible as real fine key markings.
   label('etched key legend',('1234567890-=⌫','QWERTYUIOP[]\\','ASDFGHJKL;"↵ ','ZXCVBNM,./⇧⇧⇧')[row][col],(x,y+.015,.147),.048,keylegend,root)
 for col in range(13):
  x=-1.24+col*.207
  box('function key',(.186,.073,.018),(x,.766,.136),keys,root,.009)
 box('spacebar',(.98,.145,.019),(0,-.139,.137),keys,root,.019)
 for x in [-1.22,-1.02,-.82,-.62,.62,.82,1.02,1.22]:
  box('modifier key',(.173,.145,.018),(x,-.139,.137),keys,root,.015)
 prism('trackpad',1.33,.68,.006,.045,(0,-.60,.123),track,root,.003)
 # Hinge at rear. Lid local Y extends toward the palm rest when shut.
 hinge=empty('physical screen hinge',(0,1.02,.173),root)
 prism('display aluminum top',3.12,2.08,.055,.085,(0,-1.04,.02),silver,hinge,.013)
 prism('display black glass',3.02,1.98,.010,.065,(0,-1.04,-.015),black,hinge,.003)
 photo_screen('PurplePay dashboard on MacBook display',2.90,1.79,.035,(0,-1.04,-.023),'pp-overview.webp',hinge,True)
 box('display notch',(.26,.079,.004),(0,-1.94,-.026),black,hinge,.008)
 logo((0,-1.04,.050),hinge,.145,mat('reflective lid emblem',(.79,.84,.9),.94,.11))
 camera((4.1,-6.2,4.05),(0,0,.90),5.05)
 lights((0,0,.7),1)
 for frame,angle in [(1,-108),(12,-108),(24,0),(32,0),(43,-108),(49,-108)]:rot_x(hinge,frame,angle)
 for frame,angle in [(1,-3),(13,3),(29,-4),(49,-3)]:rot_z(root,frame,angle)
elif kind=='phone':
 turn=empty('phone rotation')
 root=empty('iPhone Air local');root.parent=turn;root.rotation_euler.x=pi/2
 # 5.6-mm profile: 75-mm wide phone represented at width 0.78.
 prism('titanium frame',.78,1.63,.059,.115,(0,0,0),blue,root,.009)
 prism('front glass',.752,1.604,.009,.108,(0,0,.032),black,root,.004)
 photo_screen('Microtube Home interface on iPhone Air',.720,1.557,.101,(0,0,.038),'micro-frame-one.webp',root,crop=(126,178,629,1266))
 prism('rear ceramic glass',.75,1.60,.010,.108,(0,0,-.031),backglass,root,.003)
 prism('full-width machined camera plateau',.73,.34,.047,.105,(0,.60,-.046),blue,root,.009)
 cyl('camera titanium ring',.109,.032,(.216,.613,-.080),silver_edge,root,.006)
 cyl('camera black ring',.092,.014,(.216,.613,-.100),black,root,.003)
 cyl('camera outer lens',.075,.008,(.216,.613,-.110),lens,root,.002)
 cyl('camera inner optics',.042,.002,(.216,.613,-.115),lens2,root,.001)
 cyl('camera reflection',.011,.002,(.195,.634,-.117),screen_muted,root,.001)
 cyl('rear LED flash',.039,.006,(-.235,.646,-.078),flash,root,.002)
 cyl('rear microphone',.012,.003,(-.235,.552,-.077),dark,root,.001)
 logo((0,-.03,-.038),root,.076,mat('rear emblem',(.78,.86,.92),.75,.21))
 for side,y,len_ in [(-1,.37,.13),(-1,.18,.13),(1,.20,.21),(1,-.28,.13)]:
  box('titanium side control',(.014,len_,.022),(side*.395,y,0),silver_edge,root,.007)
 camera((2.3,-4.7,1.15),(0,0,0),1.98);lights((0,0,0),.7)
 for frame,angle in [(1,-14),(13,18),(26,166),(36,195),(49,346)]:rot_z(turn,frame,angle)
 for frame,a in [(1,-8),(15,5),(30,-5),(49,-8)]:rot_x(turn,frame,a)
elif kind=='pad':
 root=empty('controller assembly')
 # Sculpted gamepad outline; separate body shells, tactile controls and analog sticks.
 # Cubic Bézier sampling for realistic continuous curvature.
 def bz(p0,p1,p2,p3,n=8):
  return [tuple((1-t)**3*p0[k]+3*(1-t)**2*t*p1[k]+3*(1-t)*t*t*p2[k]+t**3*p3[k] for k in range(2)) for t in [i/n for i in range(n)]]
 segs=[((-.72,.52),(-1.02,.57),(-1.15,.38),(-1.22,.04)),((-1.22,.04),(-1.36,-.43),(-1.29,-.77),(-1.05,-.75)),((-1.05,-.75),(-.82,-.74),(-.71,-.36),(-.46,-.27)),((-.46,-.27),(-.25,-.25),(.25,-.25),(.46,-.27)),((.46,-.27),(.71,-.36),(.82,-.74),(1.05,-.75)),((1.05,-.75),(1.29,-.77),(1.36,-.43),(1.22,.04)),((1.22,.04),(1.15,.38),(1.02,.57),(.72,.52)),((.72,.52),(.42,.52),(.4,.62),(0,.62)),((0,.62),(-.4,.62),(-.42,.52),(-.72,.52))]
 pts=[p for seg in segs for p in bz(*seg)]
 polyprism('controller lower shell',pts,.24,(0,0,0),dark,root,.095)
 upper=[(x*.975,y*.96) for x,y in pts]
 polyprism('ceramic-white upper shell',upper,.18,(0,0,.12),white,root,.075)
 center=[(-.48,.55),(-.38,.21),(-.52,-.20),(-.42,-.33),(.42,-.33),(.52,-.20),(.38,.21),(.48,.55)]
 polyprism('charcoal center insert',center,.048,(0,0,.217),dark,root,.022)
 prism('touch surface',.75,.32,.041,.09,(0,.35,.246),darkgray,root,.012)
 # buttons and precise controller details
 for x in [-.405,.405]:
  cyl('joystick seat',.175,.044,(x,-.10,.249),black,root,.008)
  cyl('stick shaft',.075,.105,(x,-.10,.294),dark,root,.01)
  cyl('rubber joystick top',.133,.06,(x,-.10,.354),darkgray,root,.018)
  cyl('rubber concave cap',.103,.008,(x,-.10,.386),keys,root,.005)
 for x,y in [(-.87,.30),(-.77,.40),(-.67,.30),(-.77,.20)]:
  prism('d-pad key',.125,.125,.061,.025,(x,y,.263),dark,root,.012)
 for x,y,m in [(.77,.43,green),(.90,.30,pink),(.77,.17,cyan),(.64,.30,violet)]:
  cyl('face button',.068,.060,(x,y,.263),m,root,.013)
 # Button markings (etched light filled paths).
 z=.297; symbol=white
 ellipsecurve('cross mark',[(.747,.147,z),(.793,.193,z)],.004,symbol,root)
 ellipsecurve('cross mark 2',[(.747,.193,z),(.793,.147,z)],.004,symbol,root)
 ellipsecurve('circle mark',[(.9+.023*cos(i*pi/12),.30+.023*sin(i*pi/12),z) for i in range(25)],.004,symbol,root)
 ellipsecurve('triangle mark',[(.77,.454,z),(.747,.414,z),(.793,.414,z),(.77,.454,z)],.004,symbol,root)
 ellipsecurve('square mark',[(.616,.276,z),(.664,.276,z),(.664,.324,z),(.616,.324,z),(.616,.276,z)],.004,symbol,root)
 for x in [-.78,.78]:
  prism('shoulder trigger',.43,.17,.14,.065,(x,.535,.045),dark,root,.018)
 for x in [-.55,.55]:
  prism('menu control',.077,.040,.026,.018,(x,.49,.249),dark,root,.003)
 line=mat('controller light strip',(.10,.44,1),0,.23,.7)
 ellipsecurve('blue accent',[(-.35,.49,.263),(-.39,.30,.264),(-.36,.18,.263)],.015,line,root)
 ellipsecurve('blue accent',[(.35,.49,.263),(.39,.30,.264),(.36,.18,.263)],.015,line,root)
 # Speaker holes and status button.
 for x in [-.06,-.02,.02,.06]:
  for y in [-.02,.025,.07]:cyl('micro grille',.009,.002,(x,y,.248),black,root,.001)
 cyl('home button',.06,.027,(0,-.13,.26),darkgray,root,.009)
 camera((1.55,-3.8,5.65),(0,-.05,.08),3.10);lights((0,0,.05),.9)
 for frame,z in [(1,-20),(13,2),(25,16),(37,-2),(49,-20)]:rot_z(root,frame,z)
 for frame,x in [(1,-5),(13,10),(25,-4),(37,4),(49,-5)]:rot_x(root,frame,x)
elif kind=='lamp':
 root=empty('premium RGB table lamp')
 chrome=mat('satin brushed brass',(.58,.45,.27),.88,.18)
 rim=mat('warm anodized brass edge',(.82,.66,.42),.94,.13)
 base=mat('dark graphite weighted base',(.028,.033,.043),.52,.23)
 ceramic=mat('warm white inner diffuser',(.94,.91,.85),.04,.28,.3)
 # A weighted metal disc, detailed concentric bevels and slim pole.
 cyl('weighted graphite base',.37,.078,(0,0,.045),base,root,.022)
 cyl('machined brass top disc',.354,.025,(0,0,.091),chrome,root,.012)
 cyl('base collar',.095,.075,(0,0,.13),rim,root,.009)
 cyl('slim brass stem',.048,.86,(0,0,.59),chrome,root,.011)
 cyl('stem adjustment collar',.073,.115,(0,0,.98),rim,root,.016)
 cyl('shade neck',.052,.10,(0,0,1.08),chrome,root,.009)
 # Physical hollow conical frosted glass shade. The colored light is part of the 3D material.
 shade=bpy.data.materials.new('rainbow opal glass shade');shade.use_nodes=True
 n=shade.node_tree.nodes;l=shade.node_tree.links;sh=n.get('Principled BSDF')
 tex=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');l.new(tex.outputs['Generated'],sep.inputs['Vector'])
 colors=n.new('ShaderNodeValToRGB');cr=colors.color_ramp
 cr.elements[0].position=0;cr.elements[0].color=(.42,.09,.9,1)
 cr.elements[1].position=1;cr.elements[1].color=(1,.34,.08,1)
 for pos,color in [(.20,(.10,.35,1,1)),(.40,(.04,.83,.76,1)),(.60,(.45,.95,.16,1)),(.80,(1,.83,.12,1))]:
  el=cr.elements.new(pos);el.color=color
 l.new(sep.outputs['X'],colors.inputs['Fac']);l.new(colors.outputs['Color'],sh.inputs['Base Color']);l.new(colors.outputs['Color'],sh.inputs['Emission Color'])
 sh.inputs['Emission Strength'].default_value=.76;sh.inputs['Roughness'].default_value=.31
 if mode=='lamp-off':
  for input_name in ('Base Color','Emission Color'):
   inp=sh.inputs[input_name]
   for link in list(inp.links):l.remove(link)
  sh.inputs['Base Color'].default_value=(.82,.81,.76,1)
  sh.inputs['Emission Color'].default_value=(0,0,0,1)
  sh.inputs['Emission Strength'].default_value=0
 sh.inputs['Coat Weight'].default_value=.21;sh.inputs['Coat Roughness'].default_value=.19
 # Shade profile includes a subtly curved outside and open lip, not a solid cartoon shape.
 rings=[(.416,1.08),(.430,1.105),(.367,1.28),(.294,1.43),(.235,1.56),(.218,1.58),(.201,1.565),(.219,1.54),(.278,1.425),(.348,1.28),(.407,1.11),(.398,1.085)]
 N=96;verts=[(r*cos(2*pi*i/N),r*sin(2*pi*i/N),z) for r,z in rings for i in range(N)]
 faces=[]
 for j in range(len(rings)-1):
  for i in range(N):faces.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
 me=bpy.data.meshes.new('hollow frosted shade mesh');me.from_pydata(verts,[],faces);me.update()
 obj=bpy.data.objects.new('real translucent rainbow shade',me);scene.collection.objects.link(obj);setmat(obj,shade);obj.parent=root
 for poly in me.polygons:poly.use_smooth=True
 # Delicate fixture rims and opal globe under the lamp.
 def torus(name,major,minor,loc,m):
  bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=12,location=(0,0,0),major_radius=major,minor_radius=minor)
  o=bpy.context.object;o.name=name;o.location=loc;setmat(o,m);o.parent=root
  for f in o.data.polygons:f.use_smooth=True
  return o
 torus('brass lower shade rim',.414,.012,(0,0,1.092),rim)
 torus('brass top shade rim',.219,.010,(0,0,1.577),rim)
 ellipsoid('warm frosted LED bulb',(.12,.12,.17),(0,0,1.18),ceramic,root)
 cyl('small tactile power switch',.048,.013,(.22,-.13,.11),rim,root,.005)
 camera((2.55,-4.1,2.50),(0,0,.78),1.96);lights((0,0,.75),.7)
 # Colored practical spill on its own brass surfaces, while the website adds a soft halo.
 bpy.ops.object.light_add(type='POINT',location=(0,0,1.14));point=bpy.context.object;point.data.energy=0 if mode=='lamp-off' else 3;point.data.color=(.5,.7,1);point.data.shadow_soft_size=.14
else:raise ValueError(kind)
# Use clean white sticker edge as a narrow optical separation, added by webpage CSS, not painted into materials.
if mode in ('preview','lamp-off'):
 scene.frame_set(1);scene.render.filepath=out+('/off.png' if mode=='lamp-off' else '/preview.png');bpy.ops.render.render(write_still=True)
elif mode=='closed':
 scene.frame_set(36);scene.render.filepath=out+'/closed.png';bpy.ops.render.render(write_still=True)
else:
 scene.frame_start=1;scene.frame_end=frames;scene.render.filepath=out+'/frame-';bpy.ops.render.render(animation=True)
