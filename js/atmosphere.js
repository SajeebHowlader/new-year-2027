// Three WebGL layers: the sky (moon, stars, mist, snow field), the fog that carries you between sections, and the snowfall.
const Air = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NOISE = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}`;
  function layer(id, vs, fs, alpha) {
    const c = document.getElementById(id), gl = c.getContext('webgl', { alpha, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, 'precision highp float;' + fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(id, gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.enableVertexAttribArray(0);
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); }
    return { c, gl, u, size(k) { c.width = Math.max(1, innerWidth * k | 0); c.height = Math.max(1, innerHeight * k | 0); gl.viewport(0, 0, c.width, c.height); } };
  }
  const QUAD = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}', quad = l => { l.gl.bufferData(l.gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), l.gl.STATIC_DRAW); l.gl.vertexAttribPointer(0, 2, l.gl.FLOAT, false, 0, 0); };

  const sky = layer('sky', QUAD, NOISE + `uniform vec2 res,par;uniform float t,ground;uniform vec3 moon,boom;
  void main(){ vec2 q=(gl_FragCoord.xy-.5*res)/res.y; float y=gl_FragCoord.y/res.y;
    vec3 top=vec3(.027,.043,.098),mid=vec3(.067,.110,.239),low=vec3(.118,.165,.290);
    vec3 c=mix(low,mid,smoothstep(.02,.48,y)); c=mix(c,top,smoothstep(.42,1.,y));
    vec2 s=q-par*.012; for(int k=0;k<2;k++){ vec2 g=s*(k==0?46.:85.); vec2 i=floor(g),f=fract(g)-.5; float r=h(i+float(k)*31.); if(r>.90){ f+=(vec2(h(i+3.),h(i+9.))-.5)*.6; float tw=.62+.38*sin(t*(.8+r*2.)+r*400.); c+=smoothstep(.13,.0,length(f))*tw*(r-.88)*8.*mix(vec3(.75,.86,1.),vec3(1.,.93,.8),h(i+5.))*smoothstep(.34,.75,y); } }
    vec2 m=q-moon.xy-par*.02; float d=length(m)/moon.z;
    vec2 cp=vec2(q.x*1.3+t*.012,q.y*3.4-t*.003); float cl=fbm(cp+fbm(cp*1.4+t*.01)*1.2); cl=smoothstep(.42,.95,cl)*smoothstep(.30,.60,y);
    float face=smoothstep(1.,.975,d); vec2 mp=m/moon.z; float sea=smoothstep(.36,.72,fbm(mp*1.9+11.)); vec3 lit=vec3(1.,.955,.84)*(1.-.30*sea-.07*fbm(mp*9.))*(1.-.22*pow(min(d,1.),4.));
    c*=1.-face; c+=lit*face*.96; c+=vec3(1.,.87,.62)*(exp(-max(d-1.,0.)*2.6)*.34+exp(-max(d-1.,0.)*.75)*.13)*(1.-face);
    c=mix(c,vec3(.30,.37,.55)+vec3(.55,.47,.32)*exp(-d*.9),cl*.42*(1.-.65*face));
    c+=boom*(.05+.09*exp(-abs(y-.55)*3.));
    float hz=.46; if(ground>.0){ float dy=hz-y; float mist=exp(-abs(dy)*9.); c=mix(c,vec3(.24,.31,.49),mist*.62*ground);
      if(dy>0.){ vec2 gp=vec2(q.x/(dy+.03),1./(dy+.03)); float dr=fbm(gp*vec2(.9,.6)+3.); vec3 sn=mix(vec3(.23,.30,.48),vec3(.105,.145,.275),smoothstep(0.,.46,dy)); sn*=.80+.42*dr; sn+=vec3(.5,.42,.28)*exp(-abs(q.x-moon.x)*3.)*.18; c=mix(c,sn,smoothstep(0.,.10,dy)*ground); } }
    c+=(h(gl_FragCoord.xy+fract(t))-.5)/200.; gl_FragColor=vec4(c,1.); }`, false);
  const fog = layer('fog', QUAD, NOISE + `uniform vec2 res;uniform float t,k;
  void main(){ vec2 q=gl_FragCoord.xy/res.y; float y=gl_FragCoord.y/res.y; vec2 w=vec2(fbm(q*1.7+vec2(t*.06,0.)),fbm(q*1.7+vec2(5.,-t*.05)));
    float a=fbm(q*vec2(1.5,2.2)+w*1.6+vec2(-t*.10-k*1.3,t*.02)), b=fbm(q*vec2(3.,4.4)-w*1.2+vec2(-t*.17-k*2.2,4.)); float f=a*.68+b*.32;
    float e=1.05-k*1.45; float o=smoothstep(e-.12,e+.42,f+.12*(1.-y)); o=max(o,smoothstep(.86,1.,k));
    o+=.17*smoothstep(.38,.8,f)*(1.-k)*(.35+.9*smoothstep(.75,.0,y)); o=min(o,1.);
    vec3 c=mix(vec3(.15,.20,.345),vec3(.60,.68,.84),smoothstep(.25,.78,f)*(.55+.45*(1.-abs(y-.5)))); gl_FragColor=vec4(c*o,o); }`, true);
  const snow = layer('air', `attribute vec4 a;uniform vec2 res;uniform vec3 par;uniform float t,dpr,heavy;varying float al;
  void main(){ float z=.35+fract(a.z-par.z*.22)*3.2; float sp=.10+.07*a.w; vec2 b=vec2(a.x+t*.012+par.x*.02+sin(t*.5+a.w*40.)*.012/1.,a.y-t*sp*.42);
    vec2 w=(fract(b)-.5)*vec2(4.4*max(res.x/res.y,.62),4.4); vec2 p=w/z; p.x+=sin(t*(.6+a.w)+a.x*60.)*.018/z; p-=vec2(par.x,-par.y)*.05/z;
    gl_Position=vec4(p.x*2.*res.y/res.x,p.y*2.,0.,1.); gl_PointSize=min((4.2+6.*a.w)*(1.+.35*heavy)*dpr*(res.y/dpr/760.)/z,40.*dpr); al=smoothstep(.35,.60,z)*mix(.30,.95,smoothstep(3.5,.9,z))*mix(1.,.45,smoothstep(1.,.5,z)); al=min(1.,al*(1.+.45*heavy)); }`,
  'varying float al;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,r)*al;gl_FragColor=vec4(vec3(.93,.96,1.)*a,a);}', true);
  if (sky) quad(sky); if (fog) quad(fog); let flakes = 0, dpr = 1;
  if (snow) { const g = snow.gl, a = new Float32Array(2600 * 4).map(() => Math.random()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); }
  function resize() { dpr = Math.min(devicePixelRatio || 1, 2); sky?.size(Math.min(dpr, 1.25)); fog?.size(.3); snow?.size(dpr); flakes = innerWidth < 700 ? 750 : 1400; }
  // s: {moon:[x,y,r] in px, ground, boom:[r,g,b], k, parX, parY, travel}
  function draw(time, s) {
    const t = calm ? 12 + time * .15 : time, H = innerHeight, W = innerWidth;
    if (sky && s.k < .995 && !s.covered) { const { gl, u, c } = sky; gl.uniform2f(u.res, c.width, c.height); gl.uniform1f(u.t, t); gl.uniform2f(u.par, s.parX, -s.parY); gl.uniform1f(u.ground, s.ground); gl.uniform3f(u.moon, (s.moon[0] - W / 2) / H, (H / 2 - s.moon[1]) / H, s.moon[2] / H); gl.uniform3fv(u.boom, s.boom); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (fog) { const { gl, u, c } = fog; gl.uniform2f(u.res, c.width, c.height); gl.uniform1f(u.t, t); gl.uniform1f(u.k, s.k); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    if (snow) { const { gl, u, c } = snow; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(u.res, c.width, c.height); gl.uniform3f(u.par, s.parX, s.parY, s.travel); gl.uniform1f(u.t, t); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.heavy, s.heavy || 0); gl.drawArrays(gl.POINTS, 0, flakes * (s.heavy ? 1.8 : 1) | 0); }
  }
  return { resize, draw, calm };
})();
