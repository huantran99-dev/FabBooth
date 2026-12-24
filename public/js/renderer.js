// Bộ xử lý ảnh bằng WebGL2: mịn da giữ chi tiết, cân sáng, khử nhiễu, làm nét, lọc màu.
import { FILTERS, NEUTRAL_GAIN } from './effects.js';

const VERT = `#version 300 es
in vec2 p; out vec2 uv; uniform float flipY;
void main(){ uv = p*.5+.5; gl_Position = vec4(p.x, p.y*flipY, 0., 1.); }`;

const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;`;

const COPY = `${HEAD}
uniform sampler2D src; uniform vec4 crop; uniform float mirror;
void main(){ vec2 q = vec2(mix(uv.x, 1.-uv.x, mirror), uv.y); o = vec4(texture(src, crop.xy + q*crop.zw).rgb, 1.); }`;

// Làm mờ song phương: chỉ trộn các điểm có màu gần nhau nên viền mắt, tóc vẫn rõ.
const BILATERAL = `${HEAD}
uniform sampler2D src; uniform vec2 dir;
void main(){
  vec3 c = texture(src, uv).rgb, sum = c; float w = 1.;
  for (int i = 1; i <= 7; i++) {
    float g = exp(-float(i*i)/24.);
    for (int s = -1; s <= 1; s += 2) {
      vec3 t = texture(src, uv + dir*float(i*s)).rgb; vec3 d = t-c;
      float k = g*exp(-dot(d,d)/.018); sum += t*k; w += k;
    }
  }
  o = vec4(sum/w, 1.);
}`;

const GAUSS = `${HEAD}
uniform sampler2D src; uniform vec2 dir;
void main(){
  vec3 sum = vec3(0.); float w = 0.;
  for (int i = -6; i <= 6; i++) { float g = exp(-float(i*i)/14.); sum += texture(src, uv + dir*float(i)).rgb*g; w += g; }
  o = vec4(sum/w, 1.);
}`;

const SKIN = `${HEAD}
uniform sampler2D src; uniform vec3 autoGain;
vec3 lit(vec3 c){ return pow(pow(c, vec3(2.2))*autoGain, vec3(1./2.2)); }
// Nhận vùng da theo sắc độ và độ bão hòa, không theo độ sáng, để đúng với nhiều tông da.
float skinMask(vec3 c){
  float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), d = hi-lo;
  if (d < .002 || c.r < hi) return 0.;
  float hue = 60.*(c.g-c.b)/d, sat = d/hi;
  return smoothstep(-20.,-4.,hue)*(1.-smoothstep(40.,54.,hue))
       * smoothstep(.07,.17,sat)*(1.-smoothstep(.68,.84,sat))*smoothstep(.1,.24,hi);
}
void main(){ o = vec4(vec3(skinMask(lit(texture(src, uv).rgb))), 1.); }`;

const FINAL = `${HEAD}
uniform sampler2D src, soft, wide, skin; uniform vec2 px; uniform vec3 autoGain;
uniform float dim, smoothAmt, bright, rosy, exposure, shadows, contrast, warmth, denoise, clarity;
uniform vec3 fLift, fGamma, fGain; uniform float fSat, fContrast, fGlow, fGrain, fVignette, strength, seed;

float luma(vec3 c){ return dot(c, vec3(.299,.587,.114)); }
vec3 toLin(vec3 c){ return pow(max(c,0.), vec3(2.2)); }
vec3 toGam(vec3 c){ return pow(max(c,0.), vec3(1./2.2)); }
vec3 shoulder(vec3 c){ return mix(c, .8+.2*(1.-exp(-(c-.8)/.2)), step(.8, c)); }

float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }

void main(){
  vec3 raw = texture(src, uv).rgb, base = texture(soft, uv).rgb, far = texture(wide, uv).rgb;

  vec3 sum = raw, box = vec3(0.); float w = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    if (x == 0 && y == 0) continue;
    vec3 t = texture(src, uv + vec2(x,y)*px).rgb, d = t-raw;
    float k = exp(-dot(d,d)/(.012+.012*dim)); sum += t*k; w += k; box += t;
  }
  vec3 fine = sum/w, gap = fine-base;
  // Vùng phẳng được làm mịn mạnh hơn, chỗ có chi tiết thì giữ.
  fine = mix(fine, base, (.6+.25*dim)*exp(-dot(gap,gap)/(.0015+.0045*dim)));
  vec3 c = mix(raw, fine, denoise);

  float mask = texture(skin, uv).r;
  vec3 detail = c-base;
  float edge = smoothstep(.05, .2, length(detail));
  c = base + detail*mix(1., mix(.3, 1., edge), smoothAmt*mask);
  // Làm nét theo độ sáng, bỏ qua chênh lệch nhỏ vì đó thường là nhiễu.
  float hp = luma(raw - box/8.);
  hp = sign(hp)*max(abs(hp)-.006-.014*max(autoGain.g-1., 0.), 0.);
  c += clamp(hp*clarity*2.2, -.12, .12)*(1.-.8*mask*smoothAmt);

  vec3 lin = toLin(c)*autoGain*exp2(exposure*1.4);
  float around = luma(toGam(toLin(far)*autoGain));
  lin *= 1. + shadows*1.1*(1.-smoothstep(.08, .6, around));
  c = shoulder(toGam(lin));

  c += mask*bright*.36*c*(1.-c);
  c += mask*rosy*vec3(.042, -.008, .014);
  c *= vec3(1.+.16*warmth, 1.+.015*warmth, 1.-.16*warmth);
  c = clamp((c-.5)*(1.+contrast*.8)+.5, 0., 1.);

  vec3 f = pow(c, 1./fGamma);
  f = fLift + f*(fGain-fLift);
  f = mix(vec3(luma(f)), f, fSat);
  f = (f-.5)*fContrast+.5;
  vec3 haze = toGam(toLin(far)*autoGain);
  f = 1.-(1.-clamp(f,0.,1.))*(1.-clamp(haze,0.,1.)*haze*fGlow);
  vec2 v = uv-.5;
  f *= 1.-fVignette*smoothstep(.25,.95,dot(v,v)*2.);
  f += (hash(gl_FragCoord.xy+seed)-.5)*fGrain;
  c = mix(c, f, strength);
  o = vec4(clamp(c,0.,1.), 1.);
}`;

export class Renderer {
  constructor(canvas = document.createElement('canvas')) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('webgl2-unavailable');
    this.gl = gl;
    this.programs = {};
    this.targets = {};
    this.#setup();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { this.programs = {}; this.targets = {}; this.#setup(); this.lost = false; });
  }

  #setup() {
    const { gl } = this;
    for (const [name, frag] of Object.entries({ copy: COPY, bilateral: BILATERAL, gauss: GAUSS, skin: SKIN, final: FINAL })) {
      const prog = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]]) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, text);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${gl.getShaderInfoLog(sh)}`);
        gl.attachShader(prog, sh);
      }
      gl.bindAttribLocation(prog, 0, 'p');
      gl.linkProgram(prog);
      const loc = {};
      const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < count; i++) {
        const { name: u } = gl.getActiveUniform(prog, i);
        loc[u] = gl.getUniformLocation(prog, u);
      }
      this.programs[name] = { prog, loc };
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.source = this.#texture();
  }

  #texture() {
    const { gl } = this;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return tex;
  }

  #target(name, w, h) {
    const { gl } = this;
    let t = this.targets[name];
    if (!t) t = this.targets[name] = { tex: this.#texture(), fbo: gl.createFramebuffer(), w: 0, h: 0 };
    if (t.w !== w || t.h !== h) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
      t.w = w; t.h = h;
    }
    return t;
  }

  #pass(name, target, textures, uniforms) {
    const { gl } = this;
    const { prog, loc } = this.programs[name];
    gl.useProgram(prog);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fbo ?? null);
    gl.viewport(0, 0, target?.w ?? this.canvas.width, target?.h ?? this.canvas.height);
    gl.uniform1f(loc.flipY, target ? 1 : -1);
    Object.entries(textures).forEach(([u, tex], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(loc[u], i);
    });
    for (const [u, v] of Object.entries(uniforms)) {
      if (Array.isArray(v)) gl[`uniform${v.length}fv`](loc[u], v);
      else gl.uniform1f(loc[u], v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /**
   * @param source video, ảnh hoặc canvas
   * @param view {x,y,w,h} vùng cắt theo tỉ lệ 0..1, kèm mirror
   */
  render(source, view, params, width, height, autoGain = NEUTRAL_GAIN, seed = 0) {
    if (this.lost) return this.canvas;
    const { gl, canvas } = this;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.source);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

    const full = this.#target('full', width, height);
    this.#pass('copy', full, { src: this.source }, { crop: [view.x, view.y, view.w, view.h], mirror: view.mirror ? 1 : 0 });

    // Lớp làm mịn chỉ cần cỡ nhỏ. Bán kính tỉ lệ với chiều cao ảnh, nên xem trước và ảnh xuất ra giống nhau.
    const hh = Math.max(1, Math.min(420, height >> 1)), hw = Math.max(1, Math.round(hh * width / height));
    const a = this.#target('halfA', hw, hh), b = this.#target('halfB', hw, hh);
    const step = hh / 420;
    let from = full.tex;
    for (let i = 0; i < 2; i++) {
      this.#pass('bilateral', a, { src: from }, { dir: [step / hw, 0] });
      this.#pass('bilateral', b, { src: a.tex }, { dir: [0, step / hh] });
      from = b.tex;
    }

    const sh = 96, sw = Math.max(1, Math.round(sh * width / height));
    const c = this.#target('smallA', sw, sh), d = this.#target('smallB', sw, sh);
    this.#pass('gauss', c, { src: b.tex }, { dir: [1 / sw, 0] });
    this.#pass('gauss', d, { src: c.tex }, { dir: [0, 1 / sh] });

    const gainNow = params.auto ? autoGain : NEUTRAL_GAIN;
    const m = this.#target('skinA', hw, hh), m2 = this.#target('skinB', hw, hh);
    this.#pass('skin', m, { src: b.tex }, { autoGain: gainNow });
    this.#pass('gauss', m2, { src: m.tex }, { dir: [step * 1.4 / hw, 0] });
    this.#pass('gauss', m, { src: m2.tex }, { dir: [0, step * 1.4 / hh] });

    const f = FILTERS.find((x) => x.id === params.filter) ?? FILTERS[0];
    const n = (k) => params[k] / 100;
    // Ảnh thiếu sáng nhiều nhiễu hơn nên khử nhiễu mạnh dần, ảnh đủ sáng thì giữ nguyên chi tiết.
    const dim = Math.min(1, Math.max(0, (gainNow[1] - 1.25) / .4));
    this.#pass('final', null, { src: full.tex, soft: b.tex, wide: d.tex, skin: m.tex }, {
      px: [1 / width, 1 / height], autoGain: gainNow,
      smoothAmt: n('smooth'), bright: n('bright'), rosy: n('rosy'),
      exposure: n('exposure'), shadows: n('shadows'), contrast: n('contrast'), warmth: n('warmth'),
      dim, denoise: n('denoise') * (1 - dim) + Math.min(1, n('denoise') * 4) * dim, clarity: n('clarity'),
      fLift: f.lift, fGamma: f.gamma, fGain: f.gain, fSat: f.sat, fContrast: f.contrast,
      fGlow: f.glow, fGrain: f.grain, fVignette: f.vignette, strength: n('strength'), seed: seed % 997,
    });
    return canvas;
  }
}
