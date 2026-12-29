import {useRef,useEffect} from 'react'
export default function Sculpture(){
const host=useRef<HTMLDivElement>(null)
useEffect(()=>{
const node=host.current!,media=matchMedia('(prefers-reduced-motion: reduce)')
if(media.matches)return
let disposed=false,cleanup=()=>{}
async function start(){
const T=await import('three')
if(disposed)return
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
const canvas=renderer.domElement
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.setSize(470,340,false)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.75,2.75,1.99,-1.99,.1,20)
camera.position.z=7
const geo=new T.TorusKnotGeometry(1.05,.37,320,48,2,3)
const mat=new T.ShaderMaterial({
vertexShader:`varying vec3 n; varying vec3 p;
void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 n; varying vec3 p;
void main(){
vec3 N=normalize(n);
vec3 r=reflect(vec3(0.,0.,-1.),N);
float y=r.y+.24*r.x-.14*r.z;
float light=.15+.7*smoothstep(-.14,.48,y)+.46*(1.-smoothstep(-.85,-.15,y));
light+=.37*exp(-100.*pow(abs(y+.32),2.));
light-=.34*smoothstep(.6,.85,r.x);
light+=.52*exp(-55.*pow(abs(r.x+.57),2.))*smoothstep(-.5,.45,r.z);
light+=.23*exp(-60.*pow(abs(y-.6),2.));
light*=.72+.28*smoothstep(-.7,.6,p.z);
float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
vec3 tint=mix(vec3(.65,.72,.57),vec3(1.,1.,.975),smoothstep(.04,.83,light));
gl_FragColor=vec4(tint*light+.034*grain+.12*pow(1.-abs(N.z),3.),1.);
}`})
const mesh=new T.Mesh(geo,mat);scene.add(mesh)
let frame=0,visible=false,dx=0,dy=0,last=0
function draw(t:number){
if(t-last>33||!last){
mesh.rotation.set(.47+dy,.38+dx+.06*Math.sin(t/4600),-.39)
mesh.position.y=.07*Math.sin(t/1800)
renderer.render(scene,camera);last=t}
frame=requestAnimationFrame(draw)
}
function sync(){cancelAnimationFrame(frame);if(visible&&!document.hidden&&!media.matches)frame=requestAnimationFrame(draw)}
const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
observer.observe(node)
node.onpointermove=e=>{dx=(e.offsetX/node.clientWidth-.5)*.32;dy=(e.offsetY/node.clientHeight-.5)*.32}
document.addEventListener('visibilitychange',sync);media.addEventListener('change',sync)
node.append(canvas);renderer.render(scene,camera);node.classList.add('ready')
canvas.addEventListener('webglcontextlost',()=>{node.classList.remove('ready');observer.disconnect();visible=false;sync()})
cleanup=()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);media.removeEventListener('change',sync);cancelAnimationFrame(frame);mat.dispose();geo.dispose();renderer.dispose();canvas.remove()}
}
start().catch(()=>node.classList.remove('ready'))
return ()=>{disposed=true;cleanup()}
},[])
return <div ref={host} aria-hidden="true"><img src="/perform.webp" alt=""/></div>
}
