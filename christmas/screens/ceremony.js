import {ornamentIcon} from '../scene/art.js';
import {letter} from './letter.js';

const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const paperSlide='cubic-bezier(.4,0,.6,1)';
function bounds(node){return node?.getBoundingClientRect();}
function fromBounds(from,to){
  return 'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')';
}
export async function animate(node,frames,options){
  if(reduced()||!node?.isConnected)return;
  await node.animate(frames,{easing:'cubic-bezier(.22,.7,.25,1)',...options}).finished.catch(()=>{});
}
export function envelope(card){
  const wrap=document.createElement('div');wrap.className='envelope-wrap';
  wrap.innerHTML='<div class="envelope-back" aria-hidden="true"></div><div class="envelope-paper" aria-hidden="true"><span>CHRISTMAS POST</span><i></i><i></i><i></i></div><div class="envelope-body" aria-hidden="true"></div><div class="envelope-flap" aria-hidden="true"></div><button type="button" class="wax-seal" aria-label="Peel the wax seal"><span class="wax-disc" aria-hidden="true"><span>✦</span></span></button><p class="envelope-caption"></p><p class="peel-prompt" aria-live="polite"></p>';
  wrap.style.setProperty('--seal-color',card.color==='Ice blue'?'#688c9d':'#a44740');
  if(card.color==='Ice blue')wrap.style.setProperty('--seal-glint','#afcad0');
  return wrap;
}
async function foldFlap(packet,open){
  const flap=packet.querySelector('.envelope-flap');
  const start=open?0:-172,end=open?-172:0;
  const rotate=angle=>({transform:'rotateX('+angle+'deg)'});
  await animate(flap,[rotate(start),rotate(-90)],{duration:140,easing:'ease-in',fill:'forwards'});
  // The flap crosses the pocket's plane edge-on, then falls behind the note.
  packet.classList.toggle('unsealed',open);
  await animate(flap,[rotate(-90),rotate(end)],{duration:180,easing:'ease-out',fill:'forwards'});
}
function clearMouth(packet){
  const paper=bounds(packet.querySelector('.envelope-paper'));
  const rim=bounds(packet.querySelector('.envelope-body')).top;
  return 'translateY('+-(paper.bottom-rim+2)+'px)';
}
const opened=new Set();
const peelPoses=[
  {transform:'none',opacity:1,filter:'brightness(1)'},
  {transform:'perspective(120px) rotateX(-25deg) rotate(-5deg)',opacity:1,filter:'brightness(1.07)'},
  {transform:'perspective(120px) rotateX(-64deg) rotate(-11deg)',opacity:1,filter:'brightness(1.16)'},
  {transform:'perspective(120px) translate(-40px,34px) rotateX(-95deg) rotate(-38deg)',opacity:0,filter:'brightness(.86)'}
];
const peelPrompts=['Lift the edge of the seal','Peel the wax back','Pull the seal free'];
export function showEnvelope(sheet,card,key){
  let wasOpened=opened.has(key);
  try{wasOpened=wasOpened||localStorage.getItem(key)==='opened';}catch{}
  function showLetter(){
    const book=letter(card);book.classList.add('letter-reader');
    sheet.replaceChildren(book);
    if(sheet.closest('dialog')?.open){
      const page=book.querySelector('.stationery');
      page.tabIndex=-1;page.focus({preventScroll:true});
    }
    return book;
  }
  const readable=typeof card.message==='string'&&!card.sealed;
  if(readable&&wasOpened){showLetter();return;}
  const packet=envelope(card),seal=packet.querySelector('button'),caption=packet.querySelector('.envelope-caption');
  const wax=seal.firstElementChild,prompt=packet.querySelector('.peel-prompt');
  caption.textContent=card.sealed?'Sealed until Christmas morning':readable?'A letter from '+card.name:'A private letter for the tree owner';
  seal.disabled=!readable;
  if(!readable)seal.setAttribute('aria-label',caption.textContent);
  else prompt.textContent=peelPrompts[0];
  sheet.replaceChildren(packet);
  let peeling=false,step=0;
  seal.onclick=async()=>{
    if(peeling)return;
    peeling=true;
    const pose=peelPoses[++step];
    packet.dataset.peel=step;
    Object.assign(wax.style,pose);
    const frames=step===3?[peelPoses[2],{transform:'perspective(120px) translate(-4px,-6px) rotateX(-76deg) rotate(-15deg)',opacity:1,filter:'brightness(1.19)',offset:.28},pose]:[peelPoses[step-1],pose];
    await animate(wax,frames,{duration:step===3?410:300,easing:'cubic-bezier(.35,.08,.26,1)'});
    if(!packet.isConnected||!sheet.closest('dialog')?.open)return;
    if(step<3){
      prompt.textContent=peelPrompts[step];
      seal.setAttribute('aria-label',peelPrompts[step]);
      peeling=false;return;
    }
    seal.hidden=true;prompt.textContent='';
    const paper=packet.querySelector('.envelope-paper'),lift=clearMouth(packet);
    await Promise.all([
      foldFlap(packet,true),
      animate(paper,[{transform:'translateY(0)'},{transform:lift}],{duration:570,delay:155,easing:paperSlide,fill:'forwards'}),
      animate(caption,[{opacity:1},{opacity:0}],{duration:230,fill:'forwards'})
    ]);
    if(!packet.isConnected||!sheet.closest('dialog')?.open)return;
    opened.add(key);
    try{localStorage.setItem(key,'opened');}catch{}
    const start=bounds(paper),oldPacket=bounds(packet),book=showLetter();
    if(reduced())return;
    const ghost=packet.cloneNode(true);
    ghost.classList.add('envelope-transition');
    ghost.setAttribute('aria-hidden','true');ghost.inert=true;
    ghost.style.cssText+=';left:'+oldPacket.left+'px;top:'+oldPacket.top+'px;width:'+oldPacket.width+'px;height:'+oldPacket.height+'px';
    ghost.querySelector('.envelope-paper').hidden=true;
    ghost.querySelector('.envelope-flap').style.transform='rotateX(-172deg)';
    ghost.querySelector('.wax-seal').hidden=true;
    ghost.querySelector('.envelope-caption').hidden=true;
    sheet.append(ghost);
    const page=book.querySelector('.stationery');
    await Promise.all([
      animate(ghost,[{opacity:1},{opacity:0,transform:'translateY(22px)'}],{duration:320,fill:'forwards'}),
      animate(page,[{transform:fromBounds(start,bounds(page))},{transform:'none'}],{duration:430,easing:paperSlide}),
      animate(book.querySelector('.page-turns'),[{opacity:0},{opacity:1}],{duration:200,delay:235,fill:'both'})
    ]);
    ghost.remove();
  };
}
export async function sealForTree(dialog,card){
  if(reduced())return null;
  const sheet=dialog.querySelector('#sheet'),stage=document.createElement('div');
  const previous=sheet.firstElementChild,previousPaper=previous?.querySelector('.stationery');
  const oldPaper=bounds(previousPaper),oldShell=bounds(dialog);
  const scroll=dialog.scrollTop;
  stage.className='posting-scene';
  const packet=envelope(card);packet.classList.add('unsealed','posting-envelope');
  packet.querySelector('button').disabled=true;
  const caption=packet.querySelector('p');caption.textContent='Sealing your Christmas note';
  stage.append(packet);
  const charm=document.createElement('div');charm.className='posting-charm';charm.innerHTML=ornamentIcon(card.kind,card.color);stage.append(charm);
  sheet.replaceChildren(stage);
  const paper=packet.querySelector('.envelope-paper'),flap=packet.querySelector('.envelope-flap'),seal=packet.querySelector('.wax-seal');
  flap.style.transform='rotateX(-172deg)';seal.style.opacity='0';
  const start=bounds(paper),lift=clearMouth(packet);
  const shell=document.createElement('div');shell.className='posting-shell';
  shell.inert=true;shell.setAttribute('aria-hidden','true');
  shell.style.cssText='left:'+oldShell.left+'px;top:'+oldShell.top+'px;width:'+oldShell.width+'px;height:'+oldShell.height+'px';
  if(previous)shell.append(previous);
  if(previousPaper)previousPaper.style.visibility='hidden';
  sheet.append(shell);
  shell.scrollTop=scroll;
  // Keep the sheet sitting at the pocket opening until the transition from
  // the editor is finished. Only the front folds mask it during insertion.
  await Promise.all([
    animate(shell,[{opacity:1},{opacity:0,transform:'scale(.94)'}],{duration:290,fill:'forwards'}),
    animate(paper,[{transform:oldPaper?.width?fromBounds(oldPaper,start):lift},{transform:lift}],{duration:320,fill:'forwards'}),
    animate(packet,[{opacity:0},{opacity:1}],{duration:270,fill:'both'})
  ]);
  shell.remove();
  await animate(paper,[{transform:lift},{transform:'translateY(0)'}],{duration:520,easing:paperSlide,fill:'forwards'});
  await foldFlap(packet,false);
  await animate(seal,[{opacity:0,transform:'translate(-50%,-50%) scale(1.5)'},{opacity:1,transform:'translate(-50%,-50%) scale(.94)',offset:.8},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{duration:260,fill:'forwards'});
  caption.textContent='Tucking it into your ornament';
  await Promise.all([
    animate(packet,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translateY(24px) scale(.12)'}],{duration:400,fill:'forwards'}),
    animate(charm,[{opacity:0,transform:'translate(-50%,20px) scale(.65)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:440,delay:120,fill:'forwards'})
  ]);
  const rect=charm.getBoundingClientRect();
  return rect;
}
export async function hangOnBranches(card,origin,target){
  if(!target)return;
  if(reduced()||!origin)return;
  const rect=target.getBoundingClientRect(),size=Math.max(28,rect.width);
  const flying=document.createElement('div');flying.className='delivery-flight';flying.innerHTML=ornamentIcon(card.kind,card.color);
  const veil=document.createElement('div');veil.className='delivery-veil';veil.setAttribute('aria-hidden','true');document.body.append(veil);
  animate(veil,[{opacity:1},{opacity:0}],{duration:460,fill:'forwards'}).finally(()=>veil.remove());
  flying.style.width=size+'px';flying.style.height=size+'px';document.body.append(flying);
  target.style.opacity='0';
  try{
    const x=rect.left+rect.width/2-size/2,y=rect.top+rect.height/2-size/2;
    const startX=origin.left+origin.width/2-size/2,startY=origin.top+origin.height/2-size/2;
    const scale=origin.width/size;
    const middleX=(startX+x)/2+Math.min(42,innerWidth*.07),middleY=(startY+y)/2-28;
    await animate(flying,[
      {transform:'translate('+startX+'px,'+startY+'px) scale('+scale+')'},
      {transform:'translate('+middleX+'px,'+middleY+'px) rotate(7deg) scale('+((scale+1)/2)+')',offset:.54},
      {transform:'translate('+x+'px,'+y+'px) rotate(-5deg) scale(1)'}
    ],{duration:730,fill:'both'});
  }finally{target.style.removeProperty('opacity');flying.remove();}
  await animate(target.querySelector('.charm'),[{rotate:'-5deg'},{rotate:'3deg',offset:.42},{rotate:'-1deg',offset:.72},{rotate:'0deg'}],{duration:560});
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
