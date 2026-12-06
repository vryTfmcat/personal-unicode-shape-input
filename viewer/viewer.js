'use strict';
const D=window.V8_DATA;
const ABC='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const names={G:'几何符号',T:'文字 T',X:'文字 X',Z:'汉字',Y:'谚文',W:'西夏文',V:'契丹小字与余项'};
const $=id=>document.getElementById(id);
const map=document.body.dataset.view==='map';
const byLayer=Object.fromEntries(Object.keys(names).map(key=>[key,[]]));
const byChar=new Map();
for(const row of D.rows){
  byLayer[row[2]].push(row);
  byChar.set(row[0],row);
}
let layer='G',order='BCDA',results=[],shown=0,selected='',dk='',prefix='';
function button(text,fn){
  const el=document.createElement('button');
  el.type='button'; el.textContent=text; el.addEventListener('click',fn);
  return el;
}
function setPressed(parent,value){
  for(const b of parent.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.key===value));
}
function code(row){return order==='BCDA'?row[3]:row[3].slice(-1)+row[3].slice(0,3);}
function resetSelected(key){
  layer=key; selected=''; dk=''; prefix='';
  setPressed($('layers'),key);
  if(map){drawMatrix(); view(byLayer[key],key+' 层');}
  else { $('query').value=''; drawKeys(); view(byLayer[key],key+' 层');}
}
for(const [key,label] of Object.entries(names)){
  const b=button(key+' '+label,()=>resetSelected(key));
  b.dataset.key=key; $('layers').append(b);
}
function drawKeys(){
  const root=$('browsekeys'); root.replaceChildren();
  if(prefix) root.append(button('返回 '+(prefix.slice(0,-1)||'起点'),()=>{prefix=prefix.slice(0,-1); showPrefix();}));
  if(prefix.length>=4)return;
  const counts=new Map();
  for(const row of byLayer[layer]){
    const value=code(row);
    if(value.startsWith(prefix)) counts.set(value[prefix.length],1+(counts.get(value[prefix.length])||0));
  }
  for(const key of ABC){
    if(!counts.has(key))continue;
    root.append(button(key+' '+counts.get(key),()=>{prefix+=key;showPrefix();}));
  }
}
function showPrefix(){
  $('query').value='';
  drawKeys();
  view(byLayer[layer].filter(r=>code(r).startsWith(prefix)),layer+' 层 · '+(prefix||'全部'));
}
function search(e){
  e.preventDefault();
  const raw=$('query').value.trim(), q=raw.toUpperCase();
  prefix=''; drawKeys();
  if(!q){view(byLayer[layer],layer+' 层');return;}
  if(/^U\+[0-9A-F]{1,6}$/.test(q)){
    const exact=byChar.get('U+'+q.slice(2).padStart(4,'0'));
    view(exact?[exact]:[],'码位 '+q);return;
  }
  if(Array.from(raw).length===1){
    const exact=byChar.get('U+'+raw.codePointAt(0).toString(16).toUpperCase().padStart(4,'0'));
    if(exact||!/^[A-Z]$/.test(q)){view(exact?[exact]:[],'字符 '+raw);return;}
  }
  const hits=byLayer[layer].filter(r=>code(r).startsWith(q)||r[4].includes(q));
  view(hits,layer+' 层 · '+q);
}
function axis(value){
  const el=document.createElement('span');el.className='axis';el.textContent=value;return el;
}
function drawMatrix(){
  const root=$('matrix'); root.replaceChildren(axis('B/C'));
  for(const c of ABC)root.append(axis(c));
  const cells=new Map();
  for(const row of byLayer[layer]){
    const k=row[3].slice(0,2);
    if(!cells.has(k))cells.set(k,[]);
    cells.get(k).push(row);
  }
  for(const b of ABC){
    root.append(axis(b));
    for(const c of ABC){
      const key=b+c,cur=cells.get(key);
      if(!cur){
        const empty=document.createElement('span');empty.className='empty';root.append(empty);continue;
      }
      const el=button(cur.length,()=>cell(key,cur));
      el.title=key+' · '+cur.length+' 字';el.setAttribute('aria-label',el.title);
      el.dataset.key=key;el.dataset.level=cur.length>100?'3':cur.length>25?'2':'1';
      root.append(el);
    }
  }
  setPressed(root,selected);
}
function cell(key, rows){
  selected=key;dk='';
  setPressed($('matrix'),key);
  view(rows,layer+' 层 · BC '+key,true);
}
function card(row){
  const item=document.createElement('div');item.className='card';item.dataset.cp=row[0];
  const glyph=document.createElement('div');glyph.className='glyph';
  if(row[5]>=0){
    const page=String(row[5]).padStart(2,'0'),slot=row[6];
    glyph.style.backgroundImage='url("sprites/s'+page+'.png")';
    glyph.style.backgroundPosition=(-32*(slot%50))+'px '+(-32*Math.floor(slot/50))+'px';
    glyph.setAttribute('role','img');glyph.setAttribute('aria-label',row[0]+' 字形');
  }else{glyph.classList.add('missing');glyph.textContent='无墨形';glyph.title='参见 glyph-exceptions.json';}
  const detail=document.createElement('div');
  const main=document.createElement('code');main.textContent=row[0]+' · '+code(row);
  const note=document.createElement('span');note.className='note';
  note.textContent=row[2]+(row[4].length?' · D3 '+row[4].join(' / '):'');
  detail.append(main,note);item.append(glyph,detail);
  return item;
}
function append(){
  const root=$('cards'), batch=document.createDocumentFragment();
  for(const row of results.slice(shown,shown+72))batch.append(card(row));
  shown=Math.min(shown+72,results.length);root.append(batch);
  $('more').hidden=shown>=results.length;
}
function present(rows,label){
  results=rows;shown=0;$('cards').replaceChildren();
  $('stats').textContent=label+' · '+rows.length.toLocaleString('zh-CN')+' 字';
  append();
}
function view(rows,label,drill=false){
  const keys=$('filters');keys.replaceChildren();
  if(drill){
    const all=button('全部 D',()=>{dk='';setPressed(keys,dk);present(rows,label);});
    all.dataset.key='';keys.append(all);
    for(const d of ABC){
      const group=rows.filter(r=>r[3][2]===d);
      if(group.length){
        const btn=button(d+' '+group.length,()=>{dk=d;setPressed(keys,dk);present(group,label+' · D '+d);});
        btn.dataset.key=d;keys.append(btn);
      }
    }
    setPressed(keys,dk);
  }
  present(rows,label);
}
$('more').addEventListener('click',append);
if(!map){
  $('form').addEventListener('submit',search);
  $('order').addEventListener('change',e=>{order=e.target.value; search(e);});
}
resetSelected('G');

