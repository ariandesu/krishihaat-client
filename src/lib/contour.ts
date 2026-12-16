/** Field contours: drifting terrace lines with floating gold grains, drawn with plain WebGL. */
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT =
  "#extension GL_OES_standard_derivatives : enable\nprecision highp float;uniform vec2 R;uniform float T,X,D;" +
  "float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}" +
  "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}" +
  "float grain(vec2 q,float s,float z){q/=s;q+=vec2(T*.018,T*.03)*z;vec2 i=floor(q),f=fract(q)-.5;float r=h(i+z*7.);vec2 o=vec2(h(i+3.1)-.5,h(i+8.7)-.5)*.7;o+=.06*vec2(sin(T*.6+r*6.3),cos(T*.5+r*9.));return step(.55,r)*smoothstep(2.6/s,.6/s,length(f-o))*(.55+.45*sin(T*1.3+r*20.));}" +
  "void main(){vec2 q=gl_FragCoord.xy/D;vec2 S=R/D;float y=1.-q.y/S.y;vec2 p=vec2(q.x,q.y*1.35)/430.;p+=.35*vec2(n(p*.8+T*.012),n(p*.8+9.-T*.010));" +
  "float v=(n(p+vec2(T*.010,0.))*.72+n(p*2.1+4.)*.28)*13.;float w=fwidth(v);float a=1.-smoothstep(.0,1.35,abs(fract(v)-.5)/w);float gold=step(3.5,mod(floor(v),5.));" +
  "float m=smoothstep(1.02,.2,y)*mix(.26,.9,smoothstep(.10,.42,abs(q.x/S.x-.5)));vec3 z=mix(vec3(.40,.74,.52)*.50,vec3(1.,.86,.56)*.62,gold)*a*m;" +
  "vec2 e=(q-vec2(X*S.x,S.y))/vec2(max(S.x*.55,420.),S.y*.85);z+=vec3(.16,.42,.26)*.75*exp(-2.6*dot(e,e));" +
  "z+=vec3(1.,.86,.56)*(grain(q,170.,1.)+.7*grain(q+60.,110.,1.6))*smoothstep(1.,.45,y);" +
  "z=clamp(z,0.,1.);gl_FragColor=vec4(z,max(z.r,max(z.g,z.b)));}";

/** Starts drawing on the canvas and returns a function that stops it. If WebGL is missing, the CSS still image stays. */
export function startContour(canvas: HTMLCanvasElement, centre: number): () => void {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl || !gl.getExtension('OES_standard_derivatives')) return () => {};

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return () => {};
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const size = uniform('R'), time = uniform('T'), x = uniform('X'), density = uniform('D');

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  let visible = false;

  const draw = (now: number) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.round(canvas.clientWidth * ratio), height = Math.round(canvas.clientHeight * ratio);
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    gl.viewport(0, 0, width, height);
    gl.uniform2f(size, width, height);
    gl.uniform1f(time, 20 + now / 1000);
    gl.uniform1f(x, centre / 100);
    gl.uniform1f(density, ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (now: number) => { draw(still ? 0 : now); frame = visible && !still ? requestAnimationFrame(loop) : 0; };
  const wake = () => { if (visible && !frame) frame = requestAnimationFrame(loop); };

  const seen = new IntersectionObserver((entries) => { visible = entries.at(-1)?.isIntersecting ?? false; wake(); });
  const resized = new ResizeObserver(() => { if (still) wake(); });
  const stop = () => { cancelAnimationFrame(frame); frame = 0; visible = false; seen.disconnect(); resized.disconnect(); canvas.classList.remove('kh-on'); };
  canvas.addEventListener('webglcontextlost', stop, { once: true });
  seen.observe(canvas);
  resized.observe(canvas);
  canvas.classList.add('kh-on');
  return () => { canvas.removeEventListener('webglcontextlost', stop); stop(); };
}
