{
const $=i=>document.getElementById(i),root=$('site');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const blobs=new Map();              // files added in this session, not yet served by the page
const url=f=>blobs.get(f)||(/^[\w-][\w./-]*$/.test(f||'')?f:'');
const num=(n,d)=>Number.isFinite(+n)&&n!==''&&n!=null?+n:d;
const hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#000000';
const safeLink=l=>/^https:\/\/\S+$/i.test(l||'')?l:'';

const pic=(m,title,big)=>{
  if(m.kind==='video')return `<div class="vid"><video src="${esc(url(m.src))}" data-poster="${esc(url(m.poster))}" width="${num(m.w,16)}" height="${num(m.h,9)}" muted loop playsinline preload="none" aria-label="${esc(m.alt)}"></video><button class="pp">Play</button></div>`;
  const set=m.mid&&big?` srcset="${esc(url(m.mid))} ${num(m.midw,1200)}w, ${esc(url(m.src))} ${num(m.w,1920)}w" sizes="100vw"`:'';
  const crop=/^\d+\/\d+$/.test(m.crop||'')?` style="aspect-ratio:${m.crop};object-fit:cover"`:'';
  return `<button class="z" data-z="${esc(url(m.src))}" data-t="${esc(title)}"><img loading="lazy" src="${esc(url(m.src))}"${set} width="${num(m.w,16)}" height="${num(m.h,9)}"${crop} alt="${esc(m.alt)}"></button>`;
};
const meta=p=>{const l=safeLink(p.link),yt=/youtu\.?be/.test(l);
  return `<p class="meta">${(p.lines||[]).filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}${l?`<a href="${esc(l)}" target="_blank" rel="noopener">${yt?'Watch on YouTube':'Open link'}</a>`:''}</p>`};
const layouts=['overlay','below','side','inset','gallery'];
function piece(p){
  const ms=p.media||[],m=ms[0],h=`<h2>${esc(p.title)}</h2>`,cap=`<div class="cap">${h}${meta(p)}</div>`;
  const lay=layouts.includes(p.layout)?p.layout:'below';
  let body;
  if(!m)body=`<div class="none">${h}<p>No image yet</p></div>`;
  else if(lay==='gallery')body=`<div class="head">${h}${meta(p)}</div>${ms.map((x,i)=>`<figure class="view"><div class="frame"${x.w<1300?` style="--max:${Math.round(num(x.w,900)*1.4)}px"`:''}>${pic(x,p.title+(x.label?', '+x.label.toLowerCase():''),1)}</div><figcaption><b>${esc(x.label||'')}</b><span>${i+1} / ${ms.length}</span></figcaption></figure>`).join('')}`;
  else if(lay==='overlay')body=pic(m,p.title,1)+cap;
  else if(lay==='below')body=pic(m,p.title,1)+`<div class="row">${h}${meta(p)}</div>`;
  else if(lay==='side')body=`<div class="in">${cap}${pic(m,p.title,1)}</div>`;
  else body=`<div class="in">${pic(m,p.title)}${cap}</div>`;
  const el=document.createElement('section');
  el.id=p.id;el.dataset.id=p.id;el.className=`blk piece ${lay} ${p.text==='dark'?'dark':'light'}${m&&m.h>m.w?' tall':''}`;
  el.style.setProperty('--bg',hex(p.bg));el.innerHTML=body;
  el.querySelectorAll('video').forEach(v=>{
    const b=v.nextElementSibling,set=()=>{b.textContent=v.paused?'Play':'Pause';v.parentNode.classList.toggle('held',v.paused)};
    const flip=()=>{if(window.siteEditing)return;v.paused?v.play().catch(()=>{}):v.pause()};
    v.addEventListener('pause',()=>{if(v._on&&!document.hidden)v._held=true;set()});
    v.addEventListener('play',()=>{v._held=false;set()});
    v.onclick=flip;b.onclick=flip;set();
    pio.observe(v);if(!calm)vio.observe(v);
  });
  return el;
}
// Animations play only while on screen; a manual pause sticks.
const vio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{
  v._on=on;if(on&&!v._held)v.play().catch(()=>{});else if(!on)v.pause();
}),{threshold:.35});
// Preview frames load only when a video is within a screen or two of the viewport.
const pio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{
  if(on&&v.dataset.poster){v.poster=v.dataset.poster;pio.unobserve(v)}
}),{rootMargin:'1800px 0px'});

const names={stills:'Stills',animation:'Animation'},kinds=shown=>Object.keys(names).filter(k=>shown.some(p=>p.section===k));
const cover=p=>{const x=p.media?.[p.cover]||p.media?.[0];return x?`<img src="${esc(url(x.thumb||x.poster||x.src))}" alt="" loading="lazy"${/^\d+% \d+%$/.test(x.pos||'')?` style="object-position:${x.pos}"`:''}>`:'<i></i>'};
const make=(tag,cls,html,id)=>{const e=document.createElement(tag);e.className=cls;if(id)e.id=id;e.innerHTML=html;return e};
function top(c,shown){
  const s=c.site,h=c.hero,m=h.media||{};
  const el=make('header','blk hero',`<img src="${esc(url(m.src))}"${m.mid?` srcset="${esc(url(m.mid))} ${num(m.midw,1200)}w, ${esc(url(m.src))} ${num(m.w,1920)}w" sizes="100vw"`:''} style="object-position:${num(h.x,50)}% ${num(h.y,50)}%" alt="${esc(m.alt)}" fetchpriority="high">
<nav><span>${esc(s.years)}</span><div>${kinds(shown).map(k=>`<a href="#${k}">${names[k]}</a>`).join('')}</div></nav>
<div class="name"><h1>${esc(s.name)}<br>${esc(s.tagline)}</h1><p>${esc(s.intro)} <span style="white-space:nowrap">${esc(s.years)}</span></p></div>
<div class="about"><span>${h.title?`Behind the title: ${esc(h.title)}. `:''}${esc(h.note)}</span>${m.src?`<button data-z="${esc(url(m.src))}" data-t="${esc(h.title)}">See ${esc(h.title||'it')} in full</button>`:''}</div>`,'top');
  el.dataset.id='top';return el;
}
// Contents: every work by name, in two columns.
const index=shown=>make('nav','blk index',kinds(shown).map(k=>{const ps=shown.filter(p=>p.section===k);
  return `<div><h3><span>${names[k]}</span><span>${ps.length} work${ps.length>1?'s':''}</span></h3>${ps.map(p=>`<a href="#${esc(p.id)}">${cover(p)}<b class="d">${esc(p.title)}</b><small>${esc((p.lines||[]).filter(Boolean)[0]||'')}</small></a>`).join('')}</div>`}).join(''));
const band=(k,n)=>make('div','blk band',`<span class="d">${names[k]}</span><span class="count">${n} work${n>1?'s':''}</span>`);
const rail=shown=>make('div','rail',`<ol>${shown.map(p=>`<li><a href="#${esc(p.id)}"><span>${esc(p.short||p.title)}</span><i></i></a></li>`).join('')}</ol>`);
// Redraws only the sections whose content changed, so the preview keeps its place.
let drawn=new Map();
function render(c){
  const shown=c.pieces.filter(p=>!p.hidden),next=new Map(),use=(k,sig,make)=>{const o=drawn.get(k);const r=o&&o.sig===sig?o:{sig,el:make()};next.set(k,r);return r.el};
  const group=k=>{let g=root.querySelector(':scope>#'+k)||Object.assign(document.createElement('div'),{id:k});
    const els=shown.filter(p=>(p.section==='animation')===(k==='animation')).map(p=>use(p.id,JSON.stringify(p),()=>piece(p)));
    if(els.length)els.unshift(use('band-'+k,String(els.length),()=>band(k,els.length)));
    if(els.length!==g.children.length||els.some((e,i)=>g.children[i]!==e))g.replaceChildren(...els);return g};
  const f=use('foot',JSON.stringify(c.site),()=>{return make('footer','blk',`<p class="d">${esc(c.site.name)}</p><div><span>${esc(c.site.tagline)}, ${esc(c.site.years)}</span><a href="#top">Back to top</a></div>`)});
  const list=JSON.stringify(shown.map(p=>[p.id,p.short,p.title,p.section,p.cover,p.lines?.[0],p.media?.[p.cover||0]]));
  const all=[use('rail',list,()=>rail(shown)),use('top',JSON.stringify([c.site,c.hero,kinds(shown)]),()=>top(c,shown)),use('index',list,()=>index(shown)),group('stills'),group('animation'),f];
  if(all.length!==root.children.length||all.some((e,i)=>root.children[i]!==e))root.replaceChildren(...all);
  drawn=next;
  const d=Math.max(0,Math.min(95,num(c.site.dim,70)));
  root.classList.toggle('focusing',d>0);root.style.setProperty('--dim-to',1-d/100);aim();
}
// The artwork crossing the middle of the screen is in focus. Near the end of the page that line slides down, so the last piece gets its turn on tall screens.
let aiming=0;
function aim(){if(aiming)return;aiming=requestAnimationFrame(()=>{aiming=0;
  const h=innerHeight,left=document.documentElement.scrollHeight-h-scrollY,line=Math.max(h/2,h-left);
  const off=e=>{const r=e.getBoundingClientRect();return Math.max(r.top-line,line-r.bottom,0)},near=l=>l.reduce((a,v)=>!a||off(v)<off(a)?v:a,null);
  const els=[...root.querySelectorAll('.hero,.index,.band,.piece')],hit=near(els);
  els.forEach(e=>e.classList.toggle('lit',e===hit));
  // Inside a piece with several views, the view nearest that line is the one in focus.
  const views=hit?[...hit.querySelectorAll('.view')]:[],view=near(views);views.forEach(v=>v.classList.toggle('lit',v===view));
  root.querySelector('footer')?.classList.toggle('lit',left<60);
  root.querySelectorAll('.rail a').forEach(a=>a.classList.toggle('on',a.hash==='#'+hit?.id))})}
addEventListener('scroll',aim,{passive:true});addEventListener('resize',aim);new ResizeObserver(aim).observe(root);

const box=$('x-box'),pan=$('x-pan'),img=$('x-img');let list=[],cur=0;
const size=b=>{pan.classList.toggle('big',b);$('x-size').textContent=b?'Fit to screen':'Actual size'};
const show=i=>{cur=(i+list.length)%list.length;const b=list[cur];size(false);img.src=b.dataset.z;img.alt=b.querySelector('img')?.alt||b.dataset.t;$('x-title').textContent=b.dataset.t;$('x-count').textContent=`${cur+1} / ${list.length}`};
root.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b||window.siteEditing)return;list=[...root.querySelectorAll('[data-z]')];show(list.indexOf(b));box.showModal()});
const flip=e=>{const big=!pan.classList.contains('big'),r=img.getBoundingClientRect(),x=e?(e.clientX-r.left)/r.width:.5,y=e?(e.clientY-r.top)/r.height:.5;size(big);if(big){pan.scrollLeft=x*pan.scrollWidth-pan.clientWidth/2;pan.scrollTop=y*pan.scrollHeight-pan.clientHeight/2}};
img.onclick=flip;$('x-size').onclick=()=>flip();$('x-prev').onclick=()=>show(cur-1);$('x-next').onclick=()=>show(cur+1);$('x-close').onclick=()=>box.close();
box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});

(async()=>{
  let c;
  try{const r=await fetch('content.json');if(!r.ok)throw 0;c=await r.json();render(c)}
  catch{root.innerHTML='<p class="wait">The gallery did not load. Reload the page to try again.</p>';return}
  if(location.hash.length>1&&location.hash!=='#edit')document.getElementById(location.hash.slice(1))?.scrollIntoView();
  // The editor exists only for people who can publish this page.
  const user=await window.claude?.use?.('user');
  if(!user||!(await user.canEdit()))return;
  return;const b=$("x-edit");b.hidden=false;
  const open=()=>{
    if(window.siteEditor)return window.siteEditor.open();
    b.disabled=true;window.siteKit={content:c,render,blobs,url,esc,safeLink};
    document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:'editor.css'}));
    const s=Object.assign(document.createElement('script'),{src:'editor.js'});
    s.onload=()=>{b.disabled=false};s.onerror=()=>{b.disabled=false;b.textContent='Editor did not load. Try again'};document.body.append(s);
  };
  b.onclick=open;if(location.hash==='#edit')open();
})();
}
