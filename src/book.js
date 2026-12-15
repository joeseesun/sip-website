/**
 * [INPUT]: Three.js、首页画布及指针位置。
 * [OUTPUT]: 绘制翻开的书、耳机和订阅图标。
 * [POS]: 首页渐进增强。无 WebGL 时保留同构图海报。
 * [PROTOCOL]: Update this header on change, then check AGENTS.md
 */
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const canvas = document.querySelector('#book');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const studio = location.search === '?studio';
const pi = Math.PI;
function start() {
  const gl = canvas.getContext('webgl2', {alpha:true,antialias:true, preserveDrawingBuffer:studio});
  if (!gl) return;
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-4,4,3.25,-3.25,.1,40);
  camera.position.z = 12;
  scene.add(new T.HemisphereLight(0xfffaff,0xffceb4,1.85));
  function light(color,power,x,y,z) {
    const l = new T.DirectionalLight(color,power);
    l.position.set(x,y,z);
    scene.add(l);
  }
  light(0xfff8eb,2.05,-4,7,4);
  light(0xfff4df,2.8,4,3,-4);
  light(0xd5eeff,.7,4,-1,3);
  function place(parent,obj,x=0,y=0,z=0) {
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const group = (p,...xyz)=>place(p,new T.Group(),...xyz);
  const mesh = (p,g,color,...xyz)=>place(p,new T.Mesh(g,
    color.isMaterial ? color : new T.MeshStandardMaterial({color,roughness:.33})),...xyz);
  const box = (p,w,h,d,r,c,...xyz)=>mesh(p,new RoundedBoxGeometry(w,h,d,4,r),c,...xyz);
  const ball = (p,r,c,...xyz)=>mesh(p,new T.SphereGeometry(r,32,24),c,...xyz);
  const rig = group(scene), book = group(rig,.02,-.45,0);
  book.scale.setScalar(.886);
  book.rotation.set(.82,-.18,-.22,'ZXY');
  const orange=0xff5608;
  // 每页沿书脊弯曲，纸边和中缝的阴影印在同一张纹理上。
  function print(side) {
    const c=document.createElement('canvas');
    c.width=768;c.height=1024;
    const ctx=c.getContext('2d');
    const grad=ctx.createLinearGradient(0,0,768,0);
    for(const [u,col] of [[0,'#af7655'],[.055,'#e3bd98'],[.24,'#fff2dc'],[.59,'#fffdf4'],[1,'#ffeacc']]) grad.addColorStop(side===1?u:1-u,col);
    ctx.fillStyle=grad;ctx.fillRect(0,0,768,1024);
    ctx.fillStyle='#d3976e';
    if(side<0){
      ctx.font='italic bold 280px Georgia';ctx.fillStyle='#f4631b';ctx.fillText('S',95,333);
      ctx.fillStyle='#cc9972';ctx.fillRect(313,216,296,17);ctx.fillRect(313,280,208,17);
    }
    for(let i=side===1?0:4;i<13;i++){
      ctx.fillStyle=i===0?'#b77b50':'#d8bda0';
      ctx.beginPath();ctx.roundRect(108,132+i*61,[541,505,549,451,529,315,0][i%7],i===0?22:14,7);ctx.fill();
    }
    const t = new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
    return new T.MeshBasicMaterial({map:t,side:T.DoubleSide});
  }
  for(const side of [-1,1]){
    const cover=group(book,0,-.12,0);
    cover.rotation.z=side*.155;
    box(cover,2.55,.16,3.35,.078,orange,1.22*side,0,0);
    const top=print(side);
    for(let i=0;i<21;i++){
      const g=new T.PlaneGeometry(1,1,48,1), pos=g.attributes.position;
      const t=i/20;
      for(let j=0;j<pos.count;j++){
        const u=.5+side*pos.getX(j);
        const x=u*(2.39-.15*t-.24*t**9);
        const y=.155*x+.008+i*.020 + (.20+.30*t)*Math.sin(pi*u*.87)
          + t**9*(side===1?.65:.4)*u;
        pos.setXYZ(j,x*side,y,-pos.getY(j)*3.13);
      }
      g.computeVertexNormals();
      const mat=i===20?top:new T.MeshStandardMaterial({color:i%3===0?0xffdfb4:0xfff3da,side:T.DoubleSide});
      mesh(book,g,mat);
    }
  }
  box(book,.32,.26,3.33,.128,0xea4004,0,-.085,0);
  const ribbon=new T.PlaneGeometry(.27,1,2,36);
  const rp=ribbon.attributes.position;
  for(let i=0;i<rp.count;i++){
    const t=.5-rp.getY(i);
    const x=.65+rp.getX(i)+t*t*.17;
    const v=Math.max(0,(t-.31)/.69);
    const y=.585+.155*x+.50*Math.sin(pi*x/2*.87)+.65*x/2;
    rp.setXYZ(i,x,y-1.22*v**1.45,1.21+t*1.21-(i%3===1?.14:0)*t**15);
  }
  ribbon.computeVertexNormals();
  mesh(book,ribbon,new T.MeshStandardMaterial({color:0xff4108,side:T.DoubleSide}));
  const floats=[];
  function float(x,y,z,angle) {
    const p=group(rig,x,y,z);
    p.rotation.set(-.18,x>0?-.42:.42,angle);
    floats.push({p,y,angle});
    return p;
  }
  const rss=float(-2.55,1.28,1.5,.24);
  box(rss,1.13,1.13,.33,.165,orange);
  ball(rss,.086,0xffffff,-.28,-.28,.17);
  for(const r of [.345,.615])mesh(rss,new T.TorusGeometry(r,.062,16,40,pi/2),0xffffff,-.29,-.29,.173);
  const play=float(2.56,1.13,1.5,-.23);
  box(play,1.31,.94,.37,.18,0xff2536);
  const tri=new T.Shape();
  tri.moveTo(-.135,-.192);tri.lineTo(.193,0);tri.lineTo(-.135,.192);tri.closePath();
  mesh(play,new T.ExtrudeGeometry(tri,{depth:.035,bevelThickness:.02,bevelSize:.03,bevelSegments:5}),0xffffff,0,0,.188);
  const phones=float(.17,2.03,1.45,-.31);
  phones.rotation.y=-.52;
  mesh(phones,new T.TorusGeometry(.735,.103,24,60,pi),0x9873fa,0,-.04,0);
  for(const side of [-1,1]){
    const pad=group(phones,.687*side,-.26,0);
    pad.rotation.z=-.26*side;
    box(pad,.27,.75,.59,.135,0x6735cd,-side*.1);
    box(pad,.255,.77,.64,.125,0xad90ff,side*.098);
    box(pad,.1,.55,.43,.05,0x8251ed,side*.236);
  }
  const note=float(-2.86,-1.12,1,.22);
  box(note,.98,.84,.26,.13,0x209dff);
  for(const x of [-.16,.16]){
    ball(note,.119,0xffffff,x,.052,.13);
    mesh(note,new T.TorusGeometry(.17,.045,10,22,1.42),0xffffff,x-.065,.005,.134).rotation.z=-1.35;
  }
  function spark(x,y,r){
    const s=new T.Shape();s.moveTo(0,r);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      s.quadraticCurveTo(.13*r*(Math.cos(a)+Math.sin(a)),.13*r*(Math.cos(a)-Math.sin(a)),r*Math.sin(a+pi/2),r*Math.cos(a+pi/2));
    }
    mesh(float(x,y,1,.12),new T.ExtrudeGeometry(s,{depth:.05,bevelSegments:5,bevelSize:.027,bevelThickness:.045}),0xffb000);
  }
  spark(2.83,-1.18,.34);spark(-1.4,2.36,.17);spark(1.75,1.95,.19);
  for(const [x,y,r,c] of [[-3.24,.22,.095,orange],[2.42,-2.04,.12,0x9e7af8],[-1.82,-2.27,.12,0xffaa00],[3.25,-.34,.08,0xff5404],[1.35,2.57,.063,orange],[-1.64,1.6,.07,0xffac00]]){
    ball(float(x,y,0,0),r,c);
  }
  let tx=0,ty=0,frame=0,visible=false,last=-Infinity;
  function size(){
    const w=studio?1600:Math.min(1600,Math.ceil(canvas.clientWidth*Math.min(2,devicePixelRatio)));
    renderer.setSize(w,w*13/16,false);
  }
  function draw(ms){
    if(!studio)frame=requestAnimationFrame(draw);
    if(ms-last<32)return;
    last=ms;
    const t=studio?0:ms*.001;
    rig.rotation.y+=(tx*.29-rig.rotation.y)*.07;
    rig.rotation.x+=(ty*.19-rig.rotation.x)*.07;
    book.position.y=-.79+.064*Math.sin(t*1.5);
    floats.forEach(({p,y,angle},i)=>{
      p.position.y=y+.095*Math.sin(1.55*t+i*2);
      p.rotation.z=angle+.075*Math.sin(t*1.3+i);
    });
    renderer.render(scene,camera);
    if(!canvas.classList.contains('ready'))canvas.classList.add('ready');
  }
  function toggle(){
    cancelAnimationFrame(frame);
    if(motion.matches||gl.isContextLost())canvas.classList.remove('ready');
    else if(visible&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  size();
  if(studio)return draw(0);
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;toggle()}).observe(canvas);
  canvas.addEventListener('pointermove',e=>{
    tx=e.offsetX/canvas.clientWidth*2-1;
    ty=e.offsetY/canvas.clientHeight*2-1;
  });
  canvas.addEventListener('pointerleave',()=>{tx=ty=0});
  canvas.addEventListener('webglcontextlost',toggle);
  canvas.addEventListener('webglcontextrestored',toggle);
  document.addEventListener('visibilitychange',toggle);
  motion.addEventListener('change',toggle);
}
if(canvas && (studio || !motion.matches))start();
