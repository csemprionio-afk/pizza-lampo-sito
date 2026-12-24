import bpy, math, sys, os
from PIL import Image, ImageDraw, ImageFont
S="/home/claude/pizza-lampo-sito/"
import subprocess, glob
FT="/home/claude/bevande/anton.ttf"
if not os.path.exists(FT):
    from fontTools.ttLib import TTFont
    f=TTFont(S+"sito/fonts/anton.woff"); f.flavor=None; f.save(FT)
def etichetta(nome, bg, fg, righe, banda=None):
    W,H=2400,700; im=Image.new("RGB",(W,H),bg); d=ImageDraw.Draw(im)
    if banda: d.rectangle([0,0,W,46],fill=banda); d.rectangle([0,H-46,W,H],fill=banda)
    for k in (0.25,0.75):
        y=H/2-sum(r[1] for r in righe)*.56
        for t,sz in righe:
            f=ImageFont.truetype(FT,sz); w=d.textlength(t,font=f); 
            if w>W*.34: sz=int(sz*W*.34/w); f=ImageFont.truetype(FT,sz); w=d.textlength(t,font=f)
            d.text((W*k-w/2,y),t,font=f,fill=fg); y+=sz*1.18
    p=f"/home/claude/bevande/et_{nome}.png"; im.save(p); return p
def pulisci():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def tornio(nome, prof, seg=128, liscio=True):
    vs=[];fs=[]
    for r,z in prof:
        for i in range(seg):
            a=i/seg*math.tau; vs.append((r*math.cos(a),r*math.sin(a),z))
    n=len(prof)
    for j in range(n-1):
        for i in range(seg): fs.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    fs.append(tuple(reversed(range(seg)))); fs.append(tuple((n-1)*seg+i for i in range(seg)))
    m=bpy.data.meshes.new(nome); m.from_pydata(vs,[],fs); m.update()
    uv=m.uv_layers.new(); z0=min(p[1] for p in prof); z1=max(p[1] for p in prof)
    for pl in m.polygons:
        us=[]
        for li in pl.loop_indices:
            v=m.vertices[m.loops[li].vertex_index].co; us.append((li,(math.atan2(v.y,v.x)/math.tau)%1,(v.z-z0)/(z1-z0)))
        mx=max(u for _,u,_ in us)
        for li,u,w in us: uv.data[li].uv=((u+1 if mx>.75 and u<.25 else u),w)
        pl.use_smooth=liscio
    o=bpy.data.objects.new(nome,m); bpy.context.scene.collection.objects.link(o); return o
def curva(p, passi=10):
    # Catmull-Rom sui punti segnati come morbidi
    out=[]
    for i in range(len(p)-1):
        a,b=p[i],p[i+1]
        if len(a)>2 and a[2]:
            p0=p[max(i-1,0)]; p3=p[min(i+2,len(p)-1)]
            for k in range(passi):
                t=k/passi; f=lambda q0,q1,q2,q3:.5*((2*q1)+(-q0+q2)*t+(2*q0-5*q1+4*q2-q3)*t*t+(-q0+3*q1-3*q2+q3)*t**3)
                out.append((max(.001,f(p0[0],a[0],b[0],p3[0])),f(p0[1],a[1],b[1],p3[1])))
        else: out.append((a[0],a[1]))
    out.append((p[-1][0],p[-1][1])); return out
def mat(nome, col, trans=0, rough=.05, metal=0, ior=1.45, img=None, gocce=0, vol=None):
    m=bpy.data.materials.new(nome); m.use_nodes=True; t=m.node_tree; b=t.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value=(*col,1); b.inputs["Roughness"].default_value=rough; b.inputs["Metallic"].default_value=metal; b.inputs["IOR"].default_value=ior; b.inputs["Transmission Weight"].default_value=trans
    if img:
        n=t.nodes.new("ShaderNodeTexImage"); n.image=bpy.data.images.load(img); t.links.new(n.outputs[0],b.inputs["Base Color"])
    if gocce:
        v=t.nodes.new("ShaderNodeTexVoronoi"); v.inputs["Scale"].default_value=gocce; v.inputs["Randomness"].default_value=1; tc=t.nodes.new("ShaderNodeTexCoord"); t.links.new(tc.outputs["Object"],v.inputs["Vector"])
        r=t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color=(1,1,1,1); r.color_ramp.elements[1].position=.34; r.color_ramp.elements[1].color=(0,0,0,1); t.links.new(v.outputs["Distance"],r.inputs[0])
        bu=t.nodes.new("ShaderNodeBump"); bu.inputs["Strength"].default_value=.35; bu.inputs["Distance"].default_value=.012; t.links.new(r.outputs[0],bu.inputs["Height"]); t.links.new(bu.outputs[0],b.inputs["Normal"])
    if vol:
        va=t.nodes.new("ShaderNodeVolumeAbsorption"); va.inputs["Color"].default_value=(*vol[0],1); va.inputs["Density"].default_value=vol[1]; t.links.new(va.outputs[0],t.nodes["Material Output"].inputs["Volume"])
    return m
def metti(o,m): o.data.materials.append(m); return o
def luce(pos,dim,en,rot,col=(1,1,1)):
    l=bpy.data.lights.new("l","AREA"); l.shape="RECTANGLE"; l.size,l.size_y=dim; l.energy=en; l.color=col; o=bpy.data.objects.new("l",l); o.location=pos; o.rotation_euler=rot; bpy.context.scene.collection.objects.link(o)
def scena(h, nome, camp=80, lato=560):
    s=bpy.context.scene; s.render.engine="CYCLES"; s.cycles.samples=camp; s.cycles.use_denoising=True; s.cycles.transmission_bounces=14; s.cycles.max_bounces=18; s.cycles.caustics_refractive=False; s.cycles.caustics_reflective=False
    s.render.film_transparent=True; s.cycles.film_transparent_glass=False; s.render.resolution_x=s.render.resolution_y=lato; s.view_settings.view_transform="AgX"; s.view_settings.look="AgX - Punchy"; s.view_settings.exposure=-.15
    w=bpy.data.worlds.new("w"); s.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(.93,.95,1,1); w.node_tree.nodes["Background"].inputs[1].default_value=.55
    luce((-3.2,-2.2,h*.6),(1.1,h*1.5),150,(math.radians(90),0,math.radians(-55)),(1,.97,.92)); luce((3.2,-1.6,h*.6),(.7,h*1.4),90,(math.radians(90),0,math.radians(63))); luce((0,2.6,h*.6),(2.2,h*1.2),60,(math.radians(-90),0,0)); luce((0,-1,h+2.4),(2,2),50,(0,0,0))
    c=bpy.data.cameras.new("c"); c.lens=85; o=bpy.data.objects.new("c",c); s.collection.objects.link(o); s.camera=o
    d=h*2.62+1.0; e=math.radians(9); o.location=(0,-d*math.cos(e),h/2+d*math.sin(e)); o.rotation_euler=(math.radians(90)-e,0,0)
    s.render.image_settings.file_format="PNG"; s.render.image_settings.color_mode="RGBA"; s.render.filepath=f"/home/claude/bevande/out/{nome}.png"; bpy.ops.render.render(write_still=True)
FRONTE=math.radians(0)
def et(img,r,z0,z1,rough=.35,metal=0):
    o=tornio("et",[(r,z0),(r,z1)]); o.data.polygons.foreach_set("use_smooth",[True]*len(o.data.polygons)); metti(o,mat("et",(1,1,1),0,rough,metal,1.45,img)); return o
def birra(nome, vetro, vol, img, tappo, h=2.3, r=.31, chiara=False):
    pulisci(); k=h/2.3
    p=[(.02,0),(r*.86,0),(r*.97,.03,1),(r,.1),(r,1.28*k,1),(r*.93,1.45*k,1),(r*.62,1.66*k,1),(r*.45,1.83*k,1),(r*.42,2.12*k),(r*.42,2.16*k),(r*.48,2.17*k),(r*.48,2.23*k),(r*.42,2.24*k),(r*.42,2.28*k)]
    metti(tornio("v",curva(p)),mat("v",vetro,1,.03,0,1.5,None,34,vol))
    et(img,r*1.006,.3*k,1.06*k)
    metti(tornio("t",[(r*.5,2.2*k),(r*.52,2.22*k),(r*.5,2.31*k),(r*.42,2.335*k),(.01,2.34*k)]),mat("t",tappo,0,.25,.85))
    scena(h,nome)
def pet(nome, vetro, vol, img, tappo, h=2.2, r=.34, coste=True, liq=None):
    pulisci(); k=h/2.2
    p=[(.02,0),(r*.7,0),(r*.96,.05*k,1),(r,.14*k)]
    if coste:
        z=.2*k
        for i in range(4): p+= [(r,z,1),(r*.955,z+.045*k,1),(r,z+.09*k,1)]; z+=.13*k
    p+=[(r,.8*k),(r,1.36*k,1),(r*.99,1.46*k,1),(r*.86,1.63*k,1),(r*.58,1.82*k,1),(r*.42,1.93*k,1),(r*.38,1.99*k),(r*.38,2.04*k)]
    metti(tornio("v",curva(p)),mat("v",vetro,1,.02,0,1.36,None,0,vol))
    et(img,r*1.008,.82*k,1.3*k,.3)
    tp=[(r*.44,2.02*k),(r*.46,2.03*k),(r*.46,2.17*k),(r*.43,2.195*k),(.01,2.2*k)]
    metti(tornio("t",tp),mat("t",tappo,0,.35))
    scena(h,nome)
def lattina(nome,img):
    pulisci(); r=.33; h=1.22
    metti(tornio("c",curva([(r*.72,0),(r*.8,.02,1),(r*.93,.07,1),(r,.13)])),mat("a",(.8,.81,.83),0,.22,1))
    et(img,r,.13,1.03,.24,.55)
    metti(tornio("c2",curva([(r,1.03,1),(r*.95,1.1,1),(r*.84,1.165,1),(r*.83,1.19),(r*.8,1.205),(r*.77,1.19),(r*.76,1.165),(.01,1.165)])),mat("a2",(.82,.83,.85),0,.2,1))
    scena(h*1.12,nome)
ACQ=((.93,.985,1),((.72,.92,1),.16))
V={
 "acqua-naturale":lambda:pet("acqua-naturale",*ACQ,etichetta("an","#0E5FA8","#FFFFFF",[("ACQUA",250),("NATURALE",150)],"#8CC8F2"),(.03,.2,.55)),
 "acqua-frizzante":lambda:pet("acqua-frizzante",*ACQ,etichetta("af","#1E7A3C","#FFFFFF",[("ACQUA",250),("FRIZZANTE",150)],"#A9DDB4"),(.04,.32,.1)),
 "cola":lambda:pet("cola",(.9,.75,.62),((.28,.07,.02),22),etichetta("co","#C4161C","#FFFFFF",[("COLA",330)],"#7E0B10"),(.6,.01,.01),coste=False),
 "cola-zero":lambda:pet("cola-zero",(.9,.75,.62),((.28,.07,.02),22),etichetta("cz","#141414","#FFFFFF",[("COLA",260),("ZERO",170)],"#C4161C"),(.01,.01,.01),coste=False),
 "arancia":lambda:pet("arancia",(1,.97,.85),((1,.52,.03),2.6),etichetta("ar","#1C4E9C","#FFB21E",[("ARANCIATA",270)],"#F28A12"),(.9,.24,.01),coste=False),
 "limone":lambda:pet("limone",(.97,1,.95),((.75,.95,.6),.35),etichetta("li","#12813A","#FFF3A0",[("LIMONE",280),("E LIME",150)],"#F4D92B"),(.02,.36,.07),coste=False),
 "lattina-cola":lambda:lattina("lattina-cola",etichetta("lc","#C4161C","#FFFFFF",[("COLA",400)],"#8E0D12")),
 "lattina-arancia":lambda:lattina("lattina-arancia",etichetta("la","#F07F0B","#FFFFFF",[("ARANCIATA",330)],"#1C4E9C")),
 "lattina-limone":lambda:lattina("lattina-limone",etichetta("ll","#12813A","#FFF3A0",[("LIMONE",330),("E LIME",180)],"#F4D92B")),
 "birra-scura":lambda:birra("birra-scura",(.9,.6,.35),((.4,.11,.015),5.5),etichetta("bs","#F6EBD2","#7A1713",[("BIRRA",300)],"#B8892B"),(.55,.02,.02)),
 "birra-verde":lambda:birra("birra-verde",(.55,.95,.6),((.02,.36,.07),4.6),etichetta("bv","#F4F1E6","#0F5A2B",[("BIRRA",300)],"#0F5A2B"),(.02,.25,.06)),
 "birra-chiara":lambda:birra("birra-chiara",(1,.99,.95),((1,.66,.1),1.5),etichetta("bc","#FFFFFF","#1B3E78",[("BIRRA",300)],"#E0B23C"),(.75,.55,.12)),
 "birra-analcolica":lambda:birra("birra-analcolica",(.9,.6,.35),((.4,.11,.015),5.5),etichetta("ba","#EAF3FB","#134B86",[("BIRRA",240),("ANALCOLICA",150)],"#134B86"),(.05,.2,.5)),
 "birra-senza-glutine":lambda:birra("birra-senza-glutine",(.9,.6,.35),((.4,.11,.015),5.5),etichetta("bg","#F3F6E4","#3F6B1D",[("BIRRA",240),("SENZA GLUTINE",140)],"#7FA83A"),(.7,.5,.1)),
}
for n in (sys.argv[1:] or V): V[n]()
