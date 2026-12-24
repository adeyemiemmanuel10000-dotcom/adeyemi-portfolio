import bpy, math, sys, os
from mathutils import Vector
from math import sin, cos, pi
args=sys.argv[sys.argv.index('--')+1:]
kind=args[0]; mode=args[1] if len(args)>1 else 'preview'
out=os.path.join(args[2] if len(args)>2 else 'gadget-renders',kind)
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.device='CPU';scene.cycles.samples=48 if mode=='preview' else 32
scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.04
scene.render.resolution_x=360 if mode=='preview' else 280
scene.render.resolution_y=360 if mode=='preview' else 280
scene.render.resolution_percentage=100;scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
scene.render.fps=12;scene.render.threads_mode='FIXED';scene.render.threads=3
scene.world.color=(.28,.28,.28)
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
def mat(name,c,metal=0,rough=.35,emission=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 if emission:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emission
 return m
silver=mat('satin aluminum',(.59,.65,.73),.82,.25)
silver_edge=mat('polished metal',(.73,.80,.88),.92,.17)
black=mat('black glass bezel',(.009,.013,.022),.25,.17)
keys=mat('matte black keycaps',(.025,.027,.039),.04,.43)
keylegend=mat('key legends',(.67,.73,.77),0,.45)
track=mat('fine matte aluminum',(.49,.54,.60),.62,.36)
white=mat('white polymer',(.86,.87,.91),.02,.28)
dark=mat('soft touch charcoal',(.033,.035,.05),.04,.33)
darkgray=mat('rubber black',(.045,.047,.065),0,.48)
blue=mat('sky blue titanium',(.40,.58,.77),.84,.22)
backglass=mat('sky blue rear glass',(.56,.71,.86),.25,.27)
lens=mat('lens glass',(.018,.04,.074),.55,.09)
lens2=mat('lens reflection',(.05,.12,.19),.38,.13)
flash=mat('flash',(.96,.91,.72),.16,.22)
violet=mat('violet',(.41,.21,.8),.12,.29)
cyan=mat('cyan',(.06,.68,.78),.1,.29)
pink=mat('pink',(.93,.22,.46),.08,.29)
green=mat('green',(.13,.74,.38),.08,.29)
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
  mod=o.modifiers.new('machined rounded edges','BEVEL');mod.width=amount;mod.segments=seg;mod.limit_method='ANGLE';mod.affect='EDGES'
  mod=o.modifiers.new('weighted normals','WEIGHTED_NORMAL');mod.keep_sharp=True
 return o
def box(name,dim,loc,m,p=None,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,0));o=bpy.context.object;o.name=name;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.location=loc;setmat(o,m);bevel(o,r,3);return parent(o,p)
def prism(name,w,h,d,r,loc,m,p=None,b=.006,seg=10):
 pts=[]
 for cx,cy,a0 in [(w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)]:
  for i in range(seg+1):
   a=math.radians(a0+90*i/seg);pts.append((cx+r*cos(a),cy+r*sin(a)))
 # The ring traverses CCW: top-right from right to top, then top-left etc.
 return polyprism(name,pts,d,loc,m,p,b)
def polyprism(name,pts,d,loc,m,p=None,b=.04):
 n=len(pts);verts=[(x,y,-d/2) for x,y in pts]+[(x,y,d/2) for x,y in pts]
 faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(name,me);scene.collection.objects.link(o);o.location=loc;setmat(o,m);bevel(o,b,4);return parent(o,p)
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
 area('rim light',(1*scale,5*scale,5*scale),650*scale**2,3.0*scale,(.94,.97,1),target)
 area('front reflector',(0,-6*scale,1.4*scale),95*scale**2,3.5*scale,(1,1,1),target)
def kf(o,prop,frame):o.keyframe_insert(data_path=prop,frame=frame)
def rot_x(o,frame,a):o.rotation_euler.x=math.radians(a);kf(o,'rotation_euler',frame)
def rot_z(o,frame,a):o.rotation_euler.z=math.radians(a);kf(o,'rotation_euler',frame)
frames=48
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
   box('etched key label',(.037,.013,.001),(x,y+.015,.146),keylegend,root,.001)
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
 prism('active Liquid Retina display',2.90,1.79,.004,.035,(0,-1.04,-.021),wall,hinge,.001)
 # A subtle realistic editor panel beneath the glossy glass.
 box('floating app window',(2.30,1.28,.002),(0,-1.07,-.024),screen_bg,hinge,.001)
 box('window top bar',(2.30,.105,.003),(0,-1.66,-.027),screen_card,hinge,.001)
 for x,m in [(-1.07,pink),(-1.01,flash),(-.95,green)]:
  cyl('window action',.018,.001,(x,-1.66,-.030),m,hinge,.001)
 box('sidebar',(.44,1.04,.003),(-.88,-1.04,-.027),screen_ink,hinge,.001)
 for j in range(7):
  box('sidebar detail',(.30-(j%2)*.08,.023,.002),(-.88,-1.46+j*.13,-.030),screen_muted,hinge,.001)
 box('design board',(1.48,1.02,.003),(.19,-1.03,-.027),screen_card,hinge,.002)
 box('design artboard',(.68,.77,.003),(-.12,-1.03,-.031),screen_blue,hinge,.001)
 box('design artboard panel',(.54,.77,.003),(.56,-1.03,-.031),wall,hinge,.001)
 for j in range(4):
  box('content line',(.48-.08*(j%2),.045,.002),(-.14,-1.29+j*.16,-.034),screen_card,hinge,.001)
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
 prism('edge-to-edge screen',.720,1.557,.003,.101,(0,0,.038),phonewall,root,.001)
 prism('dynamic island',.247,.067,.002,.033,(0,.659,.041),black,root,.001)
 cyl('front camera',.014,.002,(.078,.659,.042),lens2,root,.001)
 # Fine home screen detail: a premium app dashboard.
 prism('app card',.61,1.02,.002,.045,(0,-.126,.041),screen_card,root,.001)
 box('app title',(.37,.036,.002),(-.065,.283,.044),screen_ink,root,.001)
 prism('app hero',.51,.29,.003,.037,(0,.089,.045),screen_blue,root,.001)
 ellipsecurve('line chart',[(-.21,-.01,.048),(-.13,.05,.048),(-.07,.02,.048),(.02,.12,.048),(.12,.06,.048),(.21,.17,.048)],.010,screen_card,root)
 for j in range(3):
  prism('app row',.51,.075,.002,.018,(0,-.147-j*.12,.044),screen_muted,root,.001)
 prism('app button',.51,.09,.003,.035,(0,-.538,.044),screen_blue,root,.001)
 prism('gesture bar',.25,.018,.002,.009,(0,-.747,.041),white,root,.001)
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
 camera((2.4,-3.9,5),(0,-.05,.08),3.10);lights((0,0,.05),.9)
 for frame,z in [(1,-20),(13,2),(25,16),(37,-2),(49,-20)]:rot_z(root,frame,z)
 for frame,x in [(1,-5),(13,10),(25,-4),(37,4),(49,-5)]:rot_x(root,frame,x)
else:raise ValueError(kind)
# Use clean white sticker edge as a narrow optical separation, added by webpage CSS, not painted into materials.
if mode=='preview':
 scene.frame_set(1);scene.render.filepath=out+'/preview.png';bpy.ops.render.render(write_still=True)
elif mode=='closed':
 scene.frame_set(27);scene.render.filepath=out+'/closed.png';bpy.ops.render.render(write_still=True)
else:
 scene.frame_start=1;scene.frame_end=frames;scene.render.filepath=out+'/frame-';bpy.ops.render.render(animation=True)
