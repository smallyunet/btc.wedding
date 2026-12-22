// Expand wires into triangles so their physical width is independent of driver line limits.
function makeRenderer(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });
  if (!gl) throw Error("Canvas fallback");
  const program = gl.createProgram();
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    `
 attribute vec3 pos;
 attribute vec4 color;
 attribute vec2 props;
 uniform float time, size, kind, wave, phase;
 uniform vec2 pointer;
 varying vec4 tint;
 void main(){
 vec3 p=pos;
 float t=time,a=atan(p.y,p.x+0.0001);
 if(kind==1. && props.y>0.){
 float o=props.y*2.4+phase;
 vec2 dir=vec2(cos(o),sin(o));
 float x=dot(p.xy,dir),y=dot(p.xy,vec2(-dir.y,dir.x));
 float h=length(vec2(y,p.z));
 float theta=t*(.035+props.y*.007),d=sign(y);
 p.xy+=dir*(x*(cos(theta)-1.)-h*d*sin(theta));
 float m=cos(theta)+x*sin(theta)*d/max(h,0.01);
 p.y+=dir.x*y*(m-1.);p.x-=dir.y*y*(m-1.);p.z*=m;
 }
 if(length(p.xy)<432.){
 p.xy*=1.+.016*sin(.54*t+a*2.)*(kind==3.?0.:1.);
 if(kind==2.)p.xy*=.95+.09*sin(.48*t+length(pos.xy)*.005);
 vec2 rot=pointer*.19+vec2(.074*sin(.32*t),.07*cos(.23*t));
 float rx=p.x*cos(rot.x)+p.z*sin(rot.x);
 p.z=p.z*cos(rot.x)-p.x*sin(rot.x);p.x=rx;
 float ry=p.y*cos(rot.y)+p.z*sin(rot.y);
 p.z=p.z*cos(rot.y)-p.y*sin(rot.y);p.y=ry;
 }
 float flash=pow(max(0.,cos(a-.36*t+phase)),14.);
 float vow=wave<0.?0.:pow(max(0.,cos(a+1.570796-wave*6.283185)),55.)*sin(wave*3.14159);
 float light=(.88+.42*flash+.14*cos(6.*a+.8*t)+.001*p.z+vow*4.);
 if(kind==1.)light*=1.4;
 if(kind==3.)light+=2.2*flash;
 gl_Position=vec4(p.x/500.,-p.y/500.,-p.z/600.,1.);
 gl_PointSize=max(1.,props.x*size*.00165);
 tint=vec4(color.rgb*color.a*light,color.a);
 }`,
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision mediump float;varying vec4 tint; uniform float points;
 void main(){float v=1.;if(points>0.)v=1.-smoothstep(.18,.52,length(gl_PointCoord-.5));gl_FragColor=tint*v;}`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let [key, count, offset] of [
    ["pos", 3, 0],
    ["color", 4, 3],
    ["props", 2, 7],
  ]) {
    let a = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, count, gl.FLOAT, false, 36, offset * 4);
  }
  const loc = Object.fromEntries(
    ["time", "size", "kind", "wave", "phase", "pointer", "points"].map((k) => [
      k,
      gl.getUniformLocation(program, k),
    ]),
  );
  const uniform = (k, v) => gl.uniform1f(loc[k], v);
  let count = 0,
    total = 0,
    solid = false;
  function upload(g, seed) {
    const vertices = new Float32Array(
      (g.paths.reduce((sum, l) => sum + 6 * (l.points.length - 1), 0) +
        g.dots.length) *
        9,
    );
    let idx = 0;
    function write(x, y, z, col, a, r = 0, d = 0) {
      vertices[idx++] = x;
      vertices[idx++] = y;
      vertices[idx++] = z;
      vertices[idx++] = col[0] / 255;
      vertices[idx++] = col[1] / 255;
      vertices[idx++] = col[2] / 255;
      vertices[idx++] = a;
      vertices[idx++] = r;
      vertices[idx++] = d;
    }
    for (const l of g.paths) {
      let col = colour(g.id, l.hue),
        p = l.points;
      for (let i = 1; i < p.length; i++) {
        const a = p[i - 1],
          b = p[i],
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          s = (0.5 * l.width) / Math.max(0.01, sqrt(dx * dx + dy * dy)),
          x = -dy * s,
          y = dx * s;
        function corner(v, f) {
          write(v[0] + x * f, v[1] + y * f, v[2], col, l.alpha * v[3]);
        }
        corner(a, -1);
        corner(b, -1);
        corner(a, 1);
        corner(a, 1);
        corner(b, -1);
        corner(b, 1);
      }
    }
    count = idx / 9;
    solid = g.id === 4;
    for (let [x, y, z, r, a, h, d] of g.dots)
      write(x, y, z, colour(g.id, h), a, r, d);
    total = idx / 9;
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    uniform("phase", ((seed % 999) / 999) * tau);
    uniform("kind", g.id);
  }
  function paint(t, x, y, wave) {
    let size = canvas.width;
    gl.viewport(0, 0, size, size);
    uniform("size", size);
    uniform("time", t);
    uniform("wave", wave);
    gl.uniform2f(loc.pointer, x, y);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (solid) {
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
    } else {
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
    }
    uniform("points", 0);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    uniform("points", 1);
    gl.drawArrays(gl.POINTS, count, total - count);
  }
  return { upload, paint };
}
