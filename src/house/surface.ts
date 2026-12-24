// What things are made of. Each patch names a material, and the shader draws its grain, weave or shine from the
// surface position in metres, so there are no texture files to load. Used by rooms with `rich` set (see kit.ts).

export const MATS = ['paint', 'plaster', 'wood', 'cloth', 'knit', 'skin', 'hair', 'leather', 'metal', 'ceramic', 'plastic', 'paper', 'eye'] as const;
export type Mat = (typeof MATS)[number];

/** Shared by the rooms and by Zeeshan's own figure. Needs vSurf (metres along, metres across, material), vPos and vN. */
export const SURFACE = /* glsl */ `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vno(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ return vno(p) * .55 + vno(p * 2.1 + 7.3) * .3 + vno(p * 4.3 + 3.1) * .15; }

float sH, sGloss, sSpec, sSheen, sMetal, sSkin;
/** Pattern of one material: colour in and out, height in metres, and how it shines. */
void surface(vec3 q, inout vec3 c){
  vec2 p = q.xy; float id = floor(q.z + .5);
  float px = max(length(dFdx(p)), length(dFdy(p)));
  #define SEE(size) (1. - smoothstep(.13, .34, px / (size)))
  sH = 0.; sGloss = 30.; sSpec = .05; sSheen = 0.; sMetal = 0.; sSkin = 0.;
  if (id < .5) { sSpec = .06; sGloss = 38.; c *= .97 + .06 * fbm(p * 7.); }
  else if (id < 1.5) { float n = fbm(p * 5.); c *= .98 + .04 * n; sH = (fbm(p * 26.) * SEE(.04)) * .0022; sSpec = .02; sGloss = 10.; }
  else if (id < 2.5) {
    // rings pulled long, with pores on top
    float bend = fbm(vec2(p.x * 1.1, p.y * 4.5));
    float ring = .5 + .5 * sin((p.y * 34. + bend * 9.) * 2.2);
    float fine = vno(vec2(p.x * 7., p.y * 190.)) * SEE(.011) + .5 * (1. - SEE(.011));
    float broad = fbm(vec2(p.x * .8, p.y * 6.) + 11.);
    c *= mix(vec3(.70, .64, .60), vec3(1.14, 1.12, 1.08), clamp(.18 + .42 * ring * SEE(.05) + .28 * fine + .34 * broad, 0., 1.));
    sH = (ring * .5 + fine) * .0005; sSpec = .09; sGloss = 26.;
  }
  else if (id < 3.5) {
    // pressed wool: a little cloudy, with short fibres and a soft edge
    float w = sin(p.x * 1500.) * sin(p.y * 1500.) * SEE(.0042);
    float f = vno(p * vec2(330., 330.)) * SEE(.004) + vno(p * 120.) * SEE(.01) * .8;
    c *= .90 + .10 * fbm(p * 11.) + .07 * f + .03 * w;
    sH = f * .0009 + w * .0003; sSpec = .015; sGloss = 8.; sSheen = .55;
  }
  else if (id < 4.5) {
    // knitted: columns of small slanted stitches
    float col = p.x / .0165, k = fract(col) - .5;
    float row = fract(p.y / .013 + abs(k) * 1.5);
    float st = (1. - smoothstep(.30, .5, abs(k))) * (.35 + .65 * smoothstep(0., .35, row) * (1. - smoothstep(.72, 1., row)));
    float see = SEE(.013);
    c *= mix(.94, .72 + .38 * st, see) * (.95 + .1 * fbm(p * 9.));
    sH = st * .0032 * see; sSpec = .015; sGloss = 8.; sSheen = .5;
  }
  else if (id < 5.5) { sSkin = 1.; c *= .975 + .05 * fbm(p * 24.); sH = vno(p * 420.) * SEE(.004) * .00018; sSpec = .1; sGloss = 16.; }
  else if (id < 6.5) {
    float s = vno(vec2(p.x * 520., p.y * 9.)) * SEE(.0035) + vno(vec2(p.x * 190., p.y * 6. + 4.)) * SEE(.009) + vno(vec2(p.x * 70., p.y * 4. + 9.)) * SEE(.02);
    c *= .62 + .30 * s; sH = s * .0011; sSpec = .16; sGloss = 20.;
  }
  else if (id < 7.5) { c *= .93 + .12 * fbm(p * 40.); sH = vno(p * 260.) * SEE(.006) * .0004; sSpec = .16; sGloss = 34.; }
  else if (id < 8.5) { sMetal = 1.; sSpec = .7; sGloss = 46.; c *= .94 + .1 * fbm(p * 30.); }
  else if (id < 9.5) { sSpec = .34; sGloss = 90.; c *= .96 + .07 * fbm(p * 14.); }
  else if (id < 10.5) { sSpec = .17; sGloss = 60.; sH = vno(p * 520.) * SEE(.003) * .00012; }
  else if (id < 11.5) { c *= .97 + .05 * fbm(p * 60.); sSpec = .015; sGloss = 8.; }
  else { sSpec = .035; sGloss = 240.; sSheen = 1.; }
}
/** Tilts the normal by a height, from the way it changes on screen. */
vec3 bump(vec3 P, vec3 N, float h){
  vec3 a = dFdx(P), b = dFdy(P); vec3 r1 = cross(b, N), r2 = cross(N, a); float det = dot(a, r1);
  return normalize(abs(det) * N - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2) + 1e-9 * N);
}
/** Colour of a surface under light L (lamp, daylight, screens), which was worked out without its grain. */
vec3 shade(vec3 tint, vec3 L, vec3 light, vec3 N0, vec3 P, float open){
  vec3 V = normalize(cameraPosition - P);
  vec3 c = tint; surface(vSurf, c);
  vec3 N = bump(P, N0, sH);
  vec3 toLamp = normalize(uLampP - P), toSun = normalize(uSun);
  float a = L.r * uLamp, d = L.g * uDay;
  vec3 K = normalize(toLamp * a + normalize(toSun + vec3(0., 0., .6)) * d + N0 * .12);
  float relief = 1. + 1.1 * (dot(N, K) - dot(N0, K));
  float nv = clamp(dot(N, V), 0., 1.);
  vec3 lum = light * clamp(relief, .3, 1.7);
  // skin lets some red through where it turns away from the light
  lum *= mix(vec3(1.), mix(vec3(1.16, .92, .84), vec3(1.02, 1., .98), clamp(dot(N0, K) * .9 + .25, 0., 1.)), sSkin);
  vec3 warm = mix(vec3(1.), c / max(.08, dot(c, vec3(.333))), .16 * exp(-2. * (a + d)));
  vec3 o = c * lum * warm * (1. - .72 * sMetal);
  o += c * light * sSheen * pow(1. - nv, 3.);
  vec3 F = mix(vec3(sSpec), c * 1.2, sMetal); F += (1. - F) * pow(1. - nv, 5.) * (1. - sSheen) * min(1., sGloss / 40.) * .5;
  float norm = (sGloss + 6.) * .055;
  float sl = pow(max(dot(N, normalize(toLamp + V)), 0.), sGloss) * norm, ss = pow(max(dot(N, normalize(toSun + V)), 0.), sGloss) * norm;
  o += F * open * (vec3(1.3, .93, .56) * sl * min(a, 1.1) + vec3(1.06, 1., .93) * ss * min(d, 1.4) * .7);
  // the open front of the room is a large soft light, and shiny things pick it up
  vec3 R = reflect(-V, N);
  float front = smoothstep(-.1, .95, R.z) * smoothstep(-.75, .5, R.y), side = smoothstep(.2, .9, R.y) * .4;
  o += F * open * (front + side) * (vec3(1.06, 1., .93) * min(d, 1.) * .8 + vec3(1.3, .93, .56) * min(a, 1.) * .35) * min(1., sGloss / 30.);
  return o;
}`;
