// حارة سباحة من فوق: الكلام الكبير مرسوم على أرضية الحمام وبينكسر مع المية، والسكرول هو العوم.
const cv=document.getElementById('pool'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const secs=[...document.querySelectorAll('main section')],still=matchMedia('(prefers-reduced-motion:reduce)').matches;

const FS=`precision highp float;
uniform vec2 R;uniform float T,Y,S,D,E,V,B;uniform sampler2D A0,A1;uniform vec4 P[8];
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float wave(vec2 p){
  vec2 q=p*.0052;float h=0.,a=1.;
  for(int i=0;i<4;i++){q+=vec2(sin(q.y*1.3+T*.5),cos(q.x*1.1-T*.42))*.45;h+=a*sin(q.x*1.7+q.y*1.2+T*.7);q=mat2(1.35,1.02,-1.02,1.35)*q;a*=.5;}
  h*=1.+V*.9;
  for(int i=0;i<8;i++){float t=T-P[i].z;if(P[i].w>0.&&t<3.2){float d=distance(p,P[i].xy),r=t*170.;h+=P[i].w*exp(-pow((d-r)/30.,2.))*sin((d-r)*.13)*exp(-t*1.3)*5.;}}
  return h;}
// خطوط الشمس على القاع: حواف رفيعة من نويز متلوي
float caus(vec2 p){
  p*=.0088;float c=0.;
  for(int i=0;i<3;i++){vec2 w=p+vec2(noise(p*1.3+T*.23),noise(p*1.3+7.-T*.2))*1.5;float n=abs(noise(w*1.15+float(i)*9.+T*.12)*2.-1.);c+=pow(1.-n,9.)*(1.-float(i)*.25);p=mat2(.8,.6,-.6,.8)*p*1.45+3.1;}
  return c;}
vec4 mark(vec2 w){float i=floor(w.y/S);vec2 u=vec2((w.x-0.)/(R.x-D),fract(w.y/S));if(u.x<0.||u.x>1.)return vec4(0);
  if(i==B)return texture2D(A0,u);if(i==B+1.)return texture2D(A1,u);return vec4(0);}
void main(){
  vec2 s=vec2(gl_FragCoord.x/E,R.y-gl_FragCoord.y/E),w=vec2(s.x,s.y+Y);
  float edge=R.x-D,mob=step(D,1.);vec3 c;
  if(w.x>edge&&D>1.){ // حافة الحمام: بلاط حجر
    vec2 g=vec2(w.x-edge,w.y);float cop=step(g.x,46.);
    float tw=mix(300.,92.,cop);vec2 t=vec2(cop>.5?g.x/46.:(g.x-46.)/300.,g.y/tw),f=abs(fract(t)-.5);
    c=vec3(.815,.842,.848)+(hash(floor(t)+cop*31.)-.5)*.028+(noise(w*.9)-.5)*.03+(noise(w*.035)-.5)*.035;
    vec2 px=vec2(cop>.5?46.:300.,tw);float j=max(smoothstep(.5-1.5/px.x,.5-.4/px.x,f.x),smoothstep(.5-1.5/px.y,.5-.4/px.y,f.y));
    c*=1.-j*.075;c+=cop*.045;c*=.86+.14*smoothstep(0.,5.,g.x);
    c+=smoothstep(200.,0.,g.x)*caus(w*1.1)*.014;
  }else{
    float e=2.5,h=wave(w);vec2 n=vec2(wave(w+vec2(e,0))-h,wave(w+vec2(0,e))-h)/e;
    vec2 r=w+n*(mob>.5?150.:235.);
    vec2 t=r/26.,id=floor(t),f=abs(fract(t)-.5);
    vec3 fl=mix(vec3(.24,.66,.76),vec3(.36,.76,.83),hash(id))*(.96+.08*hash(id+9.));
    float lx=edge*.1,lane=(1.-mob)*step(abs(floor(r.x/26.)-floor(lx/26.)-1.),1.);
    fl=mix(fl,vec3(.03,.14,.24)*(.85+.4*hash(id)),lane);
    vec4 m=mark(r);fl=fl*(1.-m.a)+m.rgb*(.93+.09*hash(id));
    float gr=smoothstep(.435,.485,max(f.x,f.y));fl=mix(fl,fl*.82+.05,gr*(1.-.75*m.a));
    float k=caus(r+n*160.);
    float deep=mob*smoothstep(.39,.53,fract(w.y/S))*smoothstep(1.,.9,fract(w.y/S));
    // ضل الحافة على القاع
    float sh=D>1.?smoothstep(edge-74.,edge-44.,r.x+r.y*.0):0.;
    float rx=mob>.5?15.:edge*.235; // حبل الحارة
    float rs=smoothstep(17.,7.,abs(r.x-rx+34.));
    fl*=1.-.36*sh-.3*rs*(1.-sh);
    c=fl*vec3(.62,.86,.93)+k*vec3(.22,.27,.25)*(1.-sh*.85)*(1.-.75*deep)*(1.-.5*m.a);
    c=mix(c,vec3(.02,.24,.34),.13+.6*deep);
    vec3 N=normalize(vec3(-n*34.,1.));c+=pow(max(dot(N,normalize(vec3(-.42,-.5,.76))),0.),90.)*.34*(1.-.8*deep);
    c+=(N.x+N.y)*.05;
    // العوامات
    float wy=w.y*1.06+n.y*16.,dx=(w.x-rx-n.x*60.-sin(w.y*.006+T*.6)*3.5),cell=fract(wy/19.)-.5,nr=floor(wy/19.);
    float body=max(abs(dx)-10.5+cell*cell*22.,(abs(cell)-.44)*19.);
    float red=step(5.,mod(nr,10.));vec3 fc=mix(vec3(.93,.95,.95),vec3(.80,.16,.09),red);
    float lit=clamp(1.-pow((dx+3.5)/13.,2.),0.,1.);fc*=.42+.66*lit;fc*=.8+.2*sin((dx)*1.6+1.);fc+=pow(lit,18.)*.3;
    c=mix(c,vec3(.12,.2,.24),smoothstep(1.2,0.,abs(dx)-1.5)*(1.-.4*deep));
    c=mix(c,fc*(1.-.45*deep),smoothstep(.8,-.4,body));
    if(D>1.)c*=1.-.4*smoothstep(edge-9.,edge,w.x);
  }
  c*=mix(1.,.82,mob*smoothstep(130.,0.,s.y));
  gl_FragColor=vec4(pow(c,vec3(.96)),1.);}`;

function start(){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(p,'a'),2,gl.FLOAT,false,0,0);
  const u={};for(const k of ['R','T','Y','S','D','E','V','B','A0','A1','P'])u[k]=gl.getUniformLocation(p,k);
  gl.uniform1i(u.A0,0);gl.uniform1i(u.A1,1);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  let W,H,S,D,E,last=scrollY,vel=0,queued=0,di=0,lx=0,ly=0,scale=1;const drops=new Float32Array(32),t0=performance.now(),now=()=>still?4:(performance.now()-t0)/1000;
  const tex=secs.map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));for(const [k,v] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t});
  const imgs={};
  function floor(i){
    const mob=D<1,w=W-D,c=document.createElement('canvas'),k=Math.min(devicePixelRatio,1.5),g=c.getContext('2d'),s=secs[i];c.width=w*k;c.height=S*k;g.scale(k,k);
    const x0=mob?46:w*.29,x1=w-(mob?w*.06:w*.09),cx=(x0+x1)/2,cy=S*(mob?.29:.52),mw=x1-x0,mh=S*(mob?.34:.66);
    if(s.dataset.floor){
      const L=s.dataset.floor.split('|');g.font='800 100px Alexandria';g.textAlign='center';g.textBaseline='middle';
      const z=Math.min(100*mw/Math.max(...L.map(l=>g.measureText(l).width)),mh/L.length/1.3);g.font=`800 ${z}px Alexandria`;g.fillStyle='#062c44';
      g.direction=/^[+\d]/.test(L[0])?'ltr':'rtl';L.forEach((l,j)=>g.fillText(l,cx,cy+(j-(L.length-1)/2)*z*(L[0]>'0'&&L[0]<'9'?1.12:1.3)));
    }else{
      const N=s.dataset.img.split(','),gap=mw*.04,iw=Math.min((mw-gap*(N.length-1))/N.length,mh*9/16),ih=iw*16/9,x=cx-(iw*N.length+gap*(N.length-1))/2;
      N.forEach((n,j)=>{const m=imgs[n]??=Object.assign(new Image(),{src:`m/${n}.webp`});if(!m.complete){m.onload=()=>{floor(i);ask()};return}
        const X=x+j*(iw+gap),Yy=cy-ih/2;g.fillStyle='#f2f7f8';g.fillRect(X-6,Yy-6,iw+12,ih+12);if(m.naturalWidth)g.drawImage(m,X,Yy,iw,ih)});
    }
    gl.bindTexture(gl.TEXTURE_2D,tex[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
  }
  function size(){W=innerWidth;H=cv.clientHeight;S=secs[0].offsetHeight;D=W>760?W*.38:0;fit();secs.forEach((_,i)=>floor(i));ask()}
  function fit(){E=Math.min(devicePixelRatio,1.5)*scale;cv.width=W*E;cv.height=H*E;E=cv.width/W;gl.viewport(0,0,cv.width,cv.height)}
  function drop(x,y,a){drops.set([x,y,now(),a],di);di=(di+4)%32}
  let ft=0,fn=0,pt=0;
  function draw(t){
    queued=0;const y=scrollY,v=Math.min(Math.abs(y-last)/60,1);vel+=(v-vel)*.08;last=y;
    const b=Math.max(0,Math.floor((y-60)/S));
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex[b]||tex[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex[Math.min(b+1,tex.length-1)]);
    gl.uniform2f(u.R,W,H);gl.uniform1f(u.T,now());gl.uniform1f(u.Y,y);gl.uniform1f(u.S,S);gl.uniform1f(u.D,D);gl.uniform1f(u.E,E);gl.uniform1f(u.V,still?0:vel);gl.uniform1f(u.B,b);gl.uniform4fv(u.P,drops);
    gl.drawArrays(gl.TRIANGLES,0,3);
    // جهاز ضعيف؟ قلل الدقة بدل ما يقطّع
    if(pt&&t-pt<200){ft+=t-pt;if(++fn===40){if(ft/40>24&&scale>.45){scale*=.8;fit()}ft=fn=0}}pt=t;
    if(!still)ask();
  }
  const ask=()=>{if(!queued&&!document.hidden)queued=requestAnimationFrame(draw)};
  addEventListener('scroll',ask,{passive:true});document.addEventListener('visibilitychange',()=>{queued=0;pt=0;ask()});
  let rw=0,rh=0;const rs=()=>{const h=secs[0].offsetHeight;if(innerWidth!==rw||h!==rh){rw=innerWidth;rh=h;size()}};addEventListener('resize',rs);
  addEventListener('pointermove',e=>{if(still||Math.hypot(e.clientX-lx,e.clientY-ly)<70)return;lx=e.clientX;ly=e.clientY;drop(lx,ly+scrollY,.55)},{passive:true});
  addEventListener('pointerdown',e=>{if(!still)drop(e.clientX,e.clientY+scrollY,1.5)},{passive:true});
  cv.addEventListener('webglcontextlost',()=>cv.remove());
  document.fonts.load('800 100px Alexandria','عمرو2').then(rs,rs);
}
if(gl)try{start()}catch(e){console.error(e);cv.remove()}else cv.remove();
