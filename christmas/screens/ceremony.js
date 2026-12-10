import {ornamentIcon} from '../scene/art.js';
import {letter} from './letter.js';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function animate(node,frames,options){
  if(reduced()||!node?.isConnected)return;
  await node.animate(frames,{easing:'cubic-bezier(.22,.7,.25,1)',...options}).finished.catch(()=>{});
}
export function envelope(card){
  const wrap=document.createElement('div');wrap.className='envelope-wrap';
  wrap.innerHTML='<div class="envelope-paper" aria-hidden="true"><span>CHRISTMAS POST</span><i></i><i></i><i></i></div><div class="envelope-body" aria-hidden="true"></div><div class="envelope-flap" aria-hidden="true"></div><button class="wax-seal" aria-label="Break the seal and open your letter"><span>✦</span></button><p class="envelope-caption"></p>';
  wrap.style.setProperty('--seal-color',card.color==='Ice blue'?'#688c9d':'#a44740');
  return wrap;
}
const opened=new Set();
export function showEnvelope(sheet,card,key){
  let wasOpened=opened.has(key);
  try{wasOpened=wasOpened||localStorage.getItem(key)==='opened';}catch{}
  function showLetter(){
    const book=letter(card);book.classList.add('letter-reader');
    sheet.replaceChildren(book);
    return book;
  }
  const readable=typeof card.message==='string'&&!card.sealed;
  if(readable&&wasOpened){showLetter();return;}
  const packet=envelope(card),seal=packet.querySelector('button'),caption=packet.querySelector('p');
  caption.textContent=card.sealed?'Sealed until Christmas morning':readable?'A letter from '+card.name:'A private letter for the tree owner';
  seal.disabled=!readable;
  if(!readable)seal.setAttribute('aria-label',caption.textContent);
  sheet.replaceChildren(packet);
  let opening=false;
  seal.onclick=async()=>{
    if(opening)return;opening=true;seal.disabled=true;
    await animate(seal,[{transform:'translate(-50%,-50%) rotate(0) scale(1)',opacity:1},{transform:'translate(calc(-50% + 16px),calc(-50% + 28px)) rotate(18deg) scale(.86)',opacity:0}],{duration:270,fill:'forwards'});
    if(!packet.isConnected)return;
    packet.classList.add('unsealed');
    await animate(packet.querySelector('.envelope-flap'),[{transform:'rotateX(0deg)'},{transform:'rotateX(-172deg)'}],{duration:430,fill:'forwards'});
    await animate(packet.querySelector('.envelope-paper'),[{transform:'translateY(0)'},{transform:'translateY(-85px)'}],{duration:440,fill:'forwards'});
    if(!packet.isConnected)return;
    opened.add(key);
    try{localStorage.setItem(key,'opened');}catch{}
    const book=showLetter();
    await animate(book,[{opacity:0,transform:'translateY(14px) scale(.98)'},{opacity:1,transform:'none'}],{duration:300});
  };
}
export async function sealForTree(dialog,card){
  if(reduced())return null;
  const sheet=dialog.querySelector('#sheet'),stage=document.createElement('div');
  stage.className='posting-scene';
  const packet=envelope(card);packet.classList.add('unsealed','posting-envelope');
  packet.querySelector('button').disabled=true;
  packet.querySelector('p').textContent='Sealing your Christmas note';
  stage.append(packet);
  const charm=document.createElement('div');charm.className='posting-charm';charm.innerHTML=ornamentIcon(card.kind,card.color);stage.append(charm);
  sheet.replaceChildren(stage);
  const paper=packet.querySelector('.envelope-paper'),flap=packet.querySelector('.envelope-flap'),seal=packet.querySelector('.wax-seal');
  paper.style.transform='translateY(-55px)';flap.style.transform='rotateX(-172deg)';seal.style.opacity='0';
  await animate(paper,[{transform:'translateY(-55px)'},{transform:'translateY(0)'}],{duration:380,fill:'forwards'});
  await animate(flap,[{transform:'rotateX(-172deg)'},{transform:'rotateX(0deg)'}],{duration:350,fill:'forwards'});
  await animate(seal,[{opacity:0,transform:'translate(-50%,-50%) scale(1.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(.94)',offset:.8},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:260,fill:'forwards'});
  packet.querySelector('p').textContent='Tucking it into your ornament';
  await Promise.all([
    animate(packet,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(24px) scale(.12)'}],{duration:400,fill:'forwards'}),
    animate(charm,[{opacity:0,transform:'translate(-50%,20px) scale(.65)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:440,delay:120,fill:'forwards'})
  ]);
  const rect=charm.getBoundingClientRect();
  return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
}
export async function hangOnBranches(card,origin,target){
  if(!target)return;
  if(reduced()||!origin)return;
  const rect=target.getBoundingClientRect(),size=Math.max(28,rect.width);
  const flying=document.createElement('div');flying.className='delivery-flight';flying.innerHTML=ornamentIcon(card.kind,card.color);
  flying.style.width=size+'px';flying.style.height=size+'px';document.body.append(flying);
  target.style.opacity='0';
  try{
    const x=rect.left+rect.width/2-size/2,y=rect.top+rect.height/2-size/2;
    await animate(flying,[{transform:'translate('+(origin.x-size/2)+'px,'+(origin.y-size/2)+'px) scale(2)',opacity:1},{transform:'translate('+x+'px,'+y+'px) scale(1)',opacity:1}],{duration:720,fill:'forwards'});
  }finally{target.style.removeProperty('opacity');flying.remove();}
  await animate(target.querySelector('.charm'),[{rotate:'-9deg'},{rotate:'5deg',offset:.42},{rotate:'-2deg',offset:.72},{rotate:'0deg'}],{duration:700});
}
export function cursorSparkles(){
  let last=0,previous=null,count=0;
  document.addEventListener('pointermove',event=>{
    if(reduced()||event.pointerType==='touch'||performance.now()-last<75||count>=16)return;
    const distance=previous?Math.hypot(event.clientX-previous.x,event.clientY-previous.y):0;
    previous={x:event.clientX,y:event.clientY};
    if(distance<4||!event.target.closest('button,a,.hanging,.stationery,.envelope-wrap'))return;
    last=performance.now();
    const dot=document.createElement('span');dot.className='cursor-sparkle';dot.setAttribute('aria-hidden','true');
    dot.style.left=event.clientX+'px';dot.style.top=event.clientY+'px';
    (event.target.closest('dialog')??document.body).append(dot);count++;
    animate(dot,[{opacity:0,transform:'scale(.4)'},{opacity:.8,transform:'translate(-2px,-3px) scale(1)',offset:.2},{opacity:0,transform:'translate(-5px,-11px) scale(.2)'}],{duration:540}).finally(()=>{dot.remove();count--;});
  },{passive:true});
}
