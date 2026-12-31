"use strict";Object.defineProperties(exports,{__esModule:{value:!0},[Symbol.toStringTag]:{value:"Module"}});const c=require("solid-js/web"),A=require("@opencode/plugin/gui"),g=require("solid-js");function Y(w){const m=w.getBoundingClientRect(),x=[],C=1;for(const p of w.querySelectorAll("*")){const u=getComputedStyle(p);if(u.position!=="sticky"&&u.position!=="fixed")continue;const f=p.getBoundingClientRect();if(!(f.right<=m.left||f.left>=m.right||f.right<=f.left)&&!(f.bottom<=m.top||f.top>=m.bottom||f.bottom<=f.top)){if(u.position==="sticky"){const M=Number.parseFloat(u.top);if(!Number.isFinite(M)||f.top>m.top+M+C)continue}x.push(f)}}let E=m.top;for(const p of x.sort((u,f)=>u.top-f.top)){if(p.top>E+C)break;E=Math.max(E,p.bottom)}return Math.min(E,m.bottom)-m.top}var Q=c.template("<div class=oc-state>"),X=c.template("<div class=oc-rail><div class=oc-ticks></div><div class=oc-card>"),ee=c.template("<div class=oc-tick>"),te=c.template("<button class=oc-item><span class=oc-label></span><span class=oc-mark>");const oe=`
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
`;function ne(){const w=A.usePlugin(),[m,x]=g.createSignal(),[C,E]=g.createSignal(window.innerHeight);let p=!1;const u=()=>w.sessions.current(),f=200,M=10,B=new Map,[$,H]=g.createSignal(0),S=e=>{let o=B.get(e);return o||(o={nodes:new Map,complete:!1,loading:!1,pages:0,error:!1,gen:0},B.set(e,o)),o},j=g.createMemo(()=>{const e=u(),o=e?w.servers.get(e.server.id)?.data:void 0;if(!e||!o)return[];const n=o.session.get(e.id)?.revert?.messageID;return o.session.message.list(e.id).filter(r=>r.type==="user"&&(!n||r.id<n))}),b=g.createMemo(()=>{$();const e=u();if(!e)return[];const o=w.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,n=new Map,r=B.get(e.id);if(r)for(const[t,s]of r.nodes)n.set(t,s);for(const t of j())n.set(t.id,t);return[...n.values()].filter(t=>!o||t.id<o).sort((t,s)=>t.id<s.id?-1:t.id>s.id?1:0)}),k=e=>{for(let o=e.parentElement;o;o=o.parentElement)if(/(auto|scroll)/.test(getComputedStyle(o).overflowY)&&o.scrollHeight>o.clientHeight)return o},N=g.createMemo(()=>{const e=b().length;if(e<2)return{gap:"0.64em",scale:1};const o=Math.max(120,Math.min(C()*.62,640)-24),n=Math.min(10,Math.max(2,(o-e*2)/(e-1))),r=e*2+(e-1)*n;return{gap:`${n}px`,scale:r>o?o/r:1}}),D=()=>{const e=b();if(!e.length)return;const o=document.querySelector("[data-message-id]"),r=((o&&k(o))?.getBoundingClientRect().top??0)+100;let t;for(const i of document.querySelectorAll("[data-message-id]")){if(i.getBoundingClientRect().top>r)break;t=i.getAttribute("data-message-id")||t}if(!t)return e[0].id;const s=e.filter(i=>i.id<=t);return s.length?s[s.length-1].id:e[0].id},P=()=>{const e=document.querySelector("[data-message-id]");(e&&k(e))?.dispatchEvent(new WheelEvent("wheel",{deltaY:-1,bubbles:!0}))},T=(e,o=k(e),n=.5)=>{if(!o)return;const r=Y(o),t=e.getBoundingClientRect().top-o.getBoundingClientRect().top-r;Math.abs(t)>n&&(o.scrollTop+=t)},F=e=>{const o=k(e);if(!o){e.scrollIntoView({block:"start",behavior:"auto"});return}T(e,o,0),T(e,o,0),setTimeout(()=>{e.isConnected&&T(e,o,2)},180)},I=()=>new Promise(e=>requestAnimationFrame(()=>e())),U=async(e,o)=>{const n=performance.now();let r=0,t=-1,s=Number.NaN;for(;performance.now()-n<1e3;){const i=document.getElementById("message-"+o),a=e.scrollHeight,d=i?.getBoundingClientRect().top??Number.NaN;if(i&&a===t&&Math.abs(d-s)<.5?r++:r=0,t=a,s=d,r>=3&&i)return i;await I()}return document.getElementById("message-"+o)??void 0},G=(e,o)=>e.getBoundingClientRect().top-o.getBoundingClientRect().top+o.scrollTop,V=e=>{const o=b(),n=new Map;for(const r of document.querySelectorAll("[data-message-id]")){const t=o.findIndex(i=>i.id===r.getAttribute("data-message-id"));if(t<0)continue;const s=G(r,e);s<(n.get(t)??1/0)&&n.set(t,s)}return[...n].map(([r,t])=>({index:r,top:t})).sort((r,t)=>r.index-t.index)},J=e=>{const o=document.querySelector("[data-message-id]"),n=o&&k(o);if(!n)return!1;const t=b().findIndex(h=>h.id===e);if(t<0)return!1;const s=V(n);if(!s.length)return!1;const i=Y(n),a=Math.max(64,n.clientHeight-i-40),d=s[0],l=s[s.length-1],v=n.scrollTop;if(d.index<=t&&t<=l.index)return n.scrollBy({top:-a}),n.scrollTop!==v;if(s.length>=2&&l.index!==d.index){const h=(l.top-d.top)/(l.index-d.index);if(h>0){const y=n.scrollHeight-n.clientHeight,q=d.top+(t-d.index)*h;return n.scrollTop=Math.min(y,Math.max(0,q-i)),n.scrollTop!==v}}return n.scrollBy({top:t<d.index?-a:a}),n.scrollTop!==v},R=async e=>{x(e),p=!0;const o=document.getElementById("message-"+e);if(o){F(o);return}P(),await new Promise(n=>setTimeout(n,50));for(let n=0;n<8;n++){const r=document.getElementById("message-"+e);if(r){F(r);return}if(!J(e))return;await new Promise(t=>setTimeout(t,40))}},K=async e=>{const o=b(),n=o.findIndex(i=>i.id===e);if(n<0)return;const r=D(),t=r?o.findIndex(i=>i.id===r):-1;if(t<0){await R(e);return}P();const s=n-t;if(s){const i=s>0?"message.next":"message.previous";for(let a=0;a<Math.abs(s)&&w.commands.run(i);a++);}await I(),document.getElementById("message-"+e)||await R(e)};let L=0;const W=async e=>{if(!b().some(i=>i.id===e))return;const o=document.querySelector("[data-message-id]"),n=o?k(o):void 0,r=n?.querySelector("[data-timeline-virtual-content]");if(!n||!r){await R(e);return}const t=++L;x(e),p=!0;const s=r.style.visibility;r.style.visibility="hidden";try{const i="#message-"+e;location.hash!==i?(history.replaceState(history.state,"",i),window.dispatchEvent(new PopStateEvent("popstate",{state:history.state})),await I()):P(),document.getElementById("message-"+e)||(history.replaceState(history.state,"",location.pathname+location.search),await K(e));const a=await U(n,e);if(!a||t!==L||(T(a),await I(),t!==L))return;T(a)}finally{t===L&&(r.style.visibility=s)}},_=async e=>{const o=e.server.client;if(!o)return!1;const n=S(e.id);if(n.loading||n.complete)return!1;const r=n.gen;n.loading=!0,n.error=!1,H(t=>t+1);try{const t=await o.message.list({sessionID:e.id,limit:f,type:"user",...n.cursor?{cursor:n.cursor}:{order:"desc"}});if(n.gen!==r||u()?.id!==e.id)return!1;let s=0;for(const a of t.data)a.type!=="user"||n.nodes.has(a.id)||(n.nodes.set(a.id,a),s++);n.pages++;const i=t.cursor?.next??void 0;return(!i||s===0)&&(n.complete=!0),n.cursor=i,!n.complete}catch{return n.gen===r&&(n.error=!0),!1}finally{n.gen===r&&(n.loading=!1,H(t=>t+1))}},Z=e=>{const o=S(e.id);if(o.complete||o.task)return;const n=o.gen,r=(async()=>{for(let t=0;t<M&&!(o.gen!==n||!await _(e)||o.gen!==n||u()?.id!==e.id||o.complete);t++)await new Promise(i=>setTimeout(i,0))})();o.task=r,r.finally(()=>{o.task===r&&(o.task=void 0,H(t=>t+1))})},z=new Map;g.createEffect(()=>{const e=u();if(!e)return;const n=w.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,r=z.get(e.id);if(z.set(e.id,n),r!==void 0&&r!==n){const t=S(e.id);t.nodes.clear(),t.cursor=void 0,t.complete=!1,t.pages=0,t.error=!1,t.loading=!1,t.task=void 0,t.gen++,H(s=>s+1)}Z(e)});const O=g.createMemo(()=>{$();const e=u();if(!e)return"";const o=B.get(e.id);return o?o.loading?"正在加载更早的消息…":o.error?"加载失败，继续向上滚动重试":"":""});return g.createEffect(()=>{u()?.key,x(void 0),p=!1}),g.onMount(()=>{const e=()=>{if(p)return;const l=b();if(!l.length)return;const v=document.querySelector("[data-message-id]"),h=v&&k(v);if(h){const q=h.scrollHeight-h.clientHeight;if(q>24&&q-h.scrollTop<=24){x(l[l.length-1].id);return}}const y=D();y&&x(y)};let o=0;const n=()=>{cancelAnimationFrame(o),o=requestAnimationFrame(e)},r=l=>{const v=document.querySelector("[data-message-id]"),h=v&&k(v),y=l.target;return!h||!(y instanceof Node)?!1:h.contains(y)?!0:y instanceof Element&&!!y.closest(".scroll-view__thumb")},t=()=>{p&&(p=!1,e())},s=l=>{l.isTrusted&&r(l)&&t()},i=l=>{const v=l.target;v instanceof Element&&v.closest("input, textarea, [contenteditable]")||["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "].includes(l.key)&&t()};document.addEventListener("scroll",n,!0),document.addEventListener("wheel",s,{passive:!0,capture:!0}),document.addEventListener("touchstart",s,{passive:!0,capture:!0}),document.addEventListener("pointerdown",s,!0),document.addEventListener("keydown",i,!0);const a=()=>E(window.innerHeight);window.addEventListener("resize",a);const d=window.setInterval(e,800);e(),g.onCleanup(()=>{document.removeEventListener("scroll",n,!0),document.removeEventListener("wheel",s,!0),document.removeEventListener("touchstart",s,!0),document.removeEventListener("pointerdown",s,!0),document.removeEventListener("keydown",i,!0),window.removeEventListener("resize",a),cancelAnimationFrame(o),window.clearInterval(d)})}),c.createComponent(g.Show,{get when(){return u()},get children(){return c.createComponent(c.Portal,{get mount(){return document.body},get children(){var e=X(),o=e.firstChild,n=o.nextSibling;return e.addEventListener("mouseenter",()=>{const r=m();if(!r)return;const t=document.querySelector(".oc-card"),s=t?.querySelector(`[data-id="${r}"]`);if(!t||!s)return;const i=t.getBoundingClientRect(),a=s.getBoundingClientRect();t.scrollTop+=a.top-i.top-(t.clientHeight-a.height)/2}),c.insert(o,c.createComponent(g.For,{get each(){return b()},children:r=>(()=>{var t=ee();return c.effect(()=>t.classList.toggle("is-active",m()===r.id)),t})()})),n.addEventListener("scroll",r=>{if(r.currentTarget.scrollTop>0)return;const s=u();if(!s)return;const i=S(s.id);i.loading||i.task||i.complete||_(s)}),n.addEventListener("wheel",r=>{const t=r.currentTarget,s=t.scrollHeight>t.clientHeight+1,i=t.scrollTop<=0&&r.deltaY<0,a=t.scrollTop+t.clientHeight>=t.scrollHeight-1&&r.deltaY>0;if((!s||i||a)&&r.preventDefault(),r.stopPropagation(),i){const d=u();if(!d)return;const l=S(d.id);if(l.loading||l.task||l.complete)return;_(d)}}),c.insert(n,c.createComponent(g.Show,{get when(){return O()},get children(){var r=Q();return c.insert(r,O),r}}),null),c.insert(n,c.createComponent(g.For,{get each(){return b()},children:r=>(()=>{var t=te(),s=t.firstChild;return t.$$click=()=>W(r.id),c.insert(s,()=>r.text||"（无文本）"),c.effect(i=>{var a=r.id,d=m()===r.id,l=new Date(r.time.created).toLocaleString()+"  "+(r.text||"（无文本）");return a!==i.e&&c.setAttribute(t,"data-id",i.e=a),d!==i.t&&t.classList.toggle("is-active",i.t=d),l!==i.a&&c.setAttribute(t,"title",i.a=l),i},{e:void 0,t:void 0,a:void 0}),t})()}),null),c.effect(r=>{var t=N().gap,s=`scaleY(${N().scale})`;return t!==r.e&&c.setStyleProperty(o,"gap",r.e=t),s!==r.t&&c.setStyleProperty(o,"transform",r.t=s),r},{e:void 0,t:void 0}),e}})}})}const re=A.Plugin.define({setup(w){w.add(A.Style,oe),w.add(A.Slot,{at:"window.bottom",render:()=>c.createComponent(ne,{})})}});c.delegateEvents(["click"]);exports.default=re;
