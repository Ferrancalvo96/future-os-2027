import { useRef, useEffect } from 'react';
export default function Sculpture({ variant = 'Perform' }: { variant?: string }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current!,
      media = matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;
    let disposed = false,
      cleanup = () => {};
    async function start() {
      const T = await import('three');
      if (disposed) return;
      const renderer = new T.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      const canvas = renderer.domElement;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
      renderer.setSize(470, 340, false);
      const scene = new T.Scene(),
        camera = new T.OrthographicCamera(-2.75, 2.75, 1.99, -1.99, 0.1, 20);
      camera.position.z = 7;
      const mesh = new T.Group();
      const stone = variant === 'Reflect',
        glass = variant === 'Live',
        matte = ['Reflect', 'Grow', 'Build'].includes(variant);
      const mat = new T.ShaderMaterial({
        transparent: glass,
        uniforms: { matte: { value: matte }, stone: { value: stone }, glass: { value: glass } },
        vertexShader: `varying vec3 n; varying vec3 p;
void main(){n=normalMatrix*normal;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform bool matte; uniform bool stone; uniform bool glass; varying vec3 n; varying vec3 p;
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
vec3 color=tint*light+.034*grain+.12*pow(1.-abs(N.z),3.);
if(matte){
float shade=dot(normalize(vec3(-.5,.9,.55)),N);
color=vec3(.87,.9,.79)*(.67+.37*shade)+grain*(stone?.12:.025)+.1*pow(1.-abs(N.z),3.);
}
gl_FragColor=vec4(color,glass?.42+.54*pow(1.-abs(N.z),2.):1.);
}`,
      });
      const geometry: import('three').BufferGeometry[] = [];
      function put(g: import('three').BufferGeometry, x = 0, y = 0) {
        geometry.push(g);
        const shape = new T.Mesh(g, mat);
        shape.position.set(x, y, 0);
        mesh.add(shape);
      }
      if (variant === 'Build') {
        for (let i = 0; i < 4; i++)
          put(new T.BoxGeometry(0.66, 1.1 + i * 0.65, 1.25), i * 0.76 - 1.14, -0.98 + i * 0.325);
      } else if (variant === 'Grow') {
        put(new T.CylinderGeometry(1.23, 1.23, 0.64, 80), 0, -1.15);
        put(new T.BoxGeometry(2.9, 0.3, 1.2), 0, -0.64);
        put(new T.SphereGeometry(0.98, 80, 60), 0, 0.49);
      } else if (stone) put(new T.SphereGeometry(1.45, 100, 80));
      else if (glass) {
        const g = new T.IcosahedronGeometry(1.43, 48),
          v = g.attributes.position;
        for (let i = 0; i < v.count; i++) {
          const x = v.getX(i),
            y = v.getY(i),
            z = v.getZ(i),
            scale = 1 + 0.17 * Math.sin(3 * x + y) * Math.cos(2 * z - y);
          v.setXYZ(i, x * scale, y * scale, z * scale);
        }
        g.computeVertexNormals();
        put(g);
      } else if (variant === 'Reset') put(new T.TorusGeometry(1.23, 0.45, 64, 140));
      else put(new T.TorusKnotGeometry(1.05, 0.37, 320, 48, 2, 3));
      scene.add(mesh);
      let frame = 0,
        visible = false,
        dx = 0,
        dy = 0,
        last = 0;
      function draw(t: number) {
        if (t - last > 33 || !last) {
          mesh.rotation.set(
            (matte ? 0.24 : 0.47) + dy,
            0.38 + dx + 0.06 * Math.sin(t / 4600),
            matte ? 0 : -0.39,
          );
          mesh.position.y = 0.07 * Math.sin(t / 1800);
          renderer.render(scene, camera);
          last = t;
        }
        frame = requestAnimationFrame(draw);
      }
      function sync() {
        cancelAnimationFrame(frame);
        if (visible && !document.hidden && !media.matches) frame = requestAnimationFrame(draw);
      }
      const observer = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        sync();
      });
      observer.observe(node);
      node.onpointermove = (e) => {
        dx = (e.offsetX / node.clientWidth - 0.5) * 0.32;
        dy = (e.offsetY / node.clientHeight - 0.5) * 0.32;
      };
      document.addEventListener('visibilitychange', sync);
      media.addEventListener('change', sync);
      node.append(canvas);
      renderer.render(scene, camera);
      node.classList.add('ready');
      canvas.addEventListener('webglcontextlost', () => {
        node.classList.remove('ready');
        observer.disconnect();
        visible = false;
        sync();
      });
      cleanup = () => {
        observer.disconnect();
        document.removeEventListener('visibilitychange', sync);
        media.removeEventListener('change', sync);
        cancelAnimationFrame(frame);
        mat.dispose();
        geometry.forEach((g) => g.dispose());
        renderer.dispose();
        canvas.remove();
      };
    }
    start().catch(() => node.classList.remove('ready'));
    return () => {
      disposed = true;
      cleanup();
    };
  }, [variant]);
  return (
    <div ref={host} aria-hidden="true">
      <img src={'/' + variant.toLowerCase() + '.webp'} alt="" />
    </div>
  );
}
