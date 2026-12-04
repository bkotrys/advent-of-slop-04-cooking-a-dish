// Deform the printed illustration in its own coordinates. The unaffected vertices
// stay pinned, so the frame and the bench do not move with the witch's arm.
import artwork from './art/jaga.webp';

const vertex = `
attribute vec2 point;
uniform vec4 movement; // time, stir angle, fire boost, raven reaction
uniform float hex;
varying vec2 uv;
varying float glow;
float influence(vec2 p,vec2 center,vec2 extent){
  vec2 d=(p-center)/extent;
  return 1.0-smoothstep(0.14,1.0,dot(d,d));
}
void main(){
  uv=point;
  float t=movement.x;
  float phase=t*2.15+movement.y;
  vec2 p=point;
  float hand=influence(uv,vec2(.593,.430),vec2(.119,.186));
  float spoon=influence(uv,vec2(.634,.556),vec2(.071,.154));
  float arm=max(hand,spoon);
  p+=arm*vec2(.013*sin(phase),.016*cos(phase));
  float head=influence(uv,vec2(.725,.236),vec2(.124,.275));
  p+=head*vec2(.0024*sin(t*1.3),.006*cos(t*1.3));
  float nose=influence(uv,vec2(.76,.226),vec2(.04,.067));
  p.y+=nose*.004*sin(t*2.3);
  float fingers=influence(uv,vec2(.846,.308),vec2(.071,.183));
  p+=fingers*vec2(.004*cos(t*2.0),.009*sin(t*2.0));
  float bird=influence(uv,vec2(.939,.318),vec2(.072,.15));
  p+=bird*vec2(-.018,.039)*max(pow(max(sin(t*.95),0.),14.)*.45,movement.w);
  float steam=influence(uv,vec2(.788,.449),vec2(.077,.179));
  p+=steam*vec2(.008*sin(uv.y*14.+t*2.8),.014*cos(t*2.1));
  float flame=smoothstep(.77,.95,uv.y)*influence(uv,vec2(.714,.951),vec2(.218,.213));
  float flicker=sin(uv.x*113.+t*8.)*.55+cos(uv.x*57.-t*5.2)*.45;
  p+=flame*vec2(.006*flicker,.02*sin(t*5.1+uv.x*61.))*(1.+movement.z);
  float stew=influence(uv,vec2(.729,.656),vec2(.132,.063));
  p+=stew*vec2(.009*sin(phase+uv.x*20.),.006*cos(phase+uv.y*15.));
  float cauldron=influence(uv,vec2(.724,.778),vec2(.175,.211));
  p.y-=cauldron*hex*(.008+.013*abs(sin(t*4.1)));
  glow=flame*(.09+.07*flicker+movement.z*.2)+head*.018*sin(t*5.);
  gl_Position=vec4(p.x*2.-1.,1.-2.*p.y,0.,1.);
}`;
const fragment = `precision mediump float;uniform sampler2D paperTexture;varying vec2 uv;varying float glow;
void main(){vec4 c=texture2D(paperTexture,uv);gl_FragColor=vec4(c.rgb*(1.+glow)+vec3(.13,.053,.008)*glow,1.);}`;

export type Woodcut = (time: number, stir: number, fire: number, raven: number, hex: boolean) => void;
export function animatePrint(canvas: HTMLCanvasElement, repaint: () => void): Woodcut | undefined {
  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  function compile(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
      gl!.deleteShader(shader);
      return;
    }
    return shader;
  }
  const vs = compile(gl.VERTEX_SHADER, vertex),
    fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (!vs || !fs) return;
  const program = gl.createProgram()!;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const cols = 106,
    rows = 52,
    points = new Float32Array((cols + 1) * (rows + 1) * 2),
    faces = new Uint16Array(cols * rows * 6);
  let i = 0,
    j = 0;
  for (let y = 0; y <= rows; y++)
    for (let x = 0; x <= cols; x++) {
      points[i++] = x / cols;
      points[i++] = y / rows;
      if (x < cols && y < rows) {
        const k = y * (cols + 1) + x;
        faces.set([k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1], j);
        j += 6;
      }
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program, 'point');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, faces, gl.STATIC_DRAW);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  const motion = gl.getUniformLocation(program, 'movement'),
    spell = gl.getUniformLocation(program, 'hex');
  const img = new Image();
  let ready = false;
  img.onload = () => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    ready = true;
    repaint();
  };
  img.src = artwork;
  canvas.addEventListener('webglcontextlost', () => {
    ready = false;
    canvas.style.opacity = '0';
  });
  return (t, angle, fire, raven, hex) => {
    if (!ready) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform4f(motion, t, angle, fire, raven);
    gl.uniform1f(spell, Number(hex));
    gl.drawElements(gl.TRIANGLES, faces.length, gl.UNSIGNED_SHORT, 0);
    canvas.style.opacity = '1';
  };
}
