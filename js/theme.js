/* theme.js v4.5.3 — homepage hero lamp; tap on mobile, pull on desktop. */
(() => {
"use strict";
const PALETTES=[["signal","Ink & Signal","#1f4fe0"],["forest","Forest Green","#0a7753"],["aurora","Cool Blue","#3b82f6"],["neon","Violet","#8b5cf6"],["rose","Rose","#f43f5e"],["mono","Black & White + Periwinkle","#536DF5"]]
const KEY="jcs_accent2",valid=v=>PALETTES.some(([id])=>id===v);
const seg=(location.pathname.split("/")[1]||"").replace(/\.html$/,"");
const AUTO="signal";
const PAGE_PRESETS={
 home:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},about:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},portfolio:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},resume:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},contact:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},cics:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},nisu:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},legal:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},privacy:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},404:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},
 admin:{id:"premium",name:"Midnight Sapphire",color:"#3F5FD8"},
 shop:{id:"neon",name:"Lemon Yellow + Electric Lavender",color:"#6D35C8"},
 entertainment:{id:"ocean",name:"Deep Sea Blue + Foam White",color:"#0D5274"},game:{id:"ocean",name:"Deep Sea Blue + Foam White",color:"#0D5274"}
};
const pagePreset=PAGE_PRESETS[document.body?.dataset.page]||null;
const colorOf=id=>pagePreset?pagePreset.color:(PALETTES.find(([k])=>k===id)||PALETTES[0])[2];
const nameOf=id=>pagePreset?pagePreset.name:(PALETTES.find(([k])=>k===id)||PALETTES[0])[1];
const read=()=>{try{const v=localStorage.getItem(KEY);return valid(v)?v:AUTO}catch{return AUTO}};
let selected=pagePreset?pagePreset.id:read();
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
const mobile=window.matchMedia("(max-width: 899px), (pointer: coarse)");
const markup=`<section class="lamp-theme-widget lamp-direct" data-lamp-widget aria-label="Assigned page palette and reading light">
<div class="lamp-direct-scene">
<div class="lamp-direct-beam" aria-hidden="true"></div>
<svg class="lamp-direct-art" viewBox="45 15 150 225" role="img" aria-label="Illustrated desk lamp. Tap its pull cord to toggle the reading light.">
<ellipse class="lamp-direct-shadow" cx="105" cy="220" rx="48" ry="8"/><path class="lamp-direct-base" d="M61 215 Q105 202 149 215 Q105 229 61 215Z"/>
<path class="lamp-direct-arm" d="M105 207 L82 132 L119 82"/><circle class="lamp-direct-joint" cx="82" cy="132" r="6"/>
<path class="lamp-direct-shade" d="M83 49 Q119 28 155 49 L170 81 Q119 98 68 81Z"/><path class="lamp-direct-shade-edge" d="M68 81 Q119 98 170 81"/>
<g class="lamp-direct-cord-hit" data-lamp-cord role="button" tabindex="0" aria-label="Pull to turn the lights off"><path class="lamp-direct-cord" d="M153 86 L153 127"/><circle class="lamp-direct-cord-tip" cx="153" cy="134" r="6"/></g>
</svg>
</div>
<div class="lamp-direct-meta"><span class="lamp-direct-dot"></span><span data-lamp-name>Forest Green</span><span class="lamp-direct-index" data-lamp-index>01 / 05</span></div>
<p class="lamp-direct-hint" data-lamp-hint>This page keeps its assigned palette. Pull the cord to toggle the reading light.</p>
</section>`;
function placeHomeSlot(){
 const slot=document.querySelector("[data-home-lamp-slot]");if(!slot||document.body.dataset.page!=="home")return;
 const narrow=window.matchMedia("(max-width: 899px)");
 if(!slot._home)slot._home={parent:slot.parentElement,next:slot.nextElementSibling};
 const apply=()=>{
  let sec=document.getElementById("lamp-section");
  if(narrow.matches){
   const faq=document.getElementById("faq-section");
   if(!sec){sec=document.createElement("section");sec.id="lamp-section";sec.className="container section lamp-mobile-section";sec.setAttribute("aria-label","Lights and color");(faq?faq.before(sec):document.querySelector("main").append(sec))}
   sec.append(slot);
  }else if(slot._home.parent&&slot.parentElement!==slot._home.parent){slot._home.parent.insertBefore(slot,slot._home.next&&slot._home.next.parentElement===slot._home.parent?slot._home.next:null);sec&&sec.remove()}
 };
 apply();narrow.addEventListener?.("change",apply);
}
function mount(){
 if(!document.body||document.querySelector("[data-lamp-widget]"))return;
 placeHomeSlot();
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
 const lightsOn=()=>!window.__jcsLights||window.__jcsLights.isOn();
 const act=()=>{if(admin||!window.__jcsLights)advance();else window.__jcsLights.toggle()};
 function hintText(){if(admin)return mobile.matches?"Tap the lamp's pull cord to switch the site's color mix.":"Pull the cord down and release to switch the site's color mix.";if(!lightsOn())return mobile.matches?"Lights are off. A reading light follows your scroll; drag to aim it. Tap the cord or the button to switch back on.":"Lights are off. Your mouse is the flashlight. Pull the cord or press Esc to switch back on.";if(pagePreset)return mobile.matches?"This page keeps its assigned palette. Tap the cord to turn the reading light off.":"This page keeps its assigned palette. Pull the cord to turn the reading light off.";return mobile.matches?"Tap the lamp's pull cord to turn the lights off.":"Pull the cord to turn the lights off. Your mouse becomes a flashlight."}
 let startY=null,delta=0,dragged=false,suppressClick=false;
 function apply(id,persist=true){
  if(pagePreset){id=pagePreset.id;persist=false}
  selected=id;document.documentElement.dataset.accent=id;
  if(persist){try{localStorage.setItem(KEY,id)}catch{}document.documentElement.dataset.palette="manual"}
  name.textContent=nameOf(id);
  index.textContent=pagePreset?"FIXED":String(PALETTES.findIndex(([key])=>key===id)+1).padStart(2,"0")+" / "+String(PALETTES.length).padStart(2,"0");
  widget.style.setProperty("--lamp-color",colorOf(id));
  hint.textContent=hintText();
  if(!motion.matches){widget.classList.remove("lamp-direct-flash");void widget.offsetWidth;widget.classList.add("lamp-direct-flash")}
 }
 function advance(){if(pagePreset)return;const n=(PALETTES.findIndex(([id])=>id===selected)+1)%PALETTES.length;apply(PALETTES[n][0])}
 function reset(){widget.classList.remove("is-pulling");cord.style.transform=""}
 cord.addEventListener("pointerdown",e=>{if(mobile.matches)return;startY=e.clientY;delta=0;dragged=false;cord.setPointerCapture?.(e.pointerId);widget.classList.add("is-pulling","is-dragging");e.preventDefault()});
 cord.addEventListener("pointermove",e=>{if(startY===null)return;delta=Math.max(0,Math.min(90,e.clientY-startY));if(delta>8)dragged=true;cord.style.transform=`translateY(${delta}px)`});
 cord.addEventListener("pointerup",()=>{if(startY===null)return;const pulled=delta>12;startY=null;if(pulled){act();widget.classList.add("lamp-direct-pulled") }suppressClick=dragged;reset();window.setTimeout(()=>{suppressClick=false;widget.classList.remove("lamp-direct-pulled")},450)});
 cord.addEventListener("pointercancel",()=>{startY=null;reset()});
 cord.addEventListener("click",()=>{if(suppressClick)return;act();widget.classList.add("lamp-direct-pulled");window.setTimeout(()=>widget.classList.remove("lamp-direct-pulled"),420)});
 cord.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();act()}});
  window.addEventListener("jcs:lights",()=>{hint.textContent=hintText();cord.setAttribute("aria-label",lightsOn()?"Pull to turn the lights off":"Pull to turn the lights on")});
 apply(selected,false);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();