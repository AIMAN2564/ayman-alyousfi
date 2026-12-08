/* Liquid-metal sculpture: a chrome blob that breathes, bulges toward the cursor
   and is re-staged by scroll through window.METAL_STATE (written by main.js). */
import * as THREE from 'three';

const ready = () => { window.__metalReady = true; dispatchEvent(new Event('metal:ready')); };

function init() {
  const canvas = document.getElementById('metal');
  const S = window.METAL_STATE;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const small = () => innerWidth < 900;
  const lowPower = coarse || small();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    document.documentElement.classList.add('no-webgl');
    return ready();
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const FOV = 32, CAMZ = 8;
  const camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, 0.1, 50);
  camera.position.set(0, 0, CAMZ);

  /* ---- studio environment: black room + white softboxes (gives chrome its silver strips) ---- */
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x26272b);
  const pg = new THREE.PlaneGeometry(1, 1);
  const box = (w, h, x, y, z, i, color = 0xffffff) => {
    const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), side: THREE.DoubleSide }));
    m.scale.set(w, h, 1); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  box(10, 2.2, 0, 7, 0, 2.6);            // top softbox
  box(0.7, 9, -7, 0.5, 1.5, 5);          // left strip
  box(0.45, 9, 7, 1, -1.5, 3.6);         // right strip
  box(2.6, 2.6, 3, 2.5, 7, 1.6);         // front key
  box(3.5, 2, -3.5, -2.5, 6, 0.9, 0xf3e8d6); // warm ivory fill
  box(12, 1.2, 0, -6, -3, 0.9);          // floor bounce
  box(14, 6, 0, 0, -9, 0.35);            // dim back wall
  box(4, 0.25, 0, -1, 7, 6);             // thin front line (crisp rim)
  box(1.2, 1.2, -2, 5, -6, 3);           // back kicker
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, 0.02).texture;
  pmrem.dispose();

  /* ---- liquid material (noise displacement + analytic normals) ---- */
  const NOISE = /* glsl */`
    vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
    vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
    vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
      vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
      float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
      vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
      vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
      return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }
    uniform float uTime; uniform float uAmp; uniform float uFreq; uniform vec3 uPointer; uniform float uPointerAmt;
    vec3 displace(vec3 p){
      vec3 n = normalize(p);
      float t = uTime;
      float d = snoise(n*uFreq + vec3(t*.21, t*.13, -t*.17));
      d += .18*snoise(n*uFreq*1.9 + vec3(-t*.23, t*.17, t*.11));
      float pd = distance(n, uPointer);
      d = d*uAmp + uPointerAmt*exp(-pd*pd*4.5);
      return n*(1. + d);
    }
    vec3 orthv(vec3 n){ return normalize(abs(n.y) > .99 ? cross(n, vec3(1.,0.,0.)) : cross(n, vec3(0.,1.,0.))); }
  `;
  function liquidMaterial(opts) {
    const u = {
      uTime: { value: Math.random() * 10 }, uAmp: { value: 0.2 }, uFreq: { value: 1.1 },
      uPointer: { value: new THREE.Vector3(0, 0, 1) }, uPointerAmt: { value: 0 },
    };
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xdfe2e6, metalness: 1, roughness: 0.1, clearcoat: 0.7, clearcoatRoughness: 0.12,
      iridescence: 0.18, iridescenceIOR: 1.45, iridescenceThicknessRange: [200, 520], envMapIntensity: 1.25, ...opts,
    });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = NOISE + sh.vertexShader
        .replace('#include <beginnormal_vertex>', `
          vec3 n0 = normalize(position);
          vec3 tg = orthv(n0); vec3 bt = normalize(cross(n0, tg));
          float e = .012;
          vec3 dp = displace(n0);
          vec3 dt = displace(normalize(n0 + tg*e));
          vec3 db = displace(normalize(n0 + bt*e));
          vec3 objectNormal = normalize(cross(dt - dp, db - dp));
          #ifdef USE_TANGENT
            vec3 objectTangent = vec3(tangent.xyz);
          #endif`)
        .replace('#include <begin_vertex>', 'vec3 transformed = dp;');
    };
    mat.customProgramCacheKey = () => 'liquid-v1';
    return { mat, u };
  }

  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xe6e8eb, metalness: 1, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.35 });
  const darkChrome = new THREE.MeshPhysicalMaterial({ color: 0x2a2c30, metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.6 });

  /* ---- sculpture ---- */
  const root = new THREE.Group();   // positioned/scaled by state
  const tilt = new THREE.Group();   // follows pointer
  root.add(tilt); scene.add(root);

  const seg = lowPower ? [128, 96] : [220, 160];
  const main = liquidMaterial();
  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, seg[0], seg[1]), main.mat);
  tilt.add(blob);

  const drop = liquidMaterial({ color: 0x9fa4ab, roughness: 0.14 });
  const dropMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), drop.mat);
  dropMesh.scale.setScalar(0.26);
  tilt.add(dropMesh);

  const torus = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.12, 48, 128), chrome);
  tilt.add(torus);

  const pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 12, 32), darkChrome);
  tilt.add(pill);

  const orbit = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.006, 8, 256), chrome);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 32, 24), chrome);
  orbit.add(ring, bead);
  orbit.rotation.set(1.18, 0.28, -0.2);
  tilt.add(orbit);

  /* ---- pointer ---- */
  const ptr = { x: 0.35, y: 0.1, tx: 0.35, ty: 0.1, vel: 0, active: false };
  let lastMove = 0;
  const onMove = (x, y) => {
    const nx = (x / innerWidth) * 2 - 1, ny = -(y / innerHeight) * 2 + 1;
    ptr.vel = Math.min(1, ptr.vel + Math.hypot(nx - ptr.tx, ny - ptr.ty) * 2.2);
    ptr.tx = nx; ptr.ty = ny; ptr.active = true; lastMove = performance.now();
  };
  addEventListener('pointermove', e => onMove(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; t && onMove(t.clientX, t.clientY); }, { passive: true });

  /* ---- sizing ---- */
  let vw = 1, vh = 1;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    vh = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMZ; vw = vh * camera.aspect;
  };
  resize();
  addEventListener('resize', resize);

  /* ---- loop ---- */
  const cur = { x: S.x, y: S.y, s: 0, amp: S.amp, freq: S.freq, op: S.op, speed: 1 };
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3(), inv = new THREE.Matrix4();
  let t = 0, visible = true, lastOp = -1;
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; clock.getDelta(); });

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const k = 1 - Math.exp(-dt * 4.2);
    for (const key in cur) cur[key] += (S[key] - cur[key]) * k;

    if (Math.abs(cur.op - lastOp) > 0.004) { canvas.style.opacity = cur.op.toFixed(3); lastOp = cur.op; }
    if (cur.op < 0.01) return;

    // idle drift for touch / no pointer
    if (!ptr.active || performance.now() - lastMove > 4000) {
      ptr.tx = Math.sin(t * 0.35) * 0.55; ptr.ty = Math.cos(t * 0.27) * 0.4;
    }
    ptr.x += (ptr.tx - ptr.x) * (1 - Math.exp(-dt * 5));
    ptr.y += (ptr.ty - ptr.y) * (1 - Math.exp(-dt * 5));
    ptr.vel *= Math.exp(-dt * 2.2);

    t += dt * cur.speed * (reduce ? 0 : 1) * (1 + ptr.vel * 1.4);

    const base = Math.min(vw, vh) * 0.27;
    const sc = Math.max(0.0001, base * cur.s);
    root.position.set(cur.x * vw / 2, cur.y * vh / 2, 0);
    root.scale.setScalar(sc);

    tilt.rotation.y += ((ptr.x * 0.55 + t * 0.06) - tilt.rotation.y) * (1 - Math.exp(-dt * 3));
    tilt.rotation.x += ((-ptr.y * 0.38) - tilt.rotation.x) * (1 - Math.exp(-dt * 3));
    blob.rotation.y = t * 0.08;

    // pointer in blob-local direction
    root.updateMatrixWorld();
    tmp.set(ptr.x * vw / 2, ptr.y * vh / 2, sc * 1.4);
    inv.copy(blob.matrixWorld).invert();
    tmp.applyMatrix4(inv).normalize();
    main.u.uPointer.value.lerp(tmp, 0.2).normalize();
    const dx = (ptr.x * vw / 2 - root.position.x) / sc, dy = (ptr.y * vh / 2 - root.position.y) / sc;
    const near = Math.exp(-(dx * dx + dy * dy) / 4.2);
    const pAmt = reduce ? 0 : 0.06 + near * 0.2 + ptr.vel * 0.14;
    main.u.uPointerAmt.value += (pAmt - main.u.uPointerAmt.value) * 0.08;

    main.u.uTime.value = t;
    main.u.uAmp.value = cur.amp * (1 + ptr.vel * 0.5);
    main.u.uFreq.value = cur.freq;
    drop.u.uTime.value = t * 1.3 + 4;
    drop.u.uAmp.value = 0.16; drop.u.uFreq.value = 0.9;

    // satellites
    const tt = t * 0.5;
    dropMesh.position.set(-1.38 + Math.sin(tt) * 0.08, -0.92 + Math.cos(tt * 1.2) * 0.1, 0.55);
    torus.position.set(1.32 + Math.cos(tt * 0.8) * 0.06, 0.98 + Math.sin(tt) * 0.09, -0.3);
    torus.rotation.set(tt * 0.7 + ptr.y * 0.6, tt * 0.5 + ptr.x * 0.8, 0.3);
    pill.position.set(1.18 + Math.sin(tt * 0.9) * 0.05, -1.05 + Math.cos(tt * 0.7) * 0.07, 0.7);
    pill.rotation.set(0.4 + ptr.y * 0.4, 0, -0.9 + tt * 0.25);
    bead.position.set(Math.cos(t * 0.6) * 1.62, Math.sin(t * 0.6) * 1.62, 0);
    orbit.rotation.z = -0.2 + t * 0.02;

    renderer.render(scene, camera);
  }

  // compile before reveal to avoid a hitch
  renderer.compile(scene, camera);
  frame();
  requestAnimationFrame(() => requestAnimationFrame(ready));
}

try { init(); } catch (e) { console.warn('metal scene failed', e); document.documentElement.classList.add('no-webgl'); ready(); }
