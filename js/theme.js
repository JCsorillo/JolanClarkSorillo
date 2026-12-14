/* theme.js v5.1.1 — accessible monochrome homepage lamp; other pages retain palette selection. */
(() => {
"use strict";
const PALETTES=[["ocean", "Ocean Studio", "#0e9fbc"], ["sunrise", "Market Sunrise", "#f59e0b"], ["neon", "Neon Arcade", "#8b5cf6"], ["forest", "Forest Calm", "#10b981"], ["aurora", "Aurora", "#3b82f6"], ["rose", "Rose Quartz", "#f43f5e"], ["gold", "Midnight Gold", "#eab308"],["auto","Auto · suits each page","#a1a1aa"]]
const KEY="jcs_accent",valid=v=>PALETTES.some(([id])=>id===v);
const seg=(location.pathname.split("/")[1]||"").replace(/\.html$/,"");
const AUTO=seg==="shop"?"sunrise":(seg==="entertainment"||seg.indexOf("game")===0)?"neon":"ocean";
const colorOf=id=>(PALETTES.find(([k])=>k===id)||PALETTES[0])[2];
const nameOf=id=>(PALETTES.find(([k])=>k===id)||PALETTES[0])[1];
const read=()=>{try{const v=localStorage.getItem(KEY);return valid(v)?v:"auto"}catch{return"auto"}};
let selected=read();
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
const mobile=window.matchMedia("(max-width: 899px), (pointer: coarse)");
const markup=`<section class="lamp-theme-widget lamp-direct" data-lamp-widget aria-label="Light and dark mode switch">
<div class="lamp-direct-scene">
<div class="lamp-direct-beam" aria-hidden="true"></div>
<svg class="lamp-direct-art" viewBox="45 15 150 225" role="img" aria-label="Illustrated lamp for switching between light and dark mode.">
<ellipse class="lamp-direct-shadow" cx="105" cy="220" rx="48" ry="8"/><path class="lamp-direct-base" d="M61 215 Q105 202 149 215 Q105 229 61 215Z"/>
<path class="lamp-direct-arm" d="M105 207 L82 132 L119 82"/><circle class="lamp-direct-joint" cx="82" cy="132" r="6"/>
<path class="lamp-direct-shade" d="M83 49 Q119 28 155 49 L170 81 Q119 98 68 81Z"/><path class="lamp-direct-shade-edge" d="M68 81 Q119 98 170 81"/>
<g class="lamp-direct-cord-hit" data-lamp-cord role="button" tabindex="0" aria-label="Switch between light and dark mode" aria-pressed="false"><path class="lamp-direct-cord" d="M153 86 L153 127"/><circle class="lamp-direct-cord-tip" cx="153" cy="134" r="6"/></g>
</svg>
</div>
<div class="lamp-direct-meta"><span class="lamp-direct-dot"></span><span data-lamp-name>Light mode</span><span class="lamp-direct-index" data-lamp-index>01 / 02</span></div>
<p class="lamp-direct-hint" data-lamp-hint>Pull the cord to switch the site's color mix.</p>
</section>`;
function mount(){
 if(!document.body||document.querySelector("[data-lamp-widget]"))return;
 const homeSlot=document.body.dataset.page==="home"?document.querySelector("[data-home-lamp-slot]"):null;
 const shopSlot=document.body.dataset.page==="shop"?document.querySelector("[data-shop-lamp-slot]"):null;
 const leisureSlot=document.body.dataset.page==="entertainment"?document.querySelector("[data-leisure-lamp-slot]"):null;
 const reviews=document.body.dataset.page==="home"&&!homeSlot?document.querySelector("#reviews.reviews-section, [data-reviews].reviews-section"):null;
 const art=document.querySelector(".auth-art"),formWrap=document.querySelector(".auth-form-wrap"),form=document.querySelector(".auth-card");
 const admin=Boolean(art&&formWrap&&form);
 const pageSlot=(!admin&&!homeSlot&&!shopSlot&&!leisureSlot&&!reviews&&seg.indexOf("game")===0)?(()=>{const m=document.querySelector("main");if(!m)return null;const sec=document.createElement("section");sec.className="container section lamp-page-slot";sec.setAttribute("aria-label","Website color lamp");const c=m.querySelector("#contact-section");c?c.before(sec):m.append(sec);return sec})():null;
 if(!admin&&!homeSlot&&!shopSlot&&!leisureSlot&&!reviews&&!pageSlot)return;
 const mobileAdmin=admin&&mobile.matches;
 const target=admin?(mobileAdmin?formWrap:art):(homeSlot||shopSlot||leisureSlot||reviews||pageSlot);
 if(admin&&mobileAdmin){target.insertBefore(document.createRange().createContextualFragment(markup),form);target.classList.add("lamp-mobile-host")}
 else target.insertAdjacentHTML(admin||homeSlot||shopSlot||leisureSlot||pageSlot?"beforeend":"afterbegin",markup);
 const widget=target.querySelector("[data-lamp-widget]");
 if(admin&&!mobileAdmin)widget.classList.add("lamp-admin-display");
 const cord=widget.querySelector("[data-lamp-cord]"),name=widget.querySelector("[data-lamp-name]"),index=widget.querySelector("[data-lamp-index]"),hint=widget.querySelector("[data-lamp-hint]");
 let startY=null,delta=0,dragged=false,suppressClick=false;
 function apply(id,persist=true){
  if(document.body.dataset.page==="home"){
   const dark=document.documentElement.dataset.theme==="dark";
   selected=dark?"dark":"light";
   name.textContent=dark?"Dark mode":"Light mode";
   index.textContent=dark?"02 / 02":"01 / 02";
   cord.setAttribute("aria-pressed",String(dark));
   widget.style.setProperty("--lamp-color","var(--color-text)");
   widget.setAttribute("aria-label","Light and dark mode switch");
   cord.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
   widget.querySelector(".lamp-direct-art")?.setAttribute("aria-label",dark?"Desk lamp. Dark mode is active. Tap the pull cord for light mode.":"Desk lamp. Light mode is active. Tap the pull cord for dark mode.");
   hint.textContent=mobile.matches?"Tap the lamp cord to switch between light and dark mode.":"Pull the cord to switch between light and dark mode.";
   return;
  }
  selected=id;const accent=id==="auto"?AUTO:id;document.documentElement.dataset.accent=accent;
  if(persist){try{id==="auto"?localStorage.removeItem(KEY):localStorage.setItem(KEY,id)}catch{}document.documentElement.dataset.palette=id==="auto"?"auto":"manual"}
  name.textContent=id==="auto"?"Auto · "+nameOf(AUTO):nameOf(id);
  index.textContent=String(PALETTES.findIndex(([key])=>key===id)+1).padStart(2,"0")+" / "+String(PALETTES.length).padStart(2,"0");
  widget.style.setProperty("--lamp-color",colorOf(accent));
  hint.textContent=mobile.matches?"Tap the lamp's pull cord to switch the site's color mix.":"Pull the cord down and release to switch the site's color mix.";
  if(!motion.matches){widget.classList.remove("lamp-direct-flash");void widget.offsetWidth;widget.classList.add("lamp-direct-flash")}
 }
 function advance(){
  if(document.body.dataset.page==="home"){
   const toggle=document.querySelector(".theme-toggle");
   if(toggle) toggle.click();
   else {
    const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
    document.documentElement.dataset.theme=next;
    try{localStorage.setItem("theme",next)}catch{}
   }
   apply(selected,false);
   return;
  }
  const n=(PALETTES.findIndex(([id])=>id===selected)+1)%PALETTES.length;apply(PALETTES[n][0]);
}
 function reset(){widget.classList.remove("is-pulling");cord.style.transform=""}
 cord.addEventListener("pointerdown",e=>{if(mobile.matches)return;startY=e.clientY;delta=0;dragged=false;cord.setPointerCapture?.(e.pointerId);widget.classList.add("is-pulling","is-dragging");e.preventDefault()});
 cord.addEventListener("pointermove",e=>{if(startY===null)return;delta=Math.max(0,Math.min(90,e.clientY-startY));if(delta>8)dragged=true;cord.style.transform=`translateY(${delta}px)`});
 cord.addEventListener("pointerup",()=>{if(startY===null)return;const pulled=delta>12;startY=null;if(pulled){advance();widget.classList.add("lamp-direct-pulled") }suppressClick=dragged;reset();window.setTimeout(()=>{suppressClick=false;widget.classList.remove("lamp-direct-pulled")},450)});
 cord.addEventListener("pointercancel",()=>{startY=null;reset()});
 cord.addEventListener("click",()=>{if(suppressClick)return;advance();widget.classList.add("lamp-direct-pulled");window.setTimeout(()=>widget.classList.remove("lamp-direct-pulled"),420)});
 cord.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();advance()}});
 apply(selected,false);
 if(document.body.dataset.page==="home") new MutationObserver(()=>apply(selected,false)).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();