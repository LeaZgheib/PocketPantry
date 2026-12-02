import {daysLeft,locations,localDate,relative,sorted,status} from './rules.js';
import {lookup} from './lookup.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#confirm');
const key = 'pocketpantry.items.v1';
const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let items = [];
let loadFailed = false;
try { items = JSON.parse(localStorage.getItem(key) || '[]'); if(!Array.isArray(items)) throw Error(); }
catch { items=[]; loadFailed=true; }
let request, camera, generation=0, timer;
function notify(message){ clearTimeout(timer); $('toast').textContent=message; timer=setTimeout(()=>$('toast').textContent='',2400); }
function save(next){
  try { if(loadFailed) throw Error(); localStorage.setItem(key,JSON.stringify(next));items=next;return true; }
  catch { notify('Could not save. Check device storage.');return false; }
}
function header(title,subtitle,extra='',home=false){
  return '<header class="hero">'+(home?'<div class="brand"><span class="mark" aria-hidden="true">❧</span>PocketPantry</div>':'<button class="back" id="back">‹ Back</button>')+'<h1>'+escape(title)+'</h1><p>'+escape(subtitle)+'</p>'+extra+'</header>';
}
function badge(label){return '<span class="badge '+label.toLowerCase()+'">'+label+'</span>';}
const pretty = iso => new Date(iso+'T12:00:00').toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});
const symbol = place => ({Fridge:'❄',Freezer:'❅',Pantry:'▤'}[place] || '▤');
function list(){
  const counts={Expired:0,Soon:0,OK:0};
  for(const item of items) counts[status(daysLeft(item.expiry))]++;
  const stats='<div class="stats">'+Object.entries(counts).map(([s,n])=>'<span class="'+s.toLowerCase()+'">'+n+' '+s+'</span>').join('')+'</div>';
  const rows=sorted(items).map(item=>{
    const days=daysLeft(item.expiry);
    return '<button class="row" data-id="'+escape(item.id)+'"><span class="tile" aria-hidden="true">'+symbol(item.place)+'</span><span class="rowbody"><b class="itemname">'+escape(item.name)+'</b><small>'+escape(item.place)+'</small></span><span class="right">'+badge(status(days))+'<small>'+relative(days)+'</small></span></button>';
  }).join('');
  app.innerHTML=header('PocketPantry ('+items.length+')',new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}),stats,true)+'<section class="section"><div class="toolbar"><div><h2>On the shelf</h2><small>Earliest expiry first</small></div><button id="add" class="primary">＋ Add item</button></div>'+(loadFailed?'<p role="alert">Could not read saved items. Check device storage.</p>':rows || '<div class="empty"><span class="mark" aria-hidden="true">❧</span><h2>Your pantry is empty.</h2><p class="hint">Add your first food to track its expiry.</p></div>')+'</section>';
  $('add').onclick=()=>location.hash='add';
  for(const row of app.querySelectorAll('[data-id]'))row.onclick=()=>location.hash='item/'+row.dataset.id;
}
function details(item){
  const days=daysLeft(item.expiry);
  const info=(label,value)=>'<div class="info"><span>'+label+'</span><strong>'+escape(value)+'</strong></div>';
  app.innerHTML=header(item.name,'Item details')+'<section class="section"><div class="panel">'+badge(status(days))+info('Expires',pretty(item.expiry))+info('Time left',relative(days))+info('Storage location',item.place)+info('Barcode',item.barcode||'—')+'</div><div class="actions"><button class="primary" id="edit">Edit</button><button class="danger" id="remove">Delete</button></div></section>';
  $('back').onclick=()=>location.hash='';
  $('edit').onclick=()=>location.hash='edit/'+item.id;
  $('remove').onclick=()=>{
    $('confirmTitle').textContent='Delete '+item.name+'?';
    dialog.showModal();$('cancelDelete').focus();
    $('deleteNow').onclick=()=>{if(save(items.filter(x=>x.id!==item.id))){dialog.close();location.hash='';notify('Item deleted');}};
  };
}
$('cancelDelete').onclick=()=>dialog.close();
function form(item){
  app.innerHTML=header(item?'Edit item':'Add an item',item?'Update this food on your shelf.':'Record a food and its expiry date.')+`
  <section class="section"><form novalidate id="foodForm">
  <div class="panel lookup"><h2>Barcode lookup</h2><label for="barcode">Barcode (optional)</label>
  <div class="group"><input inputmode="numeric" id="barcode" aria-describedby="lookupMessage"><button type="button" id="find">Look up</button></div>
  <button class="scan" id="scan" type="button">Scan with camera</button><video hidden playsinline muted id="video"></video><div role="status" id="lookupMessage"></div></div>
  <div class="panel"><label for="name">Food name</label><input id="name" placeholder="e.g. Greek yogurt" aria-describedby="nameError"><div class="error" id="nameError"></div>
  <label for="expiry">Expiry date</label><input id="expiry" type="date" aria-describedby="expiryError"><div class="error" id="expiryError"></div>
  <label for="place">Storage location</label><select id="place" aria-describedby="placeError"><option value="">Choose a location</option></select><div class="error" id="placeError"></div></div>
  <button class="primary wide" type="submit">Save item</button></form></section>`;
  for(const place of locations)$('place').add(new Option(place,place));
  for(const field of ['name','expiry','place','barcode'])$(field).value=item?.[field]||'';
  if(!item)$('expiry').min=localDate();
  $('back').onclick=()=>location.hash=item?'item/'+item.id:'';
  $('foodForm').onsubmit=event=>{
    event.preventDefault();
    const name=$('name').value.trim(),expiry=$('expiry').value,place=$('place').value;
    const errors={name:!name?'Enter a food name.':Array.from(name).length>40?'Use at most 40 characters.':'',expiry:!expiry?'Choose an expiry date.':!item && expiry<localDate()?'Choose today or a future date.':'',place:locations.includes(place)?'':'Choose a storage location.'};
    for(const [field,message] of Object.entries(errors)){ $(field+'Error').textContent=message;$(field).setAttribute('aria-invalid',Boolean(message)); }
    const first=Object.keys(errors).find(f=>errors[f]);if(first){$(first).focus();return;}
    const entry={id:item?.id||crypto.randomUUID(),name,expiry,place,barcode:$('barcode').value.trim()};
    if(save(item?items.map(x=>x.id===item.id?entry:x):[...items,entry])){location.hash=item?'item/'+item.id:'';notify(item?'Changes saved':'Item added');}
  };
  $('find').onclick=async()=>{
    const code=$('barcode').value.trim(), message=$('lookupMessage'),button=$('find'),name=$('name');
    if(!code){message.textContent='Enter a barcode to look up.';return;}
    request?.abort();const controller=new AbortController();request=controller;
    const timeout=setTimeout(()=>controller.abort(),12000);
    button.disabled=true;button.innerHTML='<span class="spin"></span> Looking up';message.textContent='';
    try{
      const result=await lookup(code,controller.signal);
      if($('barcode')?.value.trim()!==code)return;
      if(result){name.value=result;message.textContent='Product name filled in.';}else message.textContent='Product not found.';
    }catch{message.textContent='No connection, try again.';}
    finally{clearTimeout(timeout);button.disabled=false;button.textContent='Look up';}
  };
  $('scan').onclick=async()=>{
    const video=$('video'),message=$('lookupMessage'),button=$('scan');
    if(camera){stopCamera();video.hidden=true;button.textContent='Scan with camera';return;}
    const current=generation;button.disabled=true;video.hidden=false;message.textContent='Point the camera at a product barcode.';
    try{
      const {startScan}=await import('./camera.js');
      if(current!==generation)return;
      let detected=false;
      const controls=await startScan(video,code=>{
        if(current!==generation||detected)return;
        detected=true;camera=null;video.hidden=true;button.textContent='Scan with camera';$('barcode').value=code;$('find').click();
      });
      if(detected||current!==generation)controls.stop();else {camera=controls;button.textContent='Stop camera';}
    }catch{video.hidden=true;message.textContent='Camera unavailable. Allow camera access or type the barcode.';}
    finally{button.disabled=false;}
  };
}
function stopCamera(){camera?.stop();camera=null;}
function render(){
  generation++;stopCamera();request?.abort();if(dialog.open)dialog.close();
  const [page,id]=location.hash.slice(1).split('/');
  const item=items.find(x=>x.id===id);
  if(page==='add')form();else if(page==='edit'&&item)form(item);else if(page==='item'&&item)details(item);else list();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
let previousDay=localDate();
function refreshDay(){const today=localDate();if(today===previousDay)return;previousDay=today;if($('expiry')){if(location.hash==='#add')$('expiry').min=today;}else render();}
setInterval(refreshDay,30000);document.addEventListener('visibilitychange',refreshDay);
render();
