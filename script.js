const $=id=>document.getElementById(id),app=$('app'),home=$('home');
function menu(open){app.classList.toggle('menu',open);$('menub').setAttribute('aria-expanded',open)}
$('menub').onclick=()=>menu(true);$('closem').onclick=$('veil').onclick=()=>menu(false);
document.querySelectorAll('#drawer a').forEach(a=>a.addEventListener('click',()=>menu(false)));
// sahypalar: #okuw, #taslamalar, #taslama-id, #oyna-id, #sikayet-id
let projects=null,inside=0;
async function loadProjects(){
  if(projects)return projects;
  const r=await fetch('taslamalar.json',{cache:'no-cache'});if(!r.ok)throw 0;
  projects=(await r.json()).filter(p=>/^[a-z0-9-]+$/.test(p.id)).sort((a,b)=>b.date.localeCompare(a.date));
  return projects;
}
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const day=d=>d.split('-').reverse().join('.');
function card(p){
  const c=el('article','card'),head=el('div','who'),more=el('a','more');
  more.href='#sikayet-'+p.id;more.setAttribute('aria-label','Şikaýet: '+p.name);
  more.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg>';
  head.append(el('span','',p.owner),more);
  const open=el('a','info');open.href=(p.open?'#taslama-':'#oyna-')+p.id;
  open.append(el('b','',p.name),el('small','',day(p.date)+(p.open?' · Açyk kod':' · Ýapyk kod')));
  c.append(head,open);return c;
}
async function showList(){
  const box=$('plist');
  try{const all=await loadProjects();box.replaceChildren(...all.map(card));if(!all.length)box.append(el('p','','Entek taslama ýok. Ilkinji bolup iberiň.'))}
  catch(e){box.replaceChildren(el('p','','Taslamalar ýüklenmedi. Internedi barlap, gaýtadan açyň.'))}
}
async function showProject(id){
  const box=$('pbody');box.replaceChildren(el('p','','Ýüklenýär...'));
  try{
    const p=(await loadProjects()).find(x=>x.id===id);if(!p)throw 0;
    const play=el('a','big','Oýnat');play.href='#oyna-'+id;
    const parts=[el('h3','',p.name),el('p','',p.owner+' · '+day(p.date)),el('p','',p.about||''),play];
    if(p.open){
      const r=await fetch('taslama-'+id+'.json',{cache:'no-cache'});if(!r.ok)throw 0;
      const src=new TextDecoder().decode(Uint8Array.from(atob((await r.json()).code),c=>c.charCodeAt(0)));
      const copy=el('button','big grey','Kody göçür'),pre=el('pre','code',src);
      copy.onclick=async()=>{
        try{await navigator.clipboard.writeText(src);copy.textContent='Göçürildi'}
        catch(e){const s=getSelection(),g=document.createRange();g.selectNodeContents(pre);s.removeAllRanges();s.addRange(g);copy.textContent='Kod saýlandy, göçüriň'}
      };
      parts.push(copy,pre);
    }
    if(location.hash==='#taslama-'+id)box.replaceChildren(...parts);
  }catch(e){box.replaceChildren(el('p','','Taslama açylmady.'))}
}
let playing='';
function stopPlay(){$('play').classList.remove('on');$('pframe').replaceChildren();playing=''}
function startPlay(id){
  const f=el('iframe');f.src='player.html?p='+encodeURIComponent(id);f.title='Taslama';
  $('pframe').replaceChildren(f);$('play').classList.add('on');playing=id;
  loadProjects().then(a=>$('pname').textContent=(a.find(x=>x.id===id)||{}).name||'').catch(()=>{});
}
function route(){
  const hash=location.hash.slice(1),m=hash.match(/^(taslama|oyna|sikayet)-([a-z0-9-]+)$/),id=m&&m[2];
  if(m&&m[1]==='oyna'){startPlay(id);return}
  stopPlay();
  const e=$(m?m[1]:hash),v=e&&e.classList.contains('view')?e:home;
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x===v));
  if(v!==home)v.scrollTop=0;
  if(v.id==='taslamalar')showList();
  if(v.id==='taslama')showProject(id||'');
  if(v.id==='sikayet'){$('rid').value=id||'';$('rname').textContent='';loadProjects().then(a=>{const p=a.find(x=>x.id===id);if(p)$('rname').textContent=p.name+' ('+p.owner+')'}).catch(()=>{})}
  document.querySelectorAll('#drawer a').forEach(a=>a.getAttribute('href')===(v===home?'#':'#'+v.id)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  menu(false);$('full').style.display='none';
}
$('pclose').onclick=()=>{if(inside)history.back();else location.hash='#taslamalar'};
$('pagain').onclick=()=>startPlay(playing);
addEventListener('hashchange',()=>inside++);
addEventListener('hashchange',route);route();
// soraglar: bir gezekde diňe biri açyk
const qs=[...document.querySelectorAll('.q')];
function closeAll(){qs.forEach(q=>{q.setAttribute('aria-expanded','false');$(q.getAttribute('aria-controls')).classList.remove('show')});home.classList.remove('open');home.scrollTop=0}
qs.forEach(q=>q.onclick=()=>{
  const open=q.getAttribute('aria-expanded')!=='true';
  if(!home.classList.contains('open'))home.style.setProperty('--hero',$('hero').offsetHeight+'px');
  qs.forEach(o=>{o.setAttribute('aria-expanded','false');$(o.getAttribute('aria-controls')).classList.remove('show')});
  if(!open)return closeAll();
  home.classList.add('open');q.setAttribute('aria-expanded','true');const a=$(q.getAttribute('aria-controls'));a.classList.add('show');
  a.scrollIntoView({block:'nearest',behavior:'smooth'});
});
addEventListener('resize',closeAll);
// suraty doly görmek
$('shots').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('full').firstElementChild.src=b.querySelector('img').src;$('full').style.display='flex'};
$('full').onclick=()=>$('full').style.display='none';
addEventListener('keydown',e=>{if(e.key==='Escape'){menu(false);$('full').style.display='none'}});
// formalar (Netlify Forms)
document.querySelectorAll('form.send').forEach(f=>f.onsubmit=async e=>{
  e.preventDefault();const s=f.querySelector('.state'),b=f.querySelector('[type=submit]'),data=new FormData(f);
  const file=f.querySelector('[type=file]');
  if(file){
    const x=file.files[0];
    if(!x||!/\.(tpd|zip)$/i.test(x.name)){s.textContent='Diňe .tpd ýa-da .zip faýly saýlaň.';return}
    if(x.size>7*1024*1024){s.textContent='Faýl 7 MB-dan uly. Suratlary kiçeldiň.';return}
  }
  b.disabled=true;s.textContent='Iberilýär...';
  try{
    const r=await fetch('/',file?{method:'POST',body:data}:{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(data).toString()});
    if(!r.ok)throw 0;
    f.reset();s.textContent='Iberildi. Sag boluň!';
  }catch(err){s.textContent='Iberilmedi. Internedi barlap, gaýtadan synanyşyň.'}
  b.disabled=false;
});

// slaýd suraty: jpg tapylmasa png, jpeg, webp synalýar
document.querySelectorAll('.slide img').forEach((img,i)=>{
  const rest=['png','jpeg','webp'];
  const next=()=>{const e=rest.shift();if(e)img.src='slayd'+(i+1)+'.'+e;else{const b=img.parentNode;b.classList.add('empty-slide');b.textContent='slayd'+(i+1)+' garaşylýar'}};
  img.addEventListener('error',next);
  if(img.complete&&!img.naturalWidth)next();
});

// ýüklenen sany (Netlify Function: /api/dl). Ýalňyşlyk bolsa san görkezilmeýär.
(function(){
  const cnt=document.getElementById('cnt'),dl=document.getElementById('dl');if(!cnt||!dl)return;
  const show=n=>{if(typeof n==='number')cnt.textContent=n+' gezek ýüklendi'};
  fetch('/api/dl').then(r=>r.ok?r.json():null).then(d=>d&&show(d.n)).catch(()=>{});
  dl.addEventListener('click',()=>{
    let done=false;try{done=localStorage.getItem('tpd-dl')==='1'}catch(e){}
    if(done)return;
    fetch('/api/dl',{method:'POST',keepalive:true}).then(r=>r.ok?r.json():null).then(d=>{if(d){show(d.n);try{localStorage.setItem('tpd-dl','1')}catch(e){}}}).catch(()=>{});
  });
})();
