// The live night sea behind the opening film and the day. Real 3D, drawn at the screen's
// own resolution, so it stays sharp on any display and follows the scroll without steps.
// Models come from Blender (assets/sea/models.glb), water from tools/sea/waves.py.
// Inside `world` coordinates are Blender's: x right, y away from the viewer, z up.
import * as T from "./vendor/three.js";

const home = document.getElementById("water"), canvas = document.getElementById("seaCanvas"), root = document.documentElement;
const film = document.getElementById("film"), day = document.getElementById("dia");
const base = JSON.parse(document.getElementById("cfg").textContent).base;
// The same scene stands behind two later sections: the canvas moves to whichever is on screen.
const lit = document.getElementById("sea"), end = document.getElementById("download"); let box = home;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, u) => a + (b - a) * u;
const ss = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const vmix = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const LX = 11.5, LY = 62, LAMP = 13.35, TAU = Math.PI * 2;

// ---- the hours: what the sky, the light and the sea look like
//      hour, sky at the horizon / low / middle / top, sun colour, sun strength, sea, far ridge, near ridge, stars, lamp
const HOURS = [
  [0,    "#124c4b", "#0d3f41", "#062a30", "#03161d", "#cffff0", .55, "#021413", "#0b2b2e", "#051a1c", 1,   1],
  [4.6,  "#124c4b", "#0d3f41", "#062a30", "#03161d", "#cffff0", .55, "#021413", "#0b2b2e", "#051a1c", 1,   1],
  [5.8,  "#c58a80", "#7d6a80", "#40506e", "#1f3350", "#ffc9b0", .7,  "#161f33", "#4c4259", "#2a2a40", .45, .8],
  [7,    "#f7ad80", "#ef9e8c", "#c98d9c", "#7f7296", "#ffd9bd", 1.5, "#2b2038", "#a5647a", "#613c51", 0,   0],
  [9,    "#f4ead0", "#dfe8dd", "#a9d3db", "#64afcd", "#fff2dc", 2.6, "#0f4a5c", "#93b9bd", "#588788", 0,   0],
  [13,   "#dcf2f2", "#b9e8ee", "#7fd2ec", "#45b2df", "#ffffff", 3.1, "#0b6c8c", "#8cc6cb", "#439595", 0,   0],
  [17,   "#f3e6c4", "#d4dfd2", "#93bdd0", "#5b93bd", "#ffe9c4", 2.5, "#1c5a74", "#8fa7af", "#55808a", 0,   0],
  [18,   "#ffc98a", "#f0b08c", "#a98fae", "#5f6fa2", "#ffd39c", 1.9, "#2c3a5e", "#93738e", "#5a4a69", 0,   0],
  [18.6, "#ff9a55", "#e8766a", "#93506f", "#532d5e", "#ffb070", 1.2, "#2a1130", "#6e2d50", "#430f33", .1,  .9],
  [19.4, "#9a4a5c", "#5f355f", "#2f2750", "#141a3a", "#e6b0b0", .6,  "#120d24", "#33203f", "#1d1230", .6,  1],
  [21,   "#0b3350", "#06274a", "#031a3a", "#010e28", "#d6e8ff", .55, "#010b1a", "#0a2038", "#041426", 1,   1],
  [24,   "#072a48", "#04213f", "#021632", "#000c24", "#d6e8ff", .55, "#010916", "#081c33", "#031122", 1,   1],
].map(r => r.map(v => typeof v === "string" ? new T.Color(v) : v));
const now = HOURS[0].map(v => v.isColor ? v.clone() : v);
function atHour(h) {
  let i = 0; while (i < HOURS.length - 2 && h > HOURS[i + 1][0]) i++;
  const a = HOURS[i], b = HOURS[i + 1], u = clamp((h - a[0]) / (b[0] - a[0]));
  now.forEach((v, j) => { if (v.isColor) v.lerpColors(a[j], b[j], u); else now[j] = mix(a[j], b[j], u); });
}

const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.09;
const scene = new T.Scene(), world = new T.Group(); world.rotation.x = -Math.PI / 2; scene.add(world);
const camera = new T.PerspectiveCamera(40, 1, .3, 900);
const G = () => new T.Group(), add = (o, p = world) => { p.add(o); return o; };

// ---- sky
const FOG = { cH: { value: now[1] }, cL: { value: now[2] }, cM: { value: now[3] }, cT: { value: now[4] }, cS: { value: now[5] }, sun: { value: new T.Vector3() }, glow: { value: 0 } };
const SKY = `uniform vec3 cH,cL,cM,cT,cS,sun;uniform float glow;
vec3 skyAt(vec3 d){float h=max(d.y,0.);vec3 c=mix(cH,cL,smoothstep(0.,.09,h));c=mix(c,cM,smoothstep(.06,.27,h));c=mix(c,cT,smoothstep(.2,.55,h));
float s=max(dot(normalize(d),sun),0.);return c+cS*glow*(pow(s,9.)*.16+pow(s,90.)*.32);}`;
const OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
const sky = add(new T.Mesh(new T.SphereGeometry(600, 48, 24), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, uniforms: FOG,
  vertexShader: "varying vec3 d;void main(){d=mat3(modelMatrix)*position;gl_Position=projectionMatrix*viewMatrix*vec4(d+cameraPosition,1.);}",
  fragmentShader: SKY + "varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=skyAt(n);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.004;gl_FragColor=vec4(c,1.);" + OUT + "}"
}))); sky.frustumCulled = false; sky.renderOrder = -10;

let seed = 4; const rnd = (a = 0, b = 1) => { seed = seed * 16807 % 2147483647; return a + (b - a) * seed / 2147483647; };
const starGeo = new T.BufferGeometry(), sp = [], sz = [];
for (let i = 0; i < 700; i++) { sp.push(rnd(-330, 330), 260, rnd(14, 230)); sz.push(rnd() ** 3); }
starGeo.setAttribute("position", new T.Float32BufferAttribute(sp, 3)); starGeo.setAttribute("s", new T.Float32BufferAttribute(sz, 1));
const starU = { a: { value: 1 }, px: { value: 1 }, t: { value: 0 } };
const stars = add(new T.Points(starGeo, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: starU,
  vertexShader: "attribute float s;uniform float px,t;varying float b;void main(){b=(.3+.7*s)*(.75+.25*sin(t*1.4+s*90.));gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=(1.3+2.1*s)*px;}",
  fragmentShader: "uniform float a;varying float b;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.85,1.,.96)*b*a*smoothstep(.5,.1,r),1.);}" }))); stars.frustumCulled = false; stars.renderOrder = -9;

// Rows of hills, light behind dark.
function ridge(y, amp, seed0, i) {
  const n = 700, w = 420, p = [], ix = [], f = (x, s) => Math.sin(x * s + seed0) * .5 + Math.sin(x * s * 2.3 + seed0 * 3.1) * .3 + Math.sin(x * s * 5.1 + seed0 * 1.7) * .14 + Math.sin(x * s * 11.7 + seed0) * .05;
  for (let k = 0; k <= n; k++) { const x = -w + 2 * w * k / n, h = Math.max(.2, amp * (.5 + .55 * f(x, .031))); p.push(x, y, -2, x, y, h); if (k) { const a = 2 * k; ix.push(a - 2, a, a + 1, a - 2, a + 1, a - 1); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix);
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false })); m.material.color = now[i]; m.frustumCulled = false; add(m);
}
ridge(250, 15, 3.1, 8); ridge(215, 8, 9.7, 9);

const tl = new T.TextureLoader(), tex = u => new Promise((ok, no) => tl.load(base + u, ok, undefined, no));
function dot() { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const r = i / 12; g.addColorStop(r, `rgba(255,255,255,${(Math.pow(1 - r, 2.6)).toFixed(4)})`); } x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); }
const DOT = dot();
const halo = (color, size, p, pos = [0, 0, 0], a = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: DOT, color, blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: a })); s.scale.setScalar(size); s.position.set(...pos); return add(s, p); };

// ---- light
const sunL = new T.DirectionalLight(0xffffff, 1); scene.add(sunL, sunL.target);
const hemi = new T.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
const lampL = add(new T.PointLight("#ffb851", 0, 60, 1.4)), lampM = add(new T.PointLight("#ffb851", 0, 40, 1.4)); lampL.position.set(LX - 2.5, LY - 6, LAMP + 1); lampM.position.set(LX - 3, LY - 7, 5);
// Studio windows, only seen as reflections in the glass and the tiles.
function studio() {
  const s = new T.Scene(), gen = new T.PMREMGenerator(renderer), m = (c, k) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide });
  s.add(new T.Mesh(new T.SphereGeometry(30), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;void main(){float h=normalize(d).y;vec3 c=mix(vec3(.012,.09,.085),vec3(.002,.012,.018),smoothstep(0.,.6,h));if(h<0.)c=vec3(.002,.018,.018);gl_FragColor=vec4(c,1.);}" })));
  [[-6.4, 4.4, 5, 1.1, 5.6, "#d8fff0", 9], [6.8, 2.6, 3.4, .9, 6, "#8dffcf", 6], [0, 9, -2, 6, 3, "#bdf7ea", 2.2]].forEach(([x, y, z, w, h, c, k]) => { const p = new T.Mesh(new T.PlaneGeometry(w, h), m(c, k)); p.position.set(x, y, z); p.lookAt(0, 0, 0); s.add(p); });
  return gen.fromScene(s, .012, .1, 60).texture;
}

// ---- water
const RT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), mirror = new T.PerspectiveCamera(), texM = new T.Matrix4();
const seaU = { ...FOG, waves: { value: null }, refl: { value: RT.texture }, texM: { value: texM }, t: { value: 0 }, deep: { value: now[7] }, spec: { value: 1 }, day: { value: 0 }, orb: { value: new T.Vector3() } };
const HEIGHT = `uniform sampler2D waves;uniform float t;
vec3 wv(vec2 p){vec3 a=texture2D(waves,p/19.+vec2(t*.011,t*.006)).xyz,b=texture2D(waves,vec2(-p.y,p.x)/11.3+vec2(-t*.013,t*.012)).xyz;return a*vec3(1.,1.,.62)+vec3(b.y,-b.x,b.z*.38)+vec3(-.5,.5,0.)-vec3(.5,.5,.5);}`;
function seaGrid() { // dense near the viewer, wider rows toward the horizon
  const nx = 200, ny = 240, p = [], ix = [];
  for (let j = 0; j <= ny; j++) { const v = j / ny, y = 1.2 + 640 * Math.pow(v, 4.2) + v * 26, w = 7 + y * 1.55; for (let i = 0; i <= nx; i++) p.push((i / nx * 2 - 1) * w, y, 0); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
}
const sea = add(new T.Mesh(seaGrid(), new T.ShaderMaterial({ uniforms: seaU,
  vertexShader: HEIGHT + `uniform mat4 texM;uniform vec3 orb;varying vec4 uvR;varying vec3 wp;varying vec2 p;varying float ht;
void main(){vec4 q=modelMatrix*vec4(position,1.);p=vec2(q.x,-q.z);float far=length(q.xyz-cameraPosition);float k=.6*exp(-far*.018)*smoothstep(1.2,3.5,far);k*=.35+.65*smoothstep(.8,3.2,length(p-orb.xy));
ht=wv(p).z*2.;q.y+=ht*k;wp=q.xyz;uvR=texM*vec4(q.x,q.y*.25,q.z,1.);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: HEIGHT + SKY + `uniform sampler2D refl;uniform vec3 deep;uniform float spec,day;varying vec4 uvR;varying vec3 wp;varying vec2 p;varying float ht;
void main(){vec3 V=cameraPosition-wp;float far=length(V);V/=far;
vec2 s=(wv(p).xy)*2.1;vec2 f=(texture2D(waves,p/3.7+vec2(t*.031,-t*.022)).xy-.5)*.62+(texture2D(waves,vec2(p.y,-p.x)/1.55+vec2(t*.05,t*.03)).xy-.5)*.22;
float fade=1./(1.+far*.016);s=(s*.95+f*exp(-far*.03))*.52;vec3 N=normalize(vec3(-s.x*fade,1.,s.y*fade));
vec2 uv=uvR.xy/uvR.w;float near=clamp(9./far,0.,1.);vec2 off=vec2(N.x*.075,abs(N.z)*-.02+N.z*.20)*(.30+.70*near);
float lod=mix(1.6,.6,near);vec3 R=vec3(0.);
for(int i=0;i<4;i++){float k=(float(i)-1.5)*.42;vec2 q=uv+off*(1.+k)+vec2(0.,k*.012);q=clamp(q,.002,.998);R+=min(texture2D(refl,q,lod).rgb,vec3(6.));}R*=.25;
float c=max(dot(V,N),0.),F=.022+.978*pow(1.-c,4.6);F=min(F,.80)*(1.-.56*day);
vec3 body=deep*(.75+.55*clamp(ht+.45,0.,1.4))+cL*.045*clamp(ht+.3,0.,1.);
vec3 col=mix(body,R,F);
vec3 H=normalize(V+sun);float nh=max(dot(N,H),0.);float rough=mix(620.,150.,clamp(far/60.,0.,1.));
col+=cS*spec*(pow(nh,rough)*6.+pow(nh,rough*.2)*.05)*(1.-smoothstep(25.,150.,far)*.93);
float haze=smoothstep(60.,330.,far);col=mix(col,mix(cH,col,.45),haze);
gl_FragColor=vec4(col,1.);` + OUT + "}" }))); sea.frustumCulled = false;

function reflect() {
  // A camera mirrored in the surface; only what is above water is drawn into it.
  const p = camera.position, d = new T.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), up = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
  mirror.position.set(p.x, -p.y, p.z); mirror.up.set(-up.x, up.y, -up.z); mirror.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z); mirror.updateMatrixWorld();
  mirror.projectionMatrix.copy(camera.projectionMatrix); mirror.projectionMatrix.elements[9] *= -1; mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
  texM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  sea.visible = false; renderer.clippingPlanes = CLIP; renderer.setRenderTarget(RT); renderer.clear(); renderer.render(scene, mirror); renderer.setRenderTarget(null); renderer.clippingPlanes = NOCLIP; sea.visible = true;
}
const CLIP = [new T.Plane(new T.Vector3(0, 1, 0), .03)], NOCLIP = [];

// ---- the cast
let M = {}, orb, ringU, tiles = [], comp = [], house, lampMat, winMat, moon, beam = G(), beamU, lampGlow, orbGlow, body, face = {}, poke = false, poked = -9, pokeX = 0, hopAt = -9;
const TILE = [[-1.95, -.2, 1.95, .52], [1.75, .3, 2.45, .56], [-1.25, .9, 2.85, .56], [2.25, -.3, 1.35, .52], [-.35, 1.2, 3.3, .54], [.85, 1, 2.95, .6], [2.9, 1.6, 3.2, .62], [3.2, 2, 2, .64], [-1.42, -1.6, .62, .37], [1.55, -1.5, .62, .4], [-2.35, 1.2, .95, .5], [-2.6, 2.4, 3.2, .6], [1.9, 3, 3.9, .6], [4.2, 3.4, 3.6, .62]];
const TILE_P = [[-1.95, -.3, 1.75, .62], [1.85, -.5, 2.05, .58], [-2.65, .7, .95, .72], [2.6, .5, 1.15, .78], [-.95, .9, 2.75, .6], [.75, 1, 3, .66], [-3.7, 1.8, 2.25, .8], [3.75, 1.7, 2.55, .82], [-1.55, -1.5, .72, .46], [1.65, -1.4, .75, .5], [-4.9, 3.4, 1.2, .9], [5.1, 3.2, 1.35, .95], [-2.2, 2.6, 3.9, .8], [2.4, 2.8, 4, .8]];
const ORDER = [8, 9, 2, 3, 0, 1, 10, 11, 4, 5, 6, 7, 12, 13];
const COMP = [["lantern", "#ff9b3d", [-9, 9], [-2.5, 5.4, .62], .5, 0, [-12.6, -21], [-6.4, -21]], ["crescent", "#8a78ff", [10, 12], [2.5, 5.2, .66], .46, .03, [-.1, -20], [1.1, -20]], ["drop", "#5fdcff", [-13, 15], [-4.7, 9.5, .66], .5, .06, [-9.4, -25], [-4.2, -25]], ["buoy", "#4dffb0", [12, 16], [-.6, 10.5, .6], .5, .05, [-6.1, -19], [-1.5, -19]], ["jelly", "#a58cff", [15, 20], [1.4, 8, .8], .44, .08, [6.5, -14], [5.7, -14]], ["planet", "#39dccb", [-16, 22], [-7.4, 14, .8], .55, .1, [-9.8, 2], [-10.1, -12]]];

const shell = (c, k = 1) => new T.MeshStandardMaterial({ color: 0, roughness: .02, metalness: 0, blending: T.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: k, emissive: c });
// Glass that stays cheap: a bright rim plus the studio reflection.
function glass(tint, k, lift = 1) { const m = shell(0, k); m.onBeforeCompile = s => { s.uniforms.tint = { value: new T.Color(tint) }; s.fragmentShader = "uniform vec3 tint;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", `float rim=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));totalEmissiveRadiance+=tint*(.05+pow(rim,3.)*.75)*${lift.toFixed(2)};`); }; m.customProgramCacheKey = () => "g" + tint + lift; return m; }

const paper = m => { m.envMapIntensity = .4; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "float fc=abs(dot(normalize(vViewPosition),normalize(vNormal)));totalEmissiveRadiance*=.16+.84*pow(fc,1.7);"); }; m.customProgramCacheKey = () => "paper"; };

// The jelly's skin, as in the app: dark at the foot, bright at the crown, lit from inside.
function jelly(m, g) {
  g.computeBoundingBox(); const b = g.boundingBox; m.color.set("#35d088"); m.roughness = .3; m.emissive.set("#ffffff"); m.emissiveIntensity = 1; m.envMapIntensity = .55; m.clearcoat = 1; m.clearcoatRoughness = .1;
  m.onBeforeCompile = s => {
    s.vertexShader = "varying float hz;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nhz=mix(-.36,1.32,(position.z-(${b.min.z.toFixed(6)}))/${(b.max.z - b.min.z).toFixed(6)});`);
    s.fragmentShader = "varying float hz;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>", `vec3 foot=vec3(FOOT),mid=vec3(MID),top=vec3(TOP);
vec3 skin=hz<.55?mix(foot,mid,clamp((hz-.02)/.53,0.,1.)):mix(mid,top,clamp((hz-.55)/.85,0.,1.));float fr=1.-abs(dot(normalize(vViewPosition),normalize(vNormal)));
diffuseColor.rgb=skin*.5;totalEmissiveRadiance=skin*(.62+.22*pow(fr,2.5));`.replace("FOOT", lin("#0b7a4b")).replace("MID", lin("#35d088")).replace("TOP", lin("#a8f7cb")));
  };
}
const lin = c => { const k = new T.Color(c); return [k.r, k.g, k.b].map(v => v.toFixed(4)).join(","); };

function cast(gltf, sleeper) {
  const get = n => { const o = gltf.scene.getObjectByName(n); o.removeFromParent(); return o; };
  gltf.scene.traverse(o => { if (o.isMesh) { const m = o.material; if (m.isMeshPhysicalMaterial) { m.transmission = 0; } M[m.name] = m; m.envMapIntensity = 1; } });
  // the sleeper: Sway's jelly mascot, afloat in its own ring
  orb = add(G()); body = add(sleeper.getObjectByName("sleeper"), orb);
  ["body", "cheeks", "shut", "open", "glad", "smile", "grin", "yawn", "sprout", "bloom"].forEach(n => { face[n] = body.getObjectByName(n); });
  for (const n of ["sprout", "bloom"]) { const o = face[n], v = face[n] = add(G(), body); v.position.z = 1.29; o.removeFromParent(); v.add(o); o.position.z -= 1.29; } // they turn at the stem's foot
  body.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name.split(".")[0]; m.envMapIntensity = n === "ink" ? .8 : .3; if (n === "skin") jelly(m, o.geometry); });
  orbGlow = halo("#13c06a", 4.6, orb, [0, .5, .35], .3);
  ringU = { p: { value: 0 } };
  const ring = add(new T.Mesh(new T.PlaneGeometry(3.6, 3.6), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: ringU, vertexShader: "varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float p;varying vec2 q;void main(){float r=length(q),w=fwidth(r),a=atan(q.x,q.y);if(a<0.)a+=6.28319;float e=p*6.28319,d=abs(r-1.26);
float line=(1.-smoothstep(.007-w*.5,.007+w,d))*.32;vec2 c0=vec2(0.,1.26),c1=1.26*vec2(sin(e),cos(e));float seg=a<e?d:min(length(q-c0),length(q-c1));
float arc=1.-smoothstep(.022-w*.5,.022+w,seg);float gl=exp(-seg*13.)*.34;vec3 c=vec3(.10,.42,.29)*line*(1.-arc)+vec3(.07,.92,.45)*(arc*1.35+gl);gl_FragColor=vec4(c,1.);` + OUT + "}" })), orb); ring.rotation.x = Math.PI / 2; ring.position.set(0, .35, .62); ring.scale.setScalar(1.3); ring.renderOrder = 2;
  // tiles
  const proto = [...Array(10)].map((_, i) => get("tile" + i));
  TILE.forEach((p, i) => {
    const o = add(proto[i % 10].clone(true)), ms = []; o.traverse(c => { if (c.isMesh) { const m = c.material = c.material.clone(); m.envMapIntensity = m.name[0] === "t" ? .9 : .5; if (m.name[0] === "t") { m.roughness = .3; m.clearcoat = 1; m.clearcoatRoughness = .06; } ms.push([m, m.emissiveIntensity * (m.name[0] === "t" ? 1.5 : 1.35)]); } });
    tiles.push({ o, ms, i, rt: [rnd(-.45, .45), rnd(-.45, .45), rnd(-.45, .45)], ph: rnd(0, 6.28), t0: .13 + ORDER.indexOf(i) * .0165 });
  });
  // companion lights
  COMP.forEach(c => {
    const o = add(get(c[0])), h = [halo(c[1], 5.2, o, [0, -1.3, 0], .34), halo(c[1], 1.6, o, [0, -1.35, 0], .0)];
    o.traverse(m => { if (!m.isMesh) return; const n = m.material.name; if (n === "dg") m.material = glass("#2f9ec4", 1.1); if (n === "bg") m.material = glass("#1fa874", 1.1); if (n === "jg") m.material = glass("#6a5ae0", 1.1); if (/^(dg|bg|jg)/.test(n)) m.renderOrder = 4; if (n.startsWith("glow")) m.material.emissiveIntensity = 1.5; if (n === "lp") m.material.emissiveIntensity = 1.7; if (n === "ml") m.material.emissiveIntensity = 1; if (n === "lp" || n === "ml" || n === "pl") paper(m.material); });
    comp.push({ o, h, c });
  });
  // lighthouse
  house = add(get("house")); house.position.set(LX, LY, 0); house.traverse(o => { if (!o.isMesh) return; const m = o.material, n = m.name; m.envMapIntensity = .25; if (n === "lm") lampMat = m; if (n === "wn") winMat = m; if (n === "gls") o.material = glass("#5a8f86", .5, .25); if (n === "rk") { m.color.set("#1d2a2c"); m.flatShading = true; } if (n === "w") m.color.set("#e2e6e0"); if (n === "gr") m.color.set("#0b7049"); });
  lampMat.emissive.set("#ffc873"); winMat.emissive.set("#ffc873");
  lampGlow = [halo("#ffb95a", 15, world, [LX, LY - 1.4, LAMP], 0), halo("#ffe2ae", 4.5, world, [LX, LY - 1.6, LAMP], 0)];
  beam.position.set(LX, LY, LAMP); add(beam); beamU = { k: { value: 0 } };
  const cone = new T.CylinderGeometry(.32, 3.6, 48, 64, 1, true); cone.translate(0, -24, 0); cone.rotateZ(Math.PI / 2);
  const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: beamU,
    vertexShader: "varying float x;varying vec3 n,v;void main(){x=position.x/48.;n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}",
    fragmentShader: "uniform float k;varying float x;varying vec3 n,v;void main(){float f=abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(1.,.63,.31)*k*pow(max(1.-abs(x),0.),2.2)*pow(f,2.),1.);" + OUT + "}" });
  [0, Math.PI].forEach(r => { const m = new T.Mesh(cone, bm); m.rotation.z = r; m.renderOrder = 7; beam.add(m); });
  moon = add(new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: 1 } }, vertexShader: "varying vec2 q;void main(){q=position.xy*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform float a;varying vec2 q;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(q),w=fwidth(r);vec2 p=q/(1.+.35*(1.-r*r))*1.9+3.;float m=n(p*1.3)*.55+n(p*2.9)*.27+n(p*6.3)*.12+n(p*13.)*.06;vec3 c=mix(vec3(.40,.55,.53),vec3(.93,1.,.97),smoothstep(.34,.60,m));c*=.80+.20*sqrt(max(0.,1.-r*r));float k=1.-smoothstep(1.-w*1.5,1.,r);gl_FragColor=vec4(c,a*k);` + OUT + "}" }))); moon.rotation.x = Math.PI / 2; moon.renderOrder = -8; moon.halo = halo("#bfeee0", 60, world, [0, 0, 0], .2); moon.halo.renderOrder = -8;
}

// ---- one moment of the shot. f: film 0..1, g: night to morning 0..1, hour: clock time
let lamp = 0;
function pose(f, g, hour, now_) {
  const port = innerWidth / innerHeight < .8, a = ss(.10, .44, f), b = ss(.42, .70, f), c = ss(.66, 1, f); let p, q, lens, sx = 0, sy = 0;
  if (!port) {
    p = vmix(vmix(vmix([0, -9.2, 1.75], [0, -7.4, 1.55], a), [-.4, -11.6, 4.4], b), [1.5, 14, 5.2], c);
    q = vmix(vmix(vmix([0, 0, 1.75], [0, 0, 1.45], a), [1.2, 20, 2.2], b), [6.5, 62, 7], c);
    lens = mix(mix(mix(34, 38, a), 29, b), 40, c); sx = mix(mix(-.23, -.21, a), 0, b);
    p = vmix(p, [0, -6, 3], g); q = vmix(q, [2.5, 62, 6.2], g); lens = mix(lens, 34, g);
  } else {
    p = vmix(vmix(vmix([0, -11.6, 1.9], [0, -9.6, 1.6], a), [0, -10.5, 4.6], b), [6, 12, 5.4], c);
    q = vmix(vmix(vmix([0, 0, 1.5], [0, 0, 1.25], a), [0, 14, 1.2], b), [11, 62, 5.6], c);
    lens = mix(mix(mix(37, 40, a), 30, b), 38, c); sy = mix(mix(-.14, -.12, a), -.05, b);
    p = vmix(p, [0, -6, 3.6], g); q = vmix(q, [2.4, 62, 6.4], g); lens = mix(lens, 40, g); sy = mix(sy, .02, g);
  }
  p[0] += mx * .12; p[2] += my * .05;
  camera.position.set(p[0], p[2], -p[1]); camera.up.set(0, 1, 0); camera.lookAt(q[0], q[2], -q[1]);
  // Blender's lens and shift. A wider window shows more sea instead of cutting the top off.
  const asp = camera.aspect; let hw, hh; if (port) { hh = 18 / lens; hw = hh * asp; } else { hh = 18 / lens * 9 / 16; hw = hh * asp; }
  const X = port ? 0 : sx * 2 * 18 / lens * Math.min(1, asp / 1.6), Y = sy * 2 * 18 / lens, n = camera.near;
  camera.projectionMatrix.makePerspective((X - hw) * n, (X + hw) * n, (Y + hh) * n, (Y - hh) * n, n, camera.far); camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); camera.updateMatrixWorld();

  atHour(hour);
  // sun by day, moon by night
  const sunUp = ss(5.6, 6.8, hour) * (1 - ss(18.6, 19.6, hour)), arc = clamp((hour - 6.2) / 12.7), el = Math.sin(arc * Math.PI) * .95 + .055, az = mix(-.42, -.30, arc);
  const S = FOG.sun.value; if (sunUp > .01) S.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); else S.set(-.235, .22, -.95); S.normalize();
  FOG.glow.value = sunUp; seaU.day.value = sunUp; seaU.spec.value = sunUp > .01 ? sunUp * mix(1.25, .5, clamp(el)) : (.9 * (g > 0 ? ss(19.6, 21, hour) + (hour < 5.6 ? 1 - ss(4.8, 5.6, hour) : 0) : 1));
  sunL.position.set(S.x * 50 - 26 * (sunUp > .5 ? 1 : .6), Math.max(S.y, .25) * 60, sunUp > .3 ? 30 : -30 + 45); sunL.target.position.set(LX, 5, -LY); sunL.color.copy(now[5]); sunL.intensity = now[6] * mix(.55, 1, sunUp);
  hemi.color.copy(now[3]).lerp(now[1], .5); hemi.groundColor.copy(now[7]); hemi.intensity = mix(1.4, 2.1, sunUp);
  scene.environmentIntensity = mix(1, .35, g);
  const nightSky = now[10]; starU.a.value = nightSky; stars.visible = nightSky > .01;
  const mu = g > 0 && hour > 12 ? (port ? [-37, 250, mix(12, 20, ss(19.5, 23.5, hour))] : [mix(6, 2, ss(20, 23.5, hour)), 250, mix(48, 74, ss(19.5, 23.5, hour))]) : port ? [-40, 250, 92] : [-41 - 14 * c, 250, mix(53, 66, a)];
  moon.position.set(...mu); moon.scale.setScalar(port ? 17 : 15); moon.material.uniforms.a.value = nightSky; moon.visible = moon.halo.visible = nightSky > .01; moon.halo.position.set(...mu); moon.halo.material.opacity = .16 * nightSky;
  if (box === end || box === lit && port) moon.visible = moon.halo.visible = false; // it would sit behind the words

  const t = f, k1 = now_, near = g < .4;
  orb.visible = near && t < .9; if (orb.visible) {
    // asleep while the notifications sink; when the ring is full it wakes, blooms and hops
    const done = t > .585; if (done && hopAt < 0) hopAt = k1; if (!done) hopAt = -9;
    if (poke) { poked = k1; poke = false; }
    const since = k1 - poked, wob = since < 3 ? Math.exp(-since * 2.4) * Math.sin(since * 15) : 0, h = k1 - hopAt, hop = done && h < 6 ? Math.abs(Math.sin(h * 4.2)) * Math.exp(-h * .8) : 0;
    const breath = .022 * Math.sin(k1 * TAU / 4), sq = 1 + breath - .17 * wob + .10 * hop, bob = .035 * Math.sin(k1 * .9) + .018 * Math.sin(k1 * 1.7);
    orb.position.set(0, 0, mix(.12, .04, a)); body.position.z = bob + .42 * hop; body.scale.set(1 / Math.sqrt(sq), 1 / Math.sqrt(sq), sq);
    body.rotation.set(.03 * Math.sin(k1 * .7), .045 * Math.sin(k1 * .55 + 1) + .16 * wob * pokeX, .05 * Math.sin(k1 * .4));
    const up = since < 2.4, glad = done || up && since > .5, show = { shut: !glad && !up, open: up && !glad, glad, smile: !glad && !up, yawn: up && !glad, grin: glad, sprout: !done, bloom: done };
    for (const n in show) face[n].visible = show[n];
    const gr = mix(.62, 1, ss(.16, .57, t)); for (const n of ["sprout", "bloom"]) { const o = face[n]; o.scale.setScalar(n === "bloom" ? 1 : gr); o.rotation.set(0, .07 * Math.sin(k1 * 1.3) - .5 * wob * (pokeX || 1), 0); }
    ringU.p.value = Math.max(.045, mix(.05, 1, ss(.16, .58, t))); orbGlow.material.opacity = mix(.2, .34, a) + .03 * Math.sin(k1 * 1.6);
  }
  const P = port ? TILE_P : TILE;
  tiles.forEach(d => {
    const k = ss(d.t0, d.t0 + .135, t); d.o.visible = k < .999 && near; if (!d.o.visible) return;
    const w = P[d.i], x = port ? w[0] * .72 : w[0], lit = 1 - ss(d.t0 - .02, d.t0 + .07, t); d.o.scale.setScalar(w[3]);
    d.o.position.set(x + .05 * Math.sin(k1 * .8 + d.ph * 2), w[1], mix(w[2] + .09 * Math.sin(k1 * 1.1 + d.ph), -1.5, Math.pow(k, 1.5)));
    d.o.rotation.set(d.rt[0] * .5 + k * (d.rt[0] > 0 ? 1 : -1), d.rt[1] * .7 + .14 * Math.sin(k1 * .9 + d.ph) + k * 1.6 * d.rt[1], d.rt[2] - x * .1);
    d.ms.forEach(([m, e]) => { m.emissiveIntensity = e * (.04 + .96 * lit); });
  });
  const gone = g;
  comp.forEach((d, i) => {
    const [, , p0, p1, size, dl, e1, e2] = d.c, k = ss(.40 + dl, .68 + dl, t); d.o.visible = t > .38 && gone < .98; if (!d.o.visible) return;
    const e = port ? e2 : e1, u = ss(.64 + .02 * i, .99, t), sg = mix(size, 1.15, u) * (1 - ss(.3, .98, gone)); d.o.visible = sg > .02;
    d.o.position.set(mix(mix(p0[0], p1[0], k), LX + e[0], u), mix(mix(p0[1], p1[1], k), LY + e[1], u), p1[2] * sg / size + .07 * Math.sin(k1 * .9 + i * 2)); d.o.scale.setScalar(sg);
    d.o.rotation.set(.06 * Math.sin(k1 * .8 + i), .09 * Math.sin(k1 * .7 + i * 1.7), i === 5 ? .25 : 0); d.h[0].material.opacity = .3 * k; d.h[1].material.opacity = .25 * k;
  });
  const on = box === lit ? lamp : ss(.70, .78, t) * (g > 0 ? now[11] : 1), bk = box === lit ? lamp * .5 : ss(.75, .84, t) * (g > 0 ? now[11] * (hour > 12 ? .16 + .3 * ss(19, 21, hour) : 1) : 1);
  lampMat.emissiveIntensity = .1 + 9 * on; winMat.emissiveIntensity = 2.6 * on; lampL.intensity = 120 * on; lampM.intensity = 105 * on; lampGlow[0].material.opacity = .42 * on; lampGlow[1].material.opacity = .8 * on;
  beam.visible = bk > .01; beamU.k.value = .6 * bk; beam.rotation.set(0, .026, mix(.95, -.62, ss(.74, 1.06, t)) + (t >= 1 ? 0 : 0) + .16 * Math.sin(k1 * .22) + (hour > 12 ? .5 : 0));
  // the sea follows the camera
  sea.position.set(p[0], p[1], 0); sea.rotation.z = Math.atan2(-(q[0] - p[0]), q[1] - p[1]); seaU.orb.value.set(orb.visible ? 0 : 1e4, 0, 0); seaU.t.value = starU.t.value = k1;
}

// ---- the page
let W = 0, H = 0, scale = 1, mx = 0, my = 0, tx = 0, ty = 0, S = scrollY, last = 0, raf = 0, seen = true, slow = 0, count = 0, skip = 8, resize = false, lastG = -1, before = null, locked = false;
function size(force) {
  const w = box.clientWidth, h = box.clientHeight; if (!force && w === W && h === H) return; W = w; H = h;
  // As sharp as the screen, up to about 9 million pixels, and never coarser than 0.8 of a page pixel.
  const dpr = Math.max(.8, Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (w * h))) * scale);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; RT.setSize(Math.round(w * dpr * .5), Math.round(h * dpr * .5)); starU.px.value = Math.max(1, dpr);
}
let geo = {}; const measure = () => { const r = e => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.height]; }; geo = { f: r(film), d: r(day) }; };
function place() { // which section holds the canvas now
  const h = innerHeight, on = e => { const r = e.getBoundingClientRect(); return Math.min(r.bottom, h) - Math.max(r.top, 0); };
  const to = [end, lit].find(e => e && on(e) > 0) || home; if (to === box) return;
  box = to; box.prepend(canvas); resize = true; skip = 12; slow = count = 0;
}
function draw(ms) {
  raf = seen ? requestAnimationFrame(draw) : 0; const raw = ms - last; last = ms; const dt = Math.min(.1, raw / 1000 || .016);
  place(); size(resize); resize = false; const y = scrollY; S = Math.abs(y - S) > innerHeight * 6 ? y : S + (y - S) * (1 - Math.exp(-dt * 14)); if (Math.abs(y - S) < .3) S = y;
  mx += (tx - mx) * Math.min(1, dt * 3); my += (ty - my) * Math.min(1, dt * 3);
  if (box !== home) {
    // the night with the lighthouse to light, and the sunrise at the end of the page
    const r = box.getBoundingClientRect(), up = clamp((innerHeight - r.top) / Math.min(r.height, innerHeight * 1.05));
    lamp += ((lit.classList.contains("is-lit") ? 1 : 0) - lamp) * Math.min(1, dt * 2.2);
    pose(1, 1, box === lit ? 21.6 : mix(5.5, 6.85, up * up), ms / 1000); reflect(); renderer.render(scene, camera); pace(raw); return;
  }
  const f = clamp((S - geo.f[0]) / (geo.f[1] - innerHeight)), d = (S - geo.d[0]) / (geo.d[1] - innerHeight), g = clamp((S - geo.d[0] + innerHeight) / innerHeight);
  const st = window.swayDay ? window.swayDay(clamp(d), S) : 7; if (window.swayFilm) window.swayFilm(f);
  if (g !== lastG) { lastG = g; film.style.setProperty("--shade", clamp(1 - g * 2.2)); day.style.setProperty("--shade", clamp(g * 4 - 3)); }
  pose(f, ss(0, 1, g), g <= 0 ? 0 : g < 1 ? mix(4.6, 7, g) : st, ms / 1000); reflect(); renderer.render(scene, camera); pace(raw);
}
function pace(raw) {
  // Slow machine: draw fewer pixels rather than fewer frames. If that does not help
  // (a display or power mode capped at 30 frames), go back to full sharpness for good.
  if (skip > 0) { skip--; return; }
  if (locked || raw < 4 || raw > 400) return;
  slow += raw; if (++count < 40) return;
  const avg = slow / count; slow = count = 0;
  if (before && avg > before[0] * .92) { scale = before[1]; locked = resize = true; return; }
  if (avg > 23 && scale > .55) { before = [avg, scale]; scale = Math.max(.55, scale * (avg > 40 ? .7 : .84)); resize = true; skip = 12; } else before = null;
}
export async function start() {
  const loader = new T.GLTFLoader(); loader.setMeshoptDecoder(T.MeshoptDecoder);
  const [gltf, sleeper, waves] = await Promise.all([loader.loadAsync(base + "sea/models.glb?v=8"), loader.loadAsync(base + "sea/sleeper.glb"), tex("sea/waves.webp")]);
  waves.wrapS = waves.wrapT = T.RepeatWrapping; waves.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); waves.generateMipmaps = true; waves.minFilter = T.LinearMipmapLinearFilter; seaU.waves.value = waves;
  scene.environment = studio(); cast(gltf, sleeper.scene); measure(); size(true);
  comp.forEach(d => { d.o.visible = true; }); for (const n in face) face[n].visible = true; if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  new ResizeObserver(measure).observe(document.body); addEventListener("resize", measure);
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; }, { passive: true });
  // a tap on the sleeper: it wobbles, wakes for a moment and goes back to sleep
  addEventListener("pointerdown", e => {
    if (box !== home || !orb.visible) return; const r = canvas.getBoundingClientRect(), v = new T.Vector3(), at = z => { v.set(0, z, 0).project(camera); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; };
    const c = at(.65), top = at(1.4), k = Math.hypot(top[0] - c[0], top[1] - c[1]) * 1.5; if (Math.hypot(e.clientX - c[0], e.clientY - c[1]) > k) return;
    poke = true; pokeX = clamp((c[0] - e.clientX) / k, -1, 1);
  }, { passive: true });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); seen = false; root.classList.remove("live3d"); root.classList.add("flat"); });
  const inView = new Set(), io = new IntersectionObserver(es => { es.forEach(e => inView[e.isIntersecting ? "add" : "delete"](e.target)); seen = inView.size > 0; if (seen && !raf) { last = performance.now(); skip = 8; raf = requestAnimationFrame(draw); } });
  [home, lit, end].forEach(e => e && io.observe(e));
  S = scrollY; draw(performance.now()); root.classList.add("live3d");
}
