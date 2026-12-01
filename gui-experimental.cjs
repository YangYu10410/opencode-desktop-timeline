"use strict";Object.defineProperties(exports,{__esModule:{value:!0},[Symbol.toStringTag]:{value:"Module"}});const c=require("solid-js/web"),M=require("@opencode/plugin/gui"),u=require("solid-js");var Q=c.template("<div class=oc-state>"),X=c.template("<div class=oc-rail><div class=oc-ticks></div><div class=oc-card>"),ee=c.template("<div class=oc-tick>"),te=c.template("<button class=oc-item><span class=oc-label></span><span class=oc-mark>");const ne=`
.oc-rail {
  position: fixed;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2147483000;
  display: flex;
  align-items: center;
  color: var(--v2-text-text-base, currentColor);
  font: inherit;
}
.oc-ticks {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.64em;
  padding: 0.7em 0;
  transition: opacity .12s ease;
}
.oc-tick {
  width: 10px;
  height: 2px;
  border-radius: 1px;
  background: color-mix(in srgb, currentColor 22%, transparent);
  transition: width .15s ease, background .15s ease;
}
.oc-tick.is-active {
  width: 18px;
  background: var(--v2-icon-icon-accent, var(--oc-accent, #4d6bfe));
}
.oc-rail:hover .oc-ticks { opacity: 0; pointer-events: none; }
.oc-card {
  position: absolute;
  right: 0;
  top: 50%;
  width: 23.5em;
  max-height: 58vh;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 0.7em;
  border-radius: 1em;
  background: var(--v2-background-bg-base, var(--oc-bg, Canvas));
  color: var(--v2-text-text-base, CanvasText);
  box-shadow: var(--v2-elevation-floating, var(--v2-elevation-raised, 0 14px 44px rgba(15,15,20,.16))),
              0 0 0 1px var(--v2-border-border-base, transparent);
  scrollbar-color: var(--v2-text-text-muted, #888) transparent;
  transform: translate(10px, -50%);
  opacity: 0;
  pointer-events: none;
  transition: opacity .16s ease, transform .16s ease;
}
[data-color-scheme="dark"] .oc-card {
  background: var(--v2-background-bg-layer-01, var(--v2-background-bg-base, var(--oc-bg, Canvas)));
}
.oc-rail:hover .oc-card {
  opacity: 1;
  pointer-events: auto;
  transform: translate(0, -50%);
}
.oc-item {
  display: flex;
  align-items: center;
  gap: 0.7em;
  width: 100%;
  padding: 0.5em 0.64em;
  border: 0;
  border-radius: 0.57em;
  background: transparent;
  color: inherit;
  opacity: .55;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.oc-item:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
.oc-item.is-active { opacity: 1; color: var(--v2-icon-icon-accent, var(--oc-accent, #4d6bfe)); }
.oc-label {
  flex: 1;
  min-width: 0;
  font-size: .96em;
  line-height: 1.45;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.oc-mark {
  flex: none;
  width: 11px;
  height: 2px;
  border-radius: 1px;
  background: color-mix(in srgb, currentColor 25%, transparent);
}
.oc-item.is-active .oc-mark {
  width: 16px;
  background: var(--v2-icon-icon-accent, var(--oc-accent, #4d6bfe));
}
.oc-state {
  padding: 0.2em 0.64em 0.5em;
  font-size: .82em;
  line-height: 1.4;
  opacity: .55;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
`;function oe(){const h=M.usePlugin(),[q,y]=u.createSignal(),[F,O]=u.createSignal(window.innerHeight);let b=!1;const p=()=>h.sessions.current(),Y=200,P=10,k=new Map,[R,E]=u.createSignal(0),x=e=>{let n=k.get(e);return n||(n={nodes:new Map,complete:!1,loading:!1,pages:0,error:!1,gen:0},k.set(e,n)),n},j=u.createMemo(()=>{const e=p(),n=e?h.servers.get(e.server.id)?.data:void 0;if(!e||!n)return[];const o=n.session.get(e.id)?.revert?.messageID;return n.session.message.list(e.id).filter(r=>r.type==="user"&&(!o||r.id<o))}),m=u.createMemo(()=>{R();const e=p();if(!e)return[];const n=h.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,o=new Map,r=k.get(e.id);if(r)for(const[t,s]of r.nodes)o.set(t,s);for(const t of j())o.set(t.id,t);return[...o.values()].filter(t=>!n||t.id<n).sort((t,s)=>t.id<s.id?-1:t.id>s.id?1:0)}),w=e=>{for(let n=e.parentElement;n;n=n.parentElement)if(/(auto|scroll)/.test(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight)return n},A=u.createMemo(()=>{const e=m().length;if(e<2)return{gap:"0.64em",scale:1};const n=Math.max(120,Math.min(F()*.62,640)-24),o=Math.min(10,Math.max(2,(n-e*2)/(e-1))),r=e*2+(e-1)*o;return{gap:`${o}px`,scale:r>n?n/r:1}}),$=()=>{const e=m();if(!e.length)return;const n=document.querySelector("[data-message-id]"),r=((n&&w(n))?.getBoundingClientRect().top??0)+100;let t;for(const i of document.querySelectorAll("[data-message-id]")){if(i.getBoundingClientRect().top>r)break;t=i.getAttribute("data-message-id")||t}if(!t)return e[0].id;const s=e.filter(i=>i.id<=t);return s.length?s[s.length-1].id:e[0].id},B=()=>{const e=document.querySelector("[data-message-id]");(e&&w(e))?.dispatchEvent(new WheelEvent("wheel",{deltaY:-1,bubbles:!0}))},I=e=>{const n=e.getBoundingClientRect().top;let o=0;for(const r of e.querySelectorAll("*")){const t=getComputedStyle(r).position;if(t!=="sticky"&&t!=="fixed")continue;const s=r.getBoundingClientRect().bottom-n;s>o&&(o=s)}return o},_=e=>{const n=w(e);if(!n){e.scrollIntoView({block:"start",behavior:"auto"});return}const o=I(n),r=()=>{const t=e.getBoundingClientRect().top-n.getBoundingClientRect().top;n.scrollTop+=t-o};r(),r(),setTimeout(()=>{if(!e.isConnected)return;const t=e.getBoundingClientRect().top-n.getBoundingClientRect().top;Math.abs(t-o)>2&&r()},180)},S=()=>new Promise(e=>requestAnimationFrame(()=>e())),D=e=>{const n=w(e);if(!n)return;const o=I(n),r=e.getBoundingClientRect().top-n.getBoundingClientRect().top-o;Math.abs(r)>.5&&(n.scrollTop+=r)},U=async(e,n)=>{const o=performance.now();let r=0,t=-1,s=Number.NaN;for(;performance.now()-o<1e3;){const i=document.getElementById("message-"+n),a=e.scrollHeight,d=i?.getBoundingClientRect().top??Number.NaN;if(i&&a===t&&Math.abs(d-s)<.5?r++:r=0,t=a,s=d,r>=3&&i)return i;await S()}return document.getElementById("message-"+n)??void 0},G=(e,n)=>e.getBoundingClientRect().top-n.getBoundingClientRect().top+n.scrollTop,V=e=>{const n=m(),o=new Map;for(const r of document.querySelectorAll("[data-message-id]")){const t=n.findIndex(i=>i.id===r.getAttribute("data-message-id"));if(t<0)continue;const s=G(r,e);s<(o.get(t)??1/0)&&o.set(t,s)}return[...o].map(([r,t])=>({index:r,top:t})).sort((r,t)=>r.index-t.index)},J=e=>{const n=document.querySelector("[data-message-id]"),o=n&&w(n);if(!o)return!1;const t=m().findIndex(f=>f.id===e);if(t<0)return!1;const s=V(o);if(!s.length)return!1;const i=I(o),a=Math.max(64,o.clientHeight-i-40),d=s[0],l=s[s.length-1],g=o.scrollTop;if(d.index<=t&&t<=l.index)return o.scrollBy({top:-a}),o.scrollTop!==g;if(s.length>=2&&l.index!==d.index){const f=(l.top-d.top)/(l.index-d.index);if(f>0){const v=o.scrollHeight-o.clientHeight,T=d.top+(t-d.index)*f;return o.scrollTop=Math.min(v,Math.max(0,T-i)),o.scrollTop!==g}}return o.scrollBy({top:t<d.index?-a:a}),o.scrollTop!==g},H=async e=>{y(e),b=!0;const n=document.getElementById("message-"+e);if(n){_(n);return}B(),await new Promise(o=>setTimeout(o,50));for(let o=0;o<8;o++){const r=document.getElementById("message-"+e);if(r){_(r);return}if(!J(e))return;await new Promise(t=>setTimeout(t,40))}},K=async e=>{const n=m(),o=n.findIndex(i=>i.id===e);if(o<0)return;const r=$(),t=r?n.findIndex(i=>i.id===r):-1;if(t<0){await H(e);return}B();const s=o-t;if(s){const i=s>0?"message.next":"message.previous";for(let a=0;a<Math.abs(s)&&h.commands.run(i);a++);}await S(),document.getElementById("message-"+e)||await H(e)};let C=0;const W=async e=>{if(!m().some(i=>i.id===e))return;const n=document.querySelector("[data-message-id]"),o=n?w(n):void 0,r=o?.querySelector("[data-timeline-virtual-content]");if(!o||!r){await H(e);return}const t=++C;y(e),b=!0;const s=r.style.visibility;r.style.visibility="hidden";try{const i="#message-"+e;location.hash!==i?(history.replaceState(history.state,"",i),window.dispatchEvent(new PopStateEvent("popstate",{state:history.state})),await S()):B(),document.getElementById("message-"+e)||(history.replaceState(history.state,"",location.pathname+location.search),await K(e));const a=await U(o,e);if(!a||t!==C||(D(a),await S(),t!==C))return;D(a)}finally{t===C&&(r.style.visibility=s)}},L=async e=>{const n=e.server.client;if(!n)return!1;const o=x(e.id);if(o.loading||o.complete)return!1;const r=o.gen;o.loading=!0,o.error=!1,E(t=>t+1);try{const t=await n.message.list({sessionID:e.id,limit:Y,type:"user",...o.cursor?{cursor:o.cursor}:{order:"desc"}});if(o.gen!==r||p()?.id!==e.id)return!1;let s=0;for(const a of t.data)a.type!=="user"||o.nodes.has(a.id)||(o.nodes.set(a.id,a),s++);o.pages++;const i=t.cursor?.next??void 0;return(!i||s===0)&&(o.complete=!0),o.cursor=i,!o.complete}catch{return o.gen===r&&(o.error=!0),!1}finally{o.gen===r&&(o.loading=!1,E(t=>t+1))}},Z=e=>{const n=x(e.id);if(n.complete||n.task)return;const o=n.gen,r=(async()=>{for(let t=0;t<P&&!(n.gen!==o||!await L(e)||n.gen!==o||p()?.id!==e.id||n.complete);t++)await new Promise(i=>setTimeout(i,0))})();n.task=r,r.finally(()=>{n.task===r&&(n.task=void 0,E(t=>t+1))})},N=new Map;u.createEffect(()=>{const e=p();if(!e)return;const o=h.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,r=N.get(e.id);if(N.set(e.id,o),r!==void 0&&r!==o){const t=x(e.id);t.nodes.clear(),t.cursor=void 0,t.complete=!1,t.pages=0,t.error=!1,t.loading=!1,t.task=void 0,t.gen++,E(s=>s+1)}Z(e)});const z=u.createMemo(()=>{R();const e=p();if(!e)return"";const n=k.get(e.id);return n?n.loading?"正在加载更早的消息…":n.error?"加载失败，继续向上滚动重试":n.complete?`已加载全部 ${m().length} 条`:n.pages>=P?`已加载最近 ${m().length} 条，继续向上滚动加载更早`:"":""});return u.createEffect(()=>{p()?.key,y(void 0),b=!1}),u.onMount(()=>{const e=()=>{if(b)return;const l=m();if(!l.length)return;const g=document.querySelector("[data-message-id]"),f=g&&w(g);if(f){const T=f.scrollHeight-f.clientHeight;if(T>24&&T-f.scrollTop<=24){y(l[l.length-1].id);return}}const v=$();v&&y(v)};let n=0;const o=()=>{cancelAnimationFrame(n),n=requestAnimationFrame(e)},r=l=>{const g=document.querySelector("[data-message-id]"),f=g&&w(g),v=l.target;return!f||!(v instanceof Node)?!1:f.contains(v)?!0:v instanceof Element&&!!v.closest(".scroll-view__thumb")},t=()=>{b&&(b=!1,e())},s=l=>{l.isTrusted&&r(l)&&t()},i=l=>{const g=l.target;g instanceof Element&&g.closest("input, textarea, [contenteditable]")||["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "].includes(l.key)&&t()};document.addEventListener("scroll",o,!0),document.addEventListener("wheel",s,{passive:!0,capture:!0}),document.addEventListener("touchstart",s,{passive:!0,capture:!0}),document.addEventListener("pointerdown",s,!0),document.addEventListener("keydown",i,!0);const a=()=>O(window.innerHeight);window.addEventListener("resize",a);const d=window.setInterval(e,800);e(),u.onCleanup(()=>{document.removeEventListener("scroll",o,!0),document.removeEventListener("wheel",s,!0),document.removeEventListener("touchstart",s,!0),document.removeEventListener("pointerdown",s,!0),document.removeEventListener("keydown",i,!0),window.removeEventListener("resize",a),cancelAnimationFrame(n),window.clearInterval(d)})}),c.createComponent(u.Show,{get when(){return p()},get children(){return c.createComponent(c.Portal,{get mount(){return document.body},get children(){var e=X(),n=e.firstChild,o=n.nextSibling;return c.insert(n,c.createComponent(u.For,{get each(){return m()},children:r=>(()=>{var t=ee();return c.effect(()=>t.classList.toggle("is-active",q()===r.id)),t})()})),o.addEventListener("scroll",r=>{if(r.currentTarget.scrollTop>0)return;const s=p();if(!s)return;const i=x(s.id);i.loading||i.task||i.complete||L(s)}),o.addEventListener("wheel",r=>{const t=r.currentTarget,s=t.scrollHeight>t.clientHeight+1,i=t.scrollTop<=0&&r.deltaY<0,a=t.scrollTop+t.clientHeight>=t.scrollHeight-1&&r.deltaY>0;if((!s||i||a)&&r.preventDefault(),r.stopPropagation(),i){const d=p();if(!d)return;const l=x(d.id);if(l.loading||l.task||l.complete)return;L(d)}}),c.insert(o,c.createComponent(u.Show,{get when(){return z()},get children(){var r=Q();return c.insert(r,z),r}}),null),c.insert(o,c.createComponent(u.For,{get each(){return m()},children:r=>(()=>{var t=te(),s=t.firstChild;return t.$$click=()=>W(r.id),c.insert(s,()=>r.text||"（无文本）"),c.effect(i=>{var a=q()===r.id,d=new Date(r.time.created).toLocaleString()+"  "+(r.text||"（无文本）");return a!==i.e&&t.classList.toggle("is-active",i.e=a),d!==i.t&&c.setAttribute(t,"title",i.t=d),i},{e:void 0,t:void 0}),t})()}),null),c.effect(r=>{var t=A().gap,s=`scaleY(${A().scale})`;return t!==r.e&&c.setStyleProperty(n,"gap",r.e=t),s!==r.t&&c.setStyleProperty(n,"transform",r.t=s),r},{e:void 0,t:void 0}),e}})}})}const re=M.Plugin.define({setup(h){h.add(M.Style,ne),h.add(M.Slot,{at:"window.bottom",render:()=>c.createComponent(oe,{})})}});c.delegateEvents(["click"]);exports.default=re;
