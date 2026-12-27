// Живой фон и символы под курсором.
(()=>{const c=document.querySelector('canvas'),gl=c.getContext('webgl'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(gl){const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(35633,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'));
gl.attachShader(pr,sh(35632,`precision highp float;uniform vec2 r;uniform float t,k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){vec2 px=gl_FragCoord.xy/k,u=px/520.;float T=t*.06;
vec2 w=vec2(fb(u+vec2(T,0)),fb(u+vec2(4.,-T)));float f=fb(u*1.3+w*2.2+vec2(-T*.7,T*.4));
float ridge=pow(max(0.,1.-abs(f-.5)*5.),2.);
vec2 g=fract(px/5.)-.5;float dot_=smoothstep(.34,.1,length(g));
vec3 col=vec3(.023,.023,.035)+vec3(.16,.14,.24)*ridge*.25+vec3(.55,.49,.78)*ridge*dot_*.14;
vec2 q=(px+vec2(t*4.,t*7.))/46.,id=floor(q);vec2 o=vec2(h(id),h(id+3.))*.7+.15;
float star=step(.82,h(id+9.))*smoothstep(.05,.0,length(fract(q)-o))*(.5+.5*sin(t*1.7+h(id)*6.28));
gl_FragColor=vec4(col+vec3(.8,.75,1.)*star*.45,1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,5126,false,0,0);
const R=gl.getUniformLocation(pr,'r'),T=gl.getUniformLocation(pr,'t'),K=gl.getUniformLocation(pr,'k');let last=-99;
const draw=ms=>{if(ms-last>32){last=ms;const k=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*k),H=Math.round(innerHeight*k);
if(c.width!=w||c.height!=H){c.width=w;c.height=H;gl.viewport(0,0,w,H)}gl.uniform1f(K,k);gl.uniform1f(T,ms/1000);gl.drawArrays(4,0,3)}if(!still)requestAnimationFrame(draw)};
requestAnimationFrame(draw)}})();
(()=>{const f=document.getElementById('fx'),g=f.getContext('2d'),S=13;let w,H,cols,rows,heat,on=true,last=0,p=null;
const size=()=>{w=f.clientWidth;H=f.clientHeight;const k=Math.min(devicePixelRatio||1,2);f.width=w*k;f.height=H*k;g.setTransform(k,0,0,k,0,0);cols=Math.ceil(w/S);rows=Math.ceil(H/S);heat=new Float32Array(cols*rows)};
// Пятно неровное: радиус свой в каждую сторону, меняется со временем и от места к месту, края рваные.
const blot=(x,y,power)=>{const T=performance.now()/1000,R=7,a0=Math.floor(x/S),b0=Math.floor(y/S),q=x/97+y/131;
for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){const a=a0+i,b=b0+j;if(a<0||b<0||a>=cols||b>=rows)continue;
const u=Math.atan2(j,i),r=R*(1+.34*Math.sin(2*u+q*2.1+T*.7)+.27*Math.sin(3*u-q*3.3-T*1.1)+.18*Math.sin(5*u+q*5+T*1.6)),d=Math.hypot(i,j)/r;
if(d>=1)continue;const n=Math.sin(a*12.9898+b*78.233)*43758.5453,grain=.55+.6*(n-Math.floor(n))+.12*Math.sin(a*1.7+b*2.3+T*2);
heat[b*cols+a]=Math.max(heat[b*cols+a],(1-d*d)*power*grain)}};
const stamp=(x,y)=>blot(x,y,1.1);
const move=e=>{const r=f.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(y>H||y<0){p=null;return}
if(p){const n=Math.ceil(Math.hypot(x-p[0],y-p[1])/S);for(let i=1;i<=n;i++)stamp(p[0]+(x-p[0])*i/n,p[1]+(y-p[1])*i/n)}else stamp(x,y);p=[x,y]};
addEventListener('pointermove',move,{passive:true});addEventListener('pointerdown',move,{passive:true});addEventListener('pointerup',e=>{if(e.pointerType!='mouse')p=null});addEventListener('pointercancel',()=>p=null);document.documentElement.addEventListener('pointerleave',()=>p=null);addEventListener('resize',size);
new IntersectionObserver(e=>on=e[0].isIntersecting).observe(f);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Пока курсор стоит, пятно остаётся и чуть «дышит»: центр плавает, края меняются.
const hold=T=>blot(p[0]+Math.sin(T*1.3)*11+Math.sin(T*.6)*6,p[1]+Math.cos(T*1.1)*9,.58);
function draw(t){if(on&&t-last>33){last=t;g.clearRect(0,0,w,H);g.textAlign='center';g.textBaseline='middle';g.font='12px ui-monospace,monospace';const T=t/1000;
for(let k=0;k<heat.length;k++)heat[k]*=.94;if(p)hold(T);
for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const k=j*cols+i;
const a=Math.sin(i*.13+T*.35)+Math.sin(j*.17-T*.27)+Math.sin((i+j)*.07+T*.2)+Math.sin((i-j*1.6)*.11);
const amb=(a-1.2)*.34,v=Math.max(amb,heat[k]);if(v<.08)continue;
g.fillStyle=amb>.75&&amb>=heat[k]?'#f0ecff':'#b29cf0';g.globalAlpha=Math.min(1,.12+v*.85);g.fillText(v>.62?'×':v>.45?'o':v>.25?'+':'–',i*S+6,j*S+6)}}
if(!still)requestAnimationFrame(draw)}
size();requestAnimationFrame(draw)})();
// Шапка темнеет, когда страницу прокрутили.
(()=>{const bar=document.querySelector('.bar'),set=()=>bar.classList.toggle('on',scrollY>8);addEventListener('scroll',set,{passive:true});set()})();
