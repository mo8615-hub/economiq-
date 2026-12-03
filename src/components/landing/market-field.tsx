'use client';
import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * "Market field": two luminous particle ribbons that cross like supply and demand curves, with an
 * equilibrium point glowing where they meet. The surface breathes with simplex-like noise and leans
 * toward the pointer. Particle count scales down on small screens.
 */
const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPixelRatio;
  attribute float aSeed;
  attribute float aCurve;
  varying float vAlpha;
  varying float vCurve;

  vec3 hash3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453)*2.0-1.0; }
  float noise(vec3 p){
    vec3 i=floor(p); vec3 f=fract(p); vec3 u=f*f*(3.0-2.0*f);
    return mix(mix(mix(dot(hash3(i),f),dot(hash3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
                   mix(dot(hash3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(hash3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
               mix(mix(dot(hash3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(hash3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
                   mix(dot(hash3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(hash3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);
  }

  void main(){
    vec3 p = position;
    float n = noise(vec3(p.x*0.35, p.y*0.35, uTime*0.12 + aSeed));
    p.z += n * 0.9;
    p.y += sin(uTime*0.6 + p.x*0.8 + aSeed*6.0) * 0.06;
    // lean toward pointer
    vec2 d = uPointer * vec2(4.0, 2.4) - p.xy;
    float pull = exp(-dot(d,d)*0.35);
    p.z += pull * 0.9;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(1.6, 3.4, fract(aSeed*7.13)) + pull*3.0;
    gl_PointSize = size * uPixelRatio * (6.0 / -mv.z);
    vAlpha = smoothstep(9.0, 2.0, -mv.z) * (0.35 + 0.65*fract(aSeed*3.7)) + pull*0.4;
    vCurve = aCurve;
  }
`;

const fragment = /* glsl */ `
  varying float vAlpha;
  varying float vCurve;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.0, d);
    vec3 demand = vec3(0.61, 0.52, 1.0);   // violet
    vec3 supply = vec3(0.13, 0.83, 0.93);  // cyan
    vec3 dust   = vec3(0.75, 0.78, 0.9);
    vec3 col = vCurve < 0.5 ? demand : (vCurve < 1.5 ? supply : dust);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

function Ribbons({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const pointer = useRef(new THREE.Vector2());
  const target = useRef(new THREE.Vector2());
  const { gl } = useThree();

  const geom = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    const curve = new Float32Array(count);
    const rand = mulberry32(0x9ec0); // seeded: same field every render, keeps render pure
    for (let i = 0; i < count; i++) {
      const r = rand();
      const kind = r < 0.42 ? 0 : r < 0.84 ? 1 : 2;
      const x = (rand() * 2 - 1) * 4.2;
      const spread = (rand() - 0.5) * (kind === 2 ? 5 : 0.55);
      // Demand slopes down, supply slopes up, dust fills the field.
      const y = kind === 0 ? -0.55 * x + spread * 0.6 : kind === 1 ? 0.55 * x + spread * 0.6 : spread;
      pos.set([x, y, (rand() - 0.5) * (kind === 2 ? 3 : 0.7)], i * 3);
      seed[i] = rand();
      curve[i] = kind;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setAttribute('aCurve', new THREE.BufferAttribute(curve, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPointer: { value: new THREE.Vector2() }, uPixelRatio: { value: Math.min(gl.getPixelRatio(), 1.75) } }),
    [gl],
  );

  useFrame((state, delta) => {
    target.current.set(state.pointer.x, state.pointer.y);
    pointer.current.lerp(target.current, 1 - Math.pow(0.02, delta));
    if (mat.current) {
      mat.current.uniforms.uTime.value += delta;
      mat.current.uniforms.uPointer.value.copy(pointer.current);
    }
    state.camera.position.x = pointer.current.x * 0.5;
    state.camera.position.y = pointer.current.y * 0.3;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <points geometry={geom}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

export default function MarketField({ active = true }: { active?: boolean }) {
  const small = typeof window !== 'undefined' && window.innerWidth < 768;
  return (
    <Canvas
      camera={{ position: [0, 0, 5.5], fov: 50 }}
      dpr={[1, small ? 1.5 : 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      frameloop={active ? 'always' : 'never'}
      aria-hidden
    >
      <Ribbons count={small ? 5000 : 11000} />
    </Canvas>
  );
}

/** Small deterministic PRNG (mulberry32). */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
