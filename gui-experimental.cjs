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
`;function oe(){const h=M.usePlugin(),[B,y]=u.createSignal(),[z,F]=u.createSignal(window.innerHeight);let b=!1;const m=()=>h.sessions.current(),O=200,Y=10,k=new Map,[R,E]=u.createSignal(0),x=e=>{let n=k.get(e);return n||(n={nodes:new Map,complete:!1,loading:!1,pages:0,error:!1,gen:0},k.set(e,n)),n},j=u.createMemo(()=>{const e=m(),n=e?h.servers.get(e.server.id)?.data:void 0;if(!e||!n)return[];const r=n.session.get(e.id)?.revert?.messageID;return n.session.message.list(e.id).filter(o=>o.type==="user"&&(!r||o.id<r))}),p=u.createMemo(()=>{R();const e=m();if(!e)return[];const n=h.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,r=new Map,o=k.get(e.id);if(o)for(const[t,s]of o.nodes)r.set(t,s);for(const t of j())r.set(t.id,t);return[...r.values()].filter(t=>!n||t.id<n).sort((t,s)=>t.id<s.id?-1:t.id>s.id?1:0)}),w=e=>{for(let n=e.parentElement;n;n=n.parentElement)if(/(auto|scroll)/.test(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight)return n},A=u.createMemo(()=>{const e=p().length;if(e<2)return{gap:"0.64em",scale:1};const n=Math.max(120,Math.min(z()*.62,640)-24),r=Math.min(10,Math.max(2,(n-e*2)/(e-1))),o=e*2+(e-1)*r;return{gap:`${r}px`,scale:o>n?n/o:1}}),P=()=>{const e=p();if(!e.length)return;const n=document.querySelector("[data-message-id]"),o=((n&&w(n))?.getBoundingClientRect().top??0)+100;let t;for(const i of document.querySelectorAll("[data-message-id]")){if(i.getBoundingClientRect().top>o)break;t=i.getAttribute("data-message-id")||t}if(!t)return e[0].id;const s=e.filter(i=>i.id<=t);return s.length?s[s.length-1].id:e[0].id},H=()=>{const e=document.querySelector("[data-message-id]");(e&&w(e))?.dispatchEvent(new WheelEvent("wheel",{deltaY:-1,bubbles:!0}))},I=e=>{const n=e.getBoundingClientRect().top;let r=0;for(const o of e.querySelectorAll("*")){const t=getComputedStyle(o).position;if(t!=="sticky"&&t!=="fixed")continue;const s=o.getBoundingClientRect().bottom-n;s>r&&(r=s)}return r},_=e=>{const n=w(e);if(!n){e.scrollIntoView({block:"start",behavior:"auto"});return}const r=I(n),o=()=>{const t=e.getBoundingClientRect().top-n.getBoundingClientRect().top;n.scrollTop+=t-r};o(),o(),setTimeout(()=>{if(!e.isConnected)return;const t=e.getBoundingClientRect().top-n.getBoundingClientRect().top;Math.abs(t-r)>2&&o()},180)},S=()=>new Promise(e=>requestAnimationFrame(()=>e())),$=e=>{const n=w(e);if(!n)return;const r=I(n),o=e.getBoundingClientRect().top-n.getBoundingClientRect().top-r;Math.abs(o)>.5&&(n.scrollTop+=o)},U=async(e,n)=>{const r=performance.now();let o=0,t=-1,s=Number.NaN;for(;performance.now()-r<1e3;){const i=document.getElementById("message-"+n),a=e.scrollHeight,d=i?.getBoundingClientRect().top??Number.NaN;if(i&&a===t&&Math.abs(d-s)<.5?o++:o=0,t=a,s=d,o>=3&&i)return i;await S()}return document.getElementById("message-"+n)??void 0},G=(e,n)=>e.getBoundingClientRect().top-n.getBoundingClientRect().top+n.scrollTop,V=e=>{const n=p(),r=new Map;for(const o of document.querySelectorAll("[data-message-id]")){const t=n.findIndex(i=>i.id===o.getAttribute("data-message-id"));if(t<0)continue;const s=G(o,e);s<(r.get(t)??1/0)&&r.set(t,s)}return[...r].map(([o,t])=>({index:o,top:t})).sort((o,t)=>o.index-t.index)},J=e=>{const n=document.querySelector("[data-message-id]"),r=n&&w(n);if(!r)return!1;const t=p().findIndex(f=>f.id===e);if(t<0)return!1;const s=V(r);if(!s.length)return!1;const i=I(r),a=Math.max(64,r.clientHeight-i-40),d=s[0],l=s[s.length-1],g=r.scrollTop;if(d.index<=t&&t<=l.index)return r.scrollBy({top:-a}),r.scrollTop!==g;if(s.length>=2&&l.index!==d.index){const f=(l.top-d.top)/(l.index-d.index);if(f>0){const v=r.scrollHeight-r.clientHeight,T=d.top+(t-d.index)*f;return r.scrollTop=Math.min(v,Math.max(0,T-i)),r.scrollTop!==g}}return r.scrollBy({top:t<d.index?-a:a}),r.scrollTop!==g},L=async e=>{y(e),b=!0;const n=document.getElementById("message-"+e);if(n){_(n);return}H(),await new Promise(r=>setTimeout(r,50));for(let r=0;r<8;r++){const o=document.getElementById("message-"+e);if(o){_(o);return}if(!J(e))return;await new Promise(t=>setTimeout(t,40))}},K=async e=>{const n=p(),r=n.findIndex(i=>i.id===e);if(r<0)return;const o=P(),t=o?n.findIndex(i=>i.id===o):-1;if(t<0){await L(e);return}H();const s=r-t;if(s){const i=s>0?"message.next":"message.previous";for(let a=0;a<Math.abs(s)&&h.commands.run(i);a++);}await S(),document.getElementById("message-"+e)||await L(e)};let C=0;const W=async e=>{if(!p().some(i=>i.id===e))return;const n=document.querySelector("[data-message-id]"),r=n?w(n):void 0,o=r?.querySelector("[data-timeline-virtual-content]");if(!r||!o){await L(e);return}const t=++C;y(e),b=!0;const s=o.style.visibility;o.style.visibility="hidden";try{const i="#message-"+e;location.hash!==i?(history.replaceState(history.state,"",i),window.dispatchEvent(new PopStateEvent("popstate",{state:history.state})),await S()):H(),document.getElementById("message-"+e)||(history.replaceState(history.state,"",location.pathname+location.search),await K(e));const a=await U(r,e);if(!a||t!==C||($(a),await S(),t!==C))return;$(a)}finally{t===C&&(o.style.visibility=s)}},q=async e=>{const n=e.server.client;if(!n)return!1;const r=x(e.id);if(r.loading||r.complete)return!1;const o=r.gen;r.loading=!0,r.error=!1,E(t=>t+1);try{const t=await n.message.list({sessionID:e.id,limit:O,type:"user",...r.cursor?{cursor:r.cursor}:{order:"desc"}});if(r.gen!==o||m()?.id!==e.id)return!1;let s=0;for(const a of t.data)a.type!=="user"||r.nodes.has(a.id)||(r.nodes.set(a.id,a),s++);r.pages++;const i=t.cursor?.next??void 0;return(!i||s===0)&&(r.complete=!0),r.cursor=i,!r.complete}catch{return r.gen===o&&(r.error=!0),!1}finally{r.gen===o&&(r.loading=!1,E(t=>t+1))}},Z=e=>{const n=x(e.id);if(n.complete||n.task)return;const r=n.gen,o=(async()=>{for(let t=0;t<Y&&!(n.gen!==r||!await q(e)||n.gen!==r||m()?.id!==e.id||n.complete);t++)await new Promise(i=>setTimeout(i,0))})();n.task=o,o.finally(()=>{n.task===o&&(n.task=void 0,E(t=>t+1))})},D=new Map;u.createEffect(()=>{const e=m();if(!e)return;const r=h.servers.get(e.server.id)?.data?.session.get(e.id)?.revert?.messageID,o=D.get(e.id);if(D.set(e.id,r),o!==void 0&&o!==r){const t=x(e.id);t.nodes.clear(),t.cursor=void 0,t.complete=!1,t.pages=0,t.error=!1,t.loading=!1,t.task=void 0,t.gen++,E(s=>s+1)}Z(e)});const N=u.createMemo(()=>{R();const e=m();if(!e)return"";const n=k.get(e.id);return n?n.loading?"正在加载更早的消息…":n.error?"加载失败，继续向上滚动重试":"":""});return u.createEffect(()=>{m()?.key,y(void 0),b=!1}),u.onMount(()=>{const e=()=>{if(b)return;const l=p();if(!l.length)return;const g=document.querySelector("[data-message-id]"),f=g&&w(g);if(f){const T=f.scrollHeight-f.clientHeight;if(T>24&&T-f.scrollTop<=24){y(l[l.length-1].id);return}}const v=P();v&&y(v)};let n=0;const r=()=>{cancelAnimationFrame(n),n=requestAnimationFrame(e)},o=l=>{const g=document.querySelector("[data-message-id]"),f=g&&w(g),v=l.target;return!f||!(v instanceof Node)?!1:f.contains(v)?!0:v instanceof Element&&!!v.closest(".scroll-view__thumb")},t=()=>{b&&(b=!1,e())},s=l=>{l.isTrusted&&o(l)&&t()},i=l=>{const g=l.target;g instanceof Element&&g.closest("input, textarea, [contenteditable]")||["PageUp","PageDown","Home","End","ArrowUp","ArrowDown"," "].includes(l.key)&&t()};document.addEventListener("scroll",r,!0),document.addEventListener("wheel",s,{passive:!0,capture:!0}),document.addEventListener("touchstart",s,{passive:!0,capture:!0}),document.addEventListener("pointerdown",s,!0),document.addEventListener("keydown",i,!0);const a=()=>F(window.innerHeight);window.addEventListener("resize",a);const d=window.setInterval(e,800);e(),u.onCleanup(()=>{document.removeEventListener("scroll",r,!0),document.removeEventListener("wheel",s,!0),document.removeEventListener("touchstart",s,!0),document.removeEventListener("pointerdown",s,!0),document.removeEventListener("keydown",i,!0),window.removeEventListener("resize",a),cancelAnimationFrame(n),window.clearInterval(d)})}),c.createComponent(u.Show,{get when(){return m()},get children(){return c.createComponent(c.Portal,{get mount(){return document.body},get children(){var e=X(),n=e.firstChild,r=n.nextSibling;return e.addEventListener("mouseenter",()=>{const o=B();if(!o)return;const t=document.querySelector(".oc-card"),s=t?.querySelector(`[data-id="${o}"]`);if(!t||!s)return;const i=t.getBoundingClientRect(),a=s.getBoundingClientRect();t.scrollTop+=a.top-i.top-(t.clientHeight-a.height)/2}),c.insert(n,c.createComponent(u.For,{get each(){return p()},children:o=>(()=>{var t=ee();return c.effect(()=>t.classList.toggle("is-active",B()===o.id)),t})()})),r.addEventListener("scroll",o=>{if(o.currentTarget.scrollTop>0)return;const s=m();if(!s)return;const i=x(s.id);i.loading||i.task||i.complete||q(s)}),r.addEventListener("wheel",o=>{const t=o.currentTarget,s=t.scrollHeight>t.clientHeight+1,i=t.scrollTop<=0&&o.deltaY<0,a=t.scrollTop+t.clientHeight>=t.scrollHeight-1&&o.deltaY>0;if((!s||i||a)&&o.preventDefault(),o.stopPropagation(),i){const d=m();if(!d)return;const l=x(d.id);if(l.loading||l.task||l.complete)return;q(d)}}),c.insert(r,c.createComponent(u.Show,{get when(){return N()},get children(){var o=Q();return c.insert(o,N),o}}),null),c.insert(r,c.createComponent(u.For,{get each(){return p()},children:o=>(()=>{var t=te(),s=t.firstChild;return t.$$click=()=>W(o.id),c.insert(s,()=>o.text||"（无文本）"),c.effect(i=>{var a=o.id,d=B()===o.id,l=new Date(o.time.created).toLocaleString()+"  "+(o.text||"（无文本）");return a!==i.e&&c.setAttribute(t,"data-id",i.e=a),d!==i.t&&t.classList.toggle("is-active",i.t=d),l!==i.a&&c.setAttribute(t,"title",i.a=l),i},{e:void 0,t:void 0,a:void 0}),t})()}),null),c.effect(o=>{var t=A().gap,s=`scaleY(${A().scale})`;return t!==o.e&&c.setStyleProperty(n,"gap",o.e=t),s!==o.t&&c.setStyleProperty(n,"transform",o.t=s),o},{e:void 0,t:void 0}),e}})}})}const re=M.Plugin.define({setup(h){h.add(M.Style,ne),h.add(M.Slot,{at:"window.bottom",render:()=>c.createComponent(oe,{})})}});c.delegateEvents(["click"]);exports.default=re;
