const $=s=>document.querySelector(s);
const icon=id=>'<svg width="16" height="16" aria-hidden="true"><use href="#i-'+id+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
const symbols={Paper:'file-text',Code:'github',Project:'globe','X post':'x',Model:'arrow-up-right'};
const modal=$('#figure');
const scholarLink=$('h1 a');
function person(label){
 const name=label.replace(/[*]$/,'').replace('Yuan-Sen','Yuan-sen');
 const url=profiles[name];
 if(name==='Yuwei Yang')return '<strong><a class="person" href="'+scholarLink.href+'" title="'+scholarLink.title+'">'+label+'</a></strong>';
 if(!url)return label;
 const host=new URL(url).hostname;
 const source=host==='scholar.google.com'?'Google Scholar':'Personal homepage';
 return '<a class="person" href="'+url+'" title="'+name+' · '+source+'">'+label+'</a>';
}
document.querySelectorAll('[data-person]').forEach(el=>el.outerHTML=person(el.textContent));
function resourceLinks(links){
 return Object.entries(links).map(([k,u])=>`<a href="${u}" title="${k==='Data'?'View data on Hugging Face':u.startsWith('https://huggingface')?'Hugging Face · '+u.split('/').pop():k}">${icon(symbols[k]||'huggingface')}${k}</a>`).join('');
}
function render(){
 $('#papers').innerHTML=publications.map((p,i)=>`
 ${!i||publications[i-1].year!==p.year?`<div class="yearline">${p.year}</div>`:''}
 <article id="paper-${p.id}">
  <button class="thumb" aria-label="Expand figure for ${p.title}" data-id="${p.id}">
  <img src="assets/${p.figure || p.id + ".png"}" alt="${p.figureAlt||`Figure from ${p.title}`}" loading="${p.id<2?'eager':'lazy'}"><span>${icon('zoom-in')}</span></button>
  <div class="paper">
   <div class="venue"><b>${p.venue} ${p.year}</b>${p.id===7?' <em>Highlight · Top 2.5%</em>':''}</div>
   <h3><a href="${p.links.Paper}">${p.title}</a></h3>
   <div class="authors">${p.authors.split(', ').map(person).join(', ')}</div>
   <div class="links">${resourceLinks(p.links)}</div>
  </div>
 </article>`).join('');
}
$('#papers').onclick=e=>{
 const b=e.target.closest('.thumb');if(!b)return;
 const p=publications.find(v=>v.id===Number(b.dataset.id));
 $('#figure img').src=b.querySelector('img').src;$('#figure img').alt=b.querySelector('img').alt;
 $('#figure h3').textContent=p.title;$('#figure .links').innerHTML=resourceLinks(p.links);
 modal.showModal();
};
$('#figure button').onclick=()=>modal.close();
modal.onclick=e=>{if(e.target===modal)modal.close()};
const sections=[...document.querySelectorAll('main > section[id]')].filter(section=>document.querySelector('nav a[href="#'+section.id+'"]')).reverse();
function navState(){
 const active=scrollY+innerHeight>=document.documentElement.scrollHeight-2?'education':sections.find(section=>section.getBoundingClientRect().top<100)?.id||'top';
 document.querySelectorAll('nav a[href^="#"]').forEach(a=>a.classList.toggle('current',a.hash==='#'+active))
}
addEventListener('scroll',navState,{passive:true});
render();navState();

const craftSlides={
 0:{title:'Canva Craft · Launch gallery',text:'Craft plans an image’s layout and typography before rendering it.'},
 3:{title:'Canva Research · #2',text:'At Craft’s debut, Canva Research ranked second among image generation labs.'},
 4:{title:'Canva Craft · #4',text:'Craft ranked fourth among individual image generation models at launch.'}
};
const tabs=[...document.querySelectorAll('#craft [data-img]')];
const preview=$('#craft .slides');
const craftImages=[...preview.querySelectorAll('img')];
let craftImage=craftImages[0];
function updatePreview(){
 const failed=craftImage.complete && !craftImage.naturalWidth;
 preview.toggleAttribute('data-error',failed);
 preview.setAttribute('aria-label',(failed?'Retry loading ':'Enlarge ')+craftImage.alt);
}
craftImages.forEach(image=>{
 image.onload=image.onerror=updatePreview;
});
function selectSlide(button){
 const id=button.dataset.img;
 const slide=craftSlides[id];
 tabs.forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
 craftImage=craftImages.find(image=>image.dataset.slide===id);
 craftImages.forEach(image=>image.hidden=image!==craftImage);
 updatePreview();
 $('#craft .craft-info strong').textContent=slide.title;
 $('#craft .craft-info p').textContent=slide.text;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  craftImage.getAnimations().forEach(effect=>effect.cancel());
  craftImage.animate([{opacity:.45},{opacity:1}],{duration:180});
 }
}
tabs.forEach((button,index)=>{
 button.onclick=()=>selectSlide(button);
 button.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const next=tabs[(index+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length];
  next.focus();
  next.click();
 };
});
selectSlide(tabs[0]);
preview.onclick=()=>{
 if(preview.hasAttribute('data-error')){
  craftImage.src=craftImage.src;
  return;
 }
 $('#figure img').src=craftImage.src;
 $('#figure img').alt=craftImage.alt;
 $('#figure h3').textContent=$('#craft .craft-info strong').textContent+' · DesignArena, Oct 2026';
 $('#figure .links').innerHTML=resourceLinks({Project:$('#craft h3 a').href});
 modal.showModal();
};
const palettes=[...document.querySelectorAll('.palettes button')];
palettes.forEach(button=>button.onclick=()=>{
 palettes.forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
 $('.poster').dataset.theme=button.textContent;
});
