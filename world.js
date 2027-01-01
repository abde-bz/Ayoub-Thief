const T=THREE,scene=new T.Scene(),eye=new T.PerspectiveCamera(56,1,.08,130)
const renderer=new T.WebGLRenderer({antialias:true})
canvas.before(renderer.domElement)
scene.background=new T.Color('#94d3eb')
scene.fog=new T.FogExp2('#ffe4c5',.023)
scene.add(new T.HemisphereLight(0xfffaff,0xffc3a0,1.65))
const sun=new T.DirectionalLight(0xffebca,2.04)
sun.position.set(-17,27,12)
Object.assign(sun.shadow.camera,{left:-33,right:33,top:33,bottom:-33,far:85})
sun.shadow.mapSize.set(1024,1024)
sun.shadow.normalBias=.038
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
sun.castShadow=true
scene.add(sun)
function resize(){
 W=innerWidth; H=innerHeight; DPR=Math.min(1.4,devicePixelRatio)
 renderer.setPixelRatio(DPR);renderer.setSize(W,H)
 canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)
 eye.aspect=W/H;eye.fov=W<H?68:55;eye.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const V=T.Vector3, up=new V(0,1,0), tmp=new T.Object3D()
const geo=[new T.BoxGeometry(),new T.SphereGeometry(1,14,10),new T.CylinderGeometry(1,1,1,10),new T.TorusGeometry(1,.075,6,32),new T.CylinderGeometry(.76,1,1,16)]
function batch(){
 return geo.map(g=>{
  const m=new T.InstancedMesh(g,new T.MeshStandardMaterial(),512)
  m.count=0;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m);return m
 })
}
let pool=batch()
function put(i,x,y,z,w,h,d,c,q){
 const m=pool[i]
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
 if(q?.isQuaternion)tmp.quaternion.copy(q);else tmp.rotation.set(0,q||0,0)
 tmp.updateMatrix();m.setMatrixAt(m.count,tmp.matrix);m.setColorAt(m.count++,new T.Color(c))
}
function box(x,y,z,w,h,d,c,a){put(0,x,y+h/2,z,w,h,d,c,a)}
function orb(x,y,z,r,c,sy=1,sx=1){put(1,x,y,z,r*sx,r*sy,r,c)}
function tube(a,b,r,s,c){
 let v=new V(...b).sub(new V(...a)),l=v.length(),p=new V(...a).addScaledVector(v,.5)
 put(s<r*.9?4:2,p.x,p.y,p.z,r,l,r,c,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
}
function line3(a,b,c,w){tube(a,b,w/2,w/2,c)}
function ring(x,y,z,r,c){put(3,x,y,z,r,r,r,c)}
function shadow(){} 
const atlas=new T.TextureLoader().load(facadeURL,t=>facades.forEach(m=>m.map.needsUpdate=true))
atlas.colorSpace=T.SRGBColorSpace
const facades=Array.from({length:4},(_,i)=>{
 let map=atlas.clone();map.repeat.set(.494,.494);map.offset.set(.003+i%2/2,.503-Math.floor(i/2)/2)
 return new T.MeshStandardMaterial({map})
})
function block({x,z,w,d,h,c,roof,red},i){
 let m=new T.Mesh(new T.BoxGeometry(w,h,d),[facades[i%4],facades[(i+2)%4],new T.MeshStandardMaterial({color:roof}),facades[0],facades[(i+1)%4],facades[(i+3)%4]])
 m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m)
 for(let s of [-1,1]){
 box(x,h,z+s*(d-.16)/2,w,.34,.16,c);box(x+s*(w-.16)/2,h,z,.16,.34,d,c)
 }
 if(i%2===0){
 box(x-1,h,z-2,2,1.3,2,c)
 tube([x,h,z-2],[x,h+2.6,z-2],.04,.04,'#343449')
 orb(x,h+2,z-2,.6,'#f7e9de',.84,.24)
 }
}
box(0,-.31,0,130,.3,130,'#d8ae84')
box(0,-.05,0,21,.05,34,'#c8956b')
for(let j=-9;j<10;j++)box(0,0,j*1.8,20,.006,.025,'#ad805e')
for(let i=0;i<24;i++){
 let a=i*TAU/24
 orb(Math.sin(a)*53,-2,Math.cos(a)*53,11,'#ac8070',.6+hash(i)*.7,1.6)
}
buildings.forEach(block)
for(let s of [-1,1])for(let z of [-11,14,-3]){
 let x=s*8.6
 tube([x,0,z],[x,3,z],.18,.13,'#76513a')
 for(let j=0;j<6;j++)orb(x+Math.sin(j*1.05)*.82,3+hash(j),z+Math.cos(j*1.05)*.84,1.06,j%2?'#61814c':'#849b49',1.25)
}
for(let j=0;j<5;j++){
 let z=-9+j*4
 for(let x of [-10,10])tube([x,0,z],[x,5,z],.046,.046,'#443941')
 for(let k=-10;k<10;k++){
 let y=4+.01*k*k
 line3([k,y,z],[k+1,4+.01*(k+1)**2,z],'#594048',.027)
 box(k+.4,y-.37,z,.43,.38,.025,['#bf4932','#166f65','#ffb641','#fff6df'][(k+10+j)%4])
 }
}
function human(o,type){
 let {x,z,y,dir,walk}=o, wizard=type==='wizard',old=type==='grandma',shop=type==='shop';
 let sn=-Math.sin(dir),cs=Math.cos(dir),v=(a,h,b)=>[x+a*cs+b*sn,y+h,z-a*sn+b*cs];
 let bob=walk?Math.sin(walk*2)*.035:0,sw=walk?Math.sin(walk):0,skin=wizard?'#cf966c':old?'#d4a580':'#d9a174',col=wizard?'#393044':old?'#526e83':shop?'#bd8544':'#257d99',pants=wizard?'#302a37':old?'#446675':'#293f55',feet=wizard?'#b94d39':'#30424c',hair=wizard?'#282732':'#392d2c';
 let sphere=(a,h,b,r,c,sy=1,sx=1,depth=0,plain=false)=>{let q=v(a,h,b);orb(...q,r,c,sy,sx,depth,plain)};
 let limb=(a,b,r1,r2,c)=>tube(v(...a),v(...b),r1,r2,c);
 shadow(x,z,.63,y+.035);
 // Rounded boots and animated knee bends.
 for(let side of [-1,1]){let t=side*sw,foot=t*.28,step=walk?Math.max(0,t)*.09:0;
 limb([side*.17,.74+bob,0],[side*.19,.39+step*.5,foot*.44],.138,.115,pants);limb([side*.19,.39+step*.5,foot*.44],[side*.18,.17+step,foot],.112,.105,pants);
 sphere(side*.18,.13+step,foot-.07,.19,feet,.62,1.04);sphere(side*.18,.19+step,foot-.13,.13,shade(feet,1.13),.54,1.15);
 }
 // Distinct rounded silhouette: hoodie, robe, traditional dress.
 if(wizard||old){limb([0,.31+bob,0],[0,1.32+bob,0],wizard?.43:.47,.33,col);sphere(0,1.18+bob,0,.36,col,.73,1.03);if(wizard){limb([0,.67,0],[0,.72,0],.44,.44,'#644653');sphere(0,1.36,0,.26,'#9a5546',.37,1.15)}else{limb([0,.96,0],[0,1.01,0],.38,.39,'#c5aa79');sphere(0,1.32,0,.26,'#7292a2',.48,1.28);}}
 else{sphere(0,1.00+bob,0,.39,col,1.18,.95);sphere(0,1.29+bob,.07,.25,shade(col,.85),.58,1.18);limb([0,.66,0],[0,.72,0],.27,.30,shade(col,.92));}
 for(let side of [-1,1]){let t=side*sw, reach=old&&grandma&&y>4&&side===-1;let sh=[side*.35,1.27+bob,0],el=[side*(reach?.64:.46),1.00+bob,-t*.17],ha=[side*(reach?.82:.46),.79+bob,-t*.29];if(reach){el=[side*.63,1.27,-.05];ha=[side*.84,1.4,-.15]}limb(sh,el,.14,.117,col);limb(el,ha,.119,.089,col);sphere(...ha,.13,skin,.95,.88);}
 // Oversized head, layered hair / headscarf and cartoon facial features.
 let hy=1.77+bob; if(old){sphere(0,hy+.025,.025,.43,'#f2d6a6',1.1,.91);sphere(0,hy-.17,.07,.33,'#ddd2ad',.83,.88);sphere(0,hy,-.12,.325,skin,1.16,.86)}else{sphere(0,hy,0,wizard?.37:.36,skin,wizard?1.21:1.09,wizard?.88:1);sphere(0,hy+.25,.045,.35,hair,.50,.98);sphere(-.27,hy+.08,.055,.13,hair,1.04,.55);sphere(.27,hy+.08,.055,.13,hair,1.04,.55);if(!wizard){sphere(-.12,hy+.32,-.08,.21,hair,.47,1.20);sphere(.09,hy+.30,-.04,.23,hair,.45,1.07);}}
 for(let side of [-1,1])sphere(side*.34,hy-.015,.005,.087,skin,1.2,.75);
 let front=sn*(camera.x-x)-cs*(camera.z-z); // draw facial details only on the visible side.
 if(true){for(let side of [-1,1]){sphere(side*.125,hy+.055,-.318,.094,'#fffbeb',1.10,.88,-.035);sphere(side*.12+(wizard?.024:0),hy+.045,-.39,.041,'#293843',1.08,.96,-.03);sphere(side*.12+.01,hy+.067,-.424,.013,'#ffffff',1,1,-.02,true);sphere(side*.13,hy+.18,-.30,.083,hair,.24,1.15,-.02);}
 sphere(0,hy-.04,-.355,wizard?.10:.072,shade(skin,.93),1.13,.82,-.025);
 if(wizard){sphere(-.065,hy-.16,-.32,.102,'#4c3837',.36,1.0,-.03);sphere(.065,hy-.16,-.32,.102,'#4c3837',.36,1.0,-.03);sphere(0,hy-.235,-.312,.097,'#6f3c39',.55,.90,-.025);sphere(0,hy-.21,-.35,.065,'#f4e9d1',.33,1.05,-.04);}
 else{sphere(0,hy-.18,-.30,.077,'#8f4f45',.30,1.1,-.025);if(old){sphere(-.19,hy-.07,-.27,.08,'#d98073',.52,.92,-.02);sphere(.19,hy-.07,-.27,.08,'#d98073',.52,.92,-.02);}}
 } if(type==='hero'){sphere(0,1.02,.30,.23,'#37617b',1.15,1.07);sphere(0,1.09,.48,.18,'#4b8a9d',1.14,1.0);sphere(0,1.12,.60,.055,'#e6ba70',.85,1.35)}
}
function bike(x,y,z){shadow(x,z,.81,y+.025);for(let dx of [-.62,.62]){ring(x+dx,y+.46,z,.44,'#172f38',true);ring(x+dx,y+.46,z,.40,'#27383b',true);ring(x+dx,y+.46,z,.35,'#ddd3be',true);for(let i=0;i<8;i++){let a=i/8*TAU+spin;line3([x+dx,y+.46,z],[x+dx+Math.cos(a)*.35,y+.46+Math.sin(a)*.35,z],'#b5bab1',.021)}orb(x+dx,y+.46,z,.065,'#425253')}
let a=[x-.62,y+.46,z],b=[x+.62,y+.46,z],c=[x-.20,y+.93,z],d=[x+.11,y+.43,z],e=[x+.39,y+.95,z];for(const [u,v] of [[a,c],[c,d],[d,a],[d,e],[e,b],[c,e]]){line3(u,v,'#087d80',.13);line3(u,v,'#38bbad',.075)}
line3(e,[x+.43,y+1.16,z],'#263a3c',.065);line3([x+.29,y+1.16,z],[x+.57,y+1.16,z],'#263a3c',.09);line3([x-.20,y+.93,z],[x-.20,y+1.04,z],'#263a3c',.07);box(x-.22,y+1.03,z,.34,.1,.2,'#263a3c');orb(d[0],d[1],d[2],.11,'#445657');line3([x+.11,y+.43,z],[x+.22,y+.28,z],'#445657',.055);box(x+.24,y+.24,z,.23,.055,.16,'#334442');
}
 box(5,.02,9,2.2,.92,1.2,'#af7247');box(5,.78,9,2.38,.16,1.40,'#d7ac69');box(5,1.82,9,2.90,.17,1.90,'#d4a65e');for(let i=0;i<7;i++)box(3.82+i*.40,1.91,9,.24,.045,1.93,i%2===0?'#f4dfae':'#b95943');for(let x of [3.78,6.22])for(let z of [8.4,9.6])box(x,0,z,.105,1.84,.11,'#8c664c');
 for(let i=0;i<6;i++)orb(4.08+i*.35,1.05,8.78,.15,i%2?'#e6b547':'#d56842',.91);box(5.95,.06,10.12,.70,.45,.55,'#9c744e');box(4,.10,10.2,.52,.48,.50,'#b78b59');
 for(let i=0;i<9;i++)box(-10.38-i*.105,0,3.66+i*.235,.66,.18+i*.19,.35,'#c5ab92');box(-10.7,0,4.90,.16,1.66,.17,'#93775f');
human({x:3.05,z:9,y:0,dir:-2.7,walk:0},'grandma')
pool=batch()
let spin=0
const marker=new T.Mesh(new T.OctahedronGeometry(.32),new T.MeshBasicMaterial({color:0xffd126,depthTest:false}))
marker.renderOrder=99;scene.add(marker)
function render(){
 const {x,y,z}=player,s=Math.sin(yaw),c=Math.cos(yaw)
 let d=W<H?6.5:5
 for(let i=.5;i<d;i+=.25)if(buildings.some(b=>y<b.h&&Math.abs(x-s*i-b.x)<b.w/2+.2&&Math.abs(z+c*i-b.z)<b.d/2+.2)){d=Math.max(.3,i-.35);break}
 eye.position.set(x-s*d,y+3.35,z+c*d);eye.lookAt(x+s*2.4,y+1.02,z-c*2.4)
 eye.updateMatrixWorld()
 pool.forEach(m=>m.count=0)
 human(stage===5&&!won?{...player,y:.36}:player,'hero')
 human(thief,'wizard')
 if(grandma)human({x:-16.25,y:5.62,z:6.1,dir:-1.5,walk:0},'grandma')
 spin=stage===1?chaseTime*9:0
 if(stage<2)bike(thief.x+.87,.01,thief.z+.25)
 else if(stage<5)bike(roofTarget.x,5.62,roofTarget.z)
 else if(!won)riddenBike();else bike(roofTarget.x,5.62,roofTarget.z)
 for(const m of pool){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 ctx.clearRect(0,0,W,H)
 marker.visible=!!target
 if(target){
 marker.position.set(target.x,(stage===4?5.6:0)+2.65+Math.sin(elapsed*3)*.1,target.z)
 marker.rotation.y=elapsed*2
 let v=marker.position.clone().project(eye)
 let a=Math.atan2(target.x-x,z-target.z)-yaw
 let inside=v.z<1&&Math.abs(v.x)<.87&&Math.abs(v.y)<.7
 let u=inside?(1+v.x)*W/2:W*(.5+.36*Math.sin(a)),b=inside?(1-v.y)*H/2-36:H*(.46-.21*Math.cos(a))
 ctx.save();ctx.translate(u,b);ctx.fillStyle='#192837';ctx.beginPath();ctx.roundRect(-29,-12,58,24,10);ctx.fill()
 ctx.fillStyle='#ffda68';ctx.font='bold 14px Arial';ctx.textAlign='center';ctx.fillText(Math.ceil(dist(player,target))+' م',0,5)
 if(!inside){ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-41);ctx.lineTo(9,-27);ctx.lineTo(-9,-27);ctx.fill()}
 ctx.restore()
 }
 $('quest').querySelector('h1').textContent=(z<0?'شتوكة':'الجرف')+'  •  '+Math.floor(elapsed)+' ث'
 renderer.render(scene,eye);drawMini()
}
let speed=0,roll=0
function ride(dt,ix,iy){
 speed=clamp(speed+dt*(iy*10-speed*(iy===0?3:.86)),-4,11)
 yaw+=clamp(ix,-1,1)*dt*2
 let dx=Math.sin(yaw),dz=-Math.cos(yaw),x=player.x,z=player.z
 move(dx*speed,dz*speed,dt)
 if(Math.hypot(player.x-x,player.z-z)<.001)speed=0
 roll-=speed*dt/.44;player.dir=yaw;player.walk=roll*.35
 $('sub').textContent=Math.round(Math.abs(speed)*3.6)+' كم/س • القدّام للتسارع ويمين ويسار للدوران'
}
function riddenBike(){
 let base=pool.map(m=>m.count),matrix=new T.Matrix4()
 spin=roll;bike(0,0,0)
 let transform=new T.Matrix4().makeRotationY(Math.PI/2-yaw).setPosition(player.x,0,player.z)
 pool.forEach((m,i)=>{for(let j=base[i];j<m.count;j++){m.getMatrixAt(j,matrix);m.setMatrixAt(j,matrix.premultiply(transform))}})
}
