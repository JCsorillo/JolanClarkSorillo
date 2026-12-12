/* theme.js v4.2.0 — direct illustrated pull-cord lamp; no popup or trigger button. */
(() => {
"use strict";
const PALETTES=[["navy","Arctic cyan","#22d3ee"],["indigo","Indigo","#818cf8"],["emerald","Emerald","#34d399"],["orange","Amber","#fb923c"],["crimson","Rose","#fb7185"],["mono","Moonlight","#cbd5e1"]];
const KEY="jcs_accent",valid=v=>PALETTES.some(([id])=>id===v);
const read=()=>{try{const v=localStorage.getItem(KEY);return valid(v)?v:"navy"}catch{return"navy"}};
let selected=read();
const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
const markup=`<section class="lamp-theme-widget lamp-direct" data-lamp-widget aria-label="Interactive website color lamp">
<div class="lamp-direct-scene"><div class="lamp-direct-beam" aria-hidden="true"></div>
<svg class="lamp-direct-art" viewBox="0 0 220 240" role="img" aria-label="Illustrated desk lamp with an interactive pull cord">
<ellipse class="lamp-direct-shadow" cx="105" cy="220" rx="48" ry="8"/><path class="lamp-direct-base" d="M61 215 Q105 202 149 215 Q105 229 61 215Z"/>
<path class="lamp-direct-arm" d="M105 207 L82 132 L119 82"/><circle class="lamp-direct-joint" cx="82" cy="132" r="6"/>
<path class="lamp-direct-shade" d="M83 49 Q119 28 155 49 L170 81 Q119 98 68 81Z"/><path class="lamp-direct-shade-edge" d="M68 81 Q119 98 170 81"/>
<g class="lamp-direct-cord-hit" data-lamp-cord role="button" tabindex="0" aria-label="Pull the lamp cord to change the website color"><path class="lamp-direct-cord" d="M153 65 L153 127"/><circle class="lamp-direct-cord-tip" cx="153" cy="134" r="6"/></g>
</svg><div class="lamp-direct-caption"><span class="lamp-direct-dot"></span><span data-lamp-name>Arctic cyan</span></div></div>
<p class="lamp-direct-hint">Pull the cord to change the website's color.</p><span class="lamp-direct-index" data-lamp-index>01 / 06</span></section>`;
function mount(){
if(!document.body||document.querySelector("[data-lamp-widget]"))return;
const reviews=document.querySelector("#reviews.reviews-section, [data-reviews].reviews-section");
const art=document.querySelector(".auth-art"),admin=Boolean(art&&document.querySelector(".auth-card"));
if(!admin&&!reviews)return;
const target=admin?art:reviews;
target.insertAdjacentHTML(admin?"beforeend":"afterbegin",markup);
const widget=target.querySelector("[data-lamp-widget]");
if(admin)widget.classList.add("lamp-admin-display");
const cord=widget.querySelector("[data-lamp-cord]"),name=widget.querySelector("[data-lamp-name]"),index=widget.querySelector("[data-lamp-index]");
let startY=null,delta=0,dragged=false,suppressClick=false;
function apply(id){
selected=id;document.documentElement.dataset.accent=id;
try{localStorage.setItem(KEY,id)}catch{}
const p=PALETTES.find(([key])=>key===id);
name.textContent=p[1];index.textContent=String(PALETTES.findIndex(([key])=>key===id)+1).padStart(2,"0")+" / 06";
widget.style.setProperty("--lamp-color",p[2]);
if(!motion.matches){widget.classList.remove("lamp-direct-flash");void widget.offsetWidth;widget.classList.add("lamp-direct-flash")}
}
function advance(){const n=(PALETTES.findIndex(([id])=>id===selected)+1)%PALETTES.length;apply(PALETTES[n][0])}
function reset(){widget.classList.remove("is-pulling");cord.style.transform=""}
cord.addEventListener("pointerdown",e=>{startY=e.clientY;delta=0;dragged=false;cord.setPointerCapture?.(e.pointerId);widget.classList.add("is-pulling");e.preventDefault()});
cord.addEventListener("pointermove",e=>{if(startY===null)return;delta=Math.max(0,Math.min(90,e.clientY-startY));if(delta>8)dragged=true;cord.style.transform=`translateY(${delta}px)`});
cord.addEventListener("pointerup",()=>{if(startY===null)return;const pulled=delta>12;startY=null;if(pulled){advance();widget.classList.add("lamp-direct-pulled")}suppressClick=dragged;reset();window.setTimeout(()=>{suppressClick=false;widget.classList.remove("lamp-direct-pulled")},450)});
cord.addEventListener("pointercancel",()=>{startY=null;reset()});
cord.addEventListener("click",()=>{if(suppressClick)return;advance();widget.classList.add("lamp-direct-pulled");window.setTimeout(()=>widget.classList.remove("lamp-direct-pulled"),350)});
cord.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();advance()}});
apply(selected);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();