import{t as e}from"./gsap.B-kaMygS.js";import{r as t}from"./icon-animations.BhTrlkqx.js";var n=[359,390],r=[260,600],i={desktop:[-86.7,2.8],mobile:[-74.5,-47.2]},a=[562.55,175.1],o=[569,162],s=`#version 300 es
precision highp float;
in vec2 point;
uniform float pose, arm, sway, thumb;
uniform vec2 shift;
uniform vec4 fingers;
out vec2 uv;
const vec2 size = vec2(791.1, 689.1), pivot = vec2(${n}), wrist = vec2(${r});
vec2 turn(vec2 p, vec2 center, float amount) {
  float a = radians(11.31) * amount;
  vec2 d = p - center;
  return center + vec2(d.x * cos(a) - d.y * sin(a), d.x * sin(a) + d.y * cos(a));
}
float near(vec2 p, vec2 tip, vec2 reach) { vec2 d = (p - tip) / reach; return exp(-dot(d, d)); }
void main() {
  uv = point;
  vec2 p = point * size;
  // Дві жорсткі частини, як у справжньої руки: долоня з телефоном і передпліччя. З'єднані в зап'ястку, тому нічого не стискається
  vec2 palm = turn(p, pivot, pose) + shift * pose;
  vec2 joint = turn(wrist, pivot, pose) + shift * pose;
  vec2 forearm = joint + turn(p, wrist, arm * 0.4) - wrist;
  float weight = smoothstep(-80.0, 120.0, dot(p - wrist, vec2(0.78, -0.62)));
  vec2 moved = mix(forearm, palm, weight) + vec2(0.0, sway);
  moved += vec2(-9.0, -5.0) * thumb * near(p, vec2(345.0, 60.0), vec2(70.0, 130.0));
  float grip = fingers.x * near(p, vec2(700.0, 25.0), vec2(95.0, 50.0)) + fingers.y * near(p, vec2(765.0, 150.0), vec2(95.0, 45.0))
    + fingers.z * near(p, vec2(760.0, 268.0), vec2(95.0, 45.0)) + fingers.w * near(p, vec2(765.0, 395.0), vec2(95.0, 50.0));
  moved += vec2(9.0, -3.0) * grip;
  vec2 screen = (moved / size + 0.2) / 1.4;
  gl_Position = vec4(screen.x * 2.0 - 1.0, 1.0 - screen.y * 2.0, 0.0, 1.0);
}`;function c(e,t,n){let r=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0});if(!r)return null;let i=r.createProgram();for(let[e,t]of[[r.VERTEX_SHADER,s],[r.FRAGMENT_SHADER,`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D picture;
uniform float edge;
out vec4 color;
void main() {
  if (uv.x > edge) discard;
  color = texture(picture, uv);
}`]]){let n=r.createShader(e);r.shaderSource(n,t),r.compileShader(n),r.attachShader(i,n)}if(r.linkProgram(i),!r.getProgramParameter(i,r.LINK_STATUS))return null;r.useProgram(i);let a=[];for(let e=0;e<42;e++)for(let t=0;t<48;t++){let[n,r,i,o]=[t/48,(t+1)/48,e/42,(e+1)/42];a.push(n,i,r,i,n,o,r,i,r,o,n,o)}r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array(a),r.STATIC_DRAW);let o=r.getAttribLocation(i,`point`);r.enableVertexAttribArray(o),r.vertexAttribPointer(o,2,r.FLOAT,!1,0,0),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.bindTexture(r.TEXTURE_2D,r.createTexture()),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t),r.generateMipmap(r.TEXTURE_2D),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE);let c=e=>r.getUniformLocation(i,e),l={pose:c(`pose`),arm:c(`arm`),sway:c(`sway`),shift:c(`shift`),thumb:c(`thumb`),fingers:c(`fingers`)};return r.uniform1f(c(`edge`),n),(t,n)=>{let i=Math.min(window.devicePixelRatio,2),o=Math.round(e.clientWidth*i),s=Math.round(e.clientHeight*i);(e.width!==o||e.height!==s)&&(e.width=o,e.height=s,r.viewport(0,0,o,s)),r.clear(r.COLOR_BUFFER_BIT),r.uniform1f(l.pose,t.pose),r.uniform1f(l.arm,t.arm),r.uniform1f(l.sway,t.sway),r.uniform2f(l.shift,n[0],n[1]),r.uniform1f(l.thumb,t.thumb),r.uniform4f(l.fingers,t.f0,t.f1,t.f2,t.f3),r.drawArrays(r.TRIANGLES,0,a.length/2)}}e.matchMedia().add(`(prefers-reduced-motion: no-preference)`,()=>{let n=document.querySelector(`.hero`),r=e.timeline(),i=(e,r)=>t(n.querySelector(e),r,!1);n.classList.add(`ready`),e.set(`.hero .start`,{"--drawn":`0%`});let a=(t,i,a,o,s)=>{let c=[...n.querySelectorAll(t)],l=c.map(e=>getComputedStyle(e).opacity);e.set(c,{opacity:0,force3D:!1,...i});let u=`scale`in i?{scale:1}:`yPercent`in i?{yPercent:0}:{};r.to(c,{opacity:e=>l[e],...u,duration:a,stagger:o,ease:`power2.out`,force3D:!1,clearProps:`opacity,transform`},s)};a(`.word`,{yPercent:22},.8,.12,.1),a(`.description, .info .button`,{yPercent:20},.7,.12,.6),a(`.features, .motto, .tag`,{},.7,.12,.8),a(`.star, .crown`,{scale:.6},.7,.15,1),a(`.intro`,{},.5,0,1.2),a(`.start-label, .start-date`,{},.6,.25,1.7),r.add(i(`.arrow`,2.2),1.4).add(i(`.scribble`,2.4),1.5).to(`.hero .start`,{"--drawn":`100%`,duration:.8,ease:`sine.inOut`},2.45)});var l=document.querySelector(`.hero .phone`),u=l.querySelector(`video`),d=document.querySelector(`.hero .play`),f=matchMedia(`(prefers-reduced-motion: reduce)`).matches,p=f?null:function(t){let r=e=>t.querySelector(e),s=r(`.hand`),l=[r(`.hand-live`),r(`.hand-live-front`)],u=[{element:r(`.phone`),at:a,turns:!0},{element:r(`.phone-shadow`),at:a,turns:!0},{element:r(`.play`),at:o,turns:!1}],d={pose:0,arm:0,sway:0,thumb:0,f0:0,f1:0,f2:0,f3:0},f,p,m,h=!1,g=()=>{if(!h)return;let e=window.innerWidth<768?i.mobile:i.desktop;f.forEach(t=>t(d,e));let t=s.clientWidth/791.1,r=11.31*d.pose*Math.PI/180;u.forEach(({element:i,at:a,turns:o})=>{let s=a[0]-n[0],c=a[1]-n[1],l=n[0]+s*Math.cos(r)-c*Math.sin(r)+e[0]*d.pose-a[0],u=n[1]+s*Math.sin(r)+c*Math.cos(r)+e[1]*d.pose+d.sway-a[1];i.style.translate=`${l*t}px ${u*t}px`,o&&(i.style.rotate=`${11.31*d.pose}deg`)})},_=e=>{if(h=e,t.classList.toggle(`hand-moves`,e),e)return g();u.forEach(({element:e})=>[`translate`,`rotate`].forEach(t=>e.style.removeProperty(t)))};window.addEventListener(`resize`,g);let v=()=>(p?.kill(),m?.kill(),p=e.timeline({onUpdate:g})),y=e=>{e.to(d,{thumb:1,duration:.3,ease:`sine.out`},.08).to(d,{thumb:0,duration:.4,ease:`power2.inOut`},.6),[`f0`,`f1`,`f2`,`f3`].forEach((t,n)=>{e.to(d,{[t]:1,duration:.28,ease:`sine.out`},.1+n*.06).to(d,{[t]:0,duration:.38,ease:`power2.inOut`},.5+n*.08)})};return{raise(){if(!s.complete||!s.naturalWidth||(f??=[c(l[0],s,2),c(l[1],s,.502)]).some(e=>!e))return;_(!0);let t=v();t.to(d,{pose:`-=0.08`,duration:.2,ease:`sine.inOut`},0).to(d,{pose:1.04,duration:.75,ease:`power2.inOut`},.2).to(d,{pose:1,duration:.45,ease:`sine.inOut`},.95).to(d,{arm:1,duration:1.05,ease:`power2.inOut`},.35),y(t),t.call(()=>{m=e.to(d,{sway:3,duration:2.2,ease:`sine.inOut`,yoyo:!0,repeat:-1,onUpdate:g})})},lower(){if(!h)return;let e=v();e.to(d,{sway:0,duration:.4,ease:`sine.out`},0).to(d,{pose:-.03,duration:.85,ease:`power2.inOut`},.1).to(d,{pose:0,duration:.4,ease:`sine.inOut`},.95).to(d,{arm:0,duration:1.1,ease:`power2.inOut`},.25),y(e),e.call(()=>_(!1))}}}(document.querySelector(`.hero`)),m=700,h=!1,g=()=>{let e=h||!u.muted&&!u.paused;d.classList.toggle(`is-hidden`,e),d.setAttribute(`aria-label`,(e?d.dataset.closeLabel:d.dataset.playLabel)??``)},_=()=>{h=!1,u.muted=!0,u.loop=!0,u.src.endsWith(u.dataset.video)?u.src=u.dataset.preview:u.currentTime=0,f||u.play().catch(()=>{}),p?.lower(),g()},v=()=>{u.muted=!1,u.loop=!1,u.play().then(()=>{h=!1,g()}).catch(()=>setTimeout(_,p?2500:0))},y=()=>{if(!h){if(u.muted){if(h=!0,u.pause(),u.autoplay=!1,u.src=u.dataset.video,!p)return v();g(),p.raise(),setTimeout(v,m)}else _()}};f&&(u.autoplay=!1,u.pause()),l.addEventListener(`click`,y),d.addEventListener(`click`,y),u.addEventListener(`play`,g),u.addEventListener(`pause`,g),u.addEventListener(`ended`,_);