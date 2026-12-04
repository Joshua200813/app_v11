/* MECHAKX motion v10: ripple, spotlight, scroll reveal, value pulse, chart draw-in, save burst, full dashboard. Needs all other files. */
(()=>{'use strict';
const B=document.body,calm=()=>B.classList.contains('nomo')||B.classList.contains('lite')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const EZ='cubic-bezier(.2,.8,.2,1)';

/* Dashboard: show all seven laboratories */
const dh=V.dash.h;V.dash.h=()=>dh().replace('<b>3</b><small>laboratory modules','<b>7</b><small>laboratory modules').replace('Run fuel and grease tests,','Run fuel, grease and engine tests,');
const MORE=[['visc','Viscosity Lab','Time a capillary viscometer yourself and compute ν = C × t.'],['flash','Flash & Fire Point','Find the temperature where a fuel flashes, then burns.'],['cold','Cloud & Pour Point','Cool a jar and find when the fuel turns hazy and stops flowing.'],['eng','Engine Test Bench','Load an engine on a dynamometer and build power and BSFC curves.']];
const di=V.dash.i;V.dash.i=()=>{di();const m=$('.mods');if(!m)return;m.insertAdjacentHTML('beforeend',MORE.map((x,i)=>`<div class="card mod c${i%3+1}"><span class="mi"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[x[0]]}</svg></span><h3>${x[1]}</h3><p>${x[2]}</p><button class="btn" data-go="${x[0]}">Open laboratory</button></div>`).join(''));$$('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))};

/* Button ripple */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('.btn');if(!b||calm())return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,d=document.createElement('span');d.className='rp';d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(d);setTimeout(()=>d.remove(),650)});

/* Cursor spotlight on cards */
document.addEventListener('pointermove',e=>{const c=e.target.closest&&e.target.closest('.card');if(!c||calm())return;const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});

/* Scroll reveal */
let io=null;
const reveal=()=>{if(io)io.disconnect();if(calm()||!('IntersectionObserver'in window))return;let n=0;io=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;io.unobserve(en.target);en.target.animate([{opacity:0,transform:'translateY(28px) scale(.97)'},{opacity:1,transform:'none'}],{duration:650,delay:(n++%4)*70,easing:EZ,fill:'backwards'})}),{rootMargin:'0px 0px -6% 0px'});
$$('#view .card:not(.mod),#view .rec,#view .bd,#view .out>div').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight*.9)io.observe(e)})};
const og=go;go=function(k){og(k);requestAnimationFrame(reveal);setTimeout(()=>{const b=$('#nav button.on');b&&b.scrollIntoView({inline:'center',block:'nearest',behavior:calm()?'auto':'smooth'})},480);scrollTo({top:0,behavior:calm()?'auto':'smooth'})};

/* Value pulse when a reading changes */
const lastP=new WeakMap();
new MutationObserver(ms=>{if(calm())return;const now=performance.now();ms.forEach(m=>{const el=(m.target.nodeType==3?m.target.parentElement:m.target);if(!el||!el.matches||!el.matches('.out b,.lcd,.qscore,.stats b'))return;if(now-(lastP.get(el)||0)<700)return;lastP.set(el,now);el.animate([{transform:'translateY(-4px) scale(1.07)',filter:'brightness(1.8)'},{transform:'none',filter:'none'}],{duration:420,easing:EZ})})}).observe($('#view'),{childList:true,subtree:true,characterData:true});

/* Chart draw-in (once per chart, not on every live update) */
const oc=chart;chart=function(cv,pts,o){oc(cv,pts,o);if(cv._rv||!cv.isConnected||calm())return;const n=o&&o.series?Math.max(0,...o.series.map(s=>s.pts.length)):(pts||[]).length;if(n>2){cv._rv=1;cv.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:900,easing:EZ})}};

/* Save burst */
const os=save;save=function(r){const n=H.get().length;os(r);if(H.get().length>n&&!calm()){const a=document.activeElement,q=a&&a.getBoundingClientRect?a.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0},x=q.left+q.width/2,y=q.top+q.height/2,C=['#2563EB','#F59E0B','#22C55E','#EF4444','#A855F7','#22D3EE'];
for(let i=0;i<22;i++){const p=document.createElement('i'),g=Math.random()*6.283,d=50+Math.random()*90;p.className='pf';p.style.cssText=`left:${x}px;top:${y}px;background:${C[i%6]}`;document.body.appendChild(p);p.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(g)*d}px,${Math.sin(g)*d+40}px) rotate(${Math.random()*540}deg)`,opacity:0}],{duration:800+Math.random()*400,easing:'cubic-bezier(.1,.7,.3,1)'}).onfinish=()=>p.remove()}}};

/* Scroll progress bar */
const sp=document.createElement('div');sp.id='sp';B.appendChild(sp);
addEventListener('scroll',()=>{const h=document.documentElement.scrollHeight-innerHeight;sp.style.width=(h>0?scrollY/h*100:0)+'%'},{passive:true});

go(document.body.dataset.lab||'dash');
})();
