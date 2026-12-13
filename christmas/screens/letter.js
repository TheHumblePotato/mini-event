import {ornamentIcon} from '../scene/art.js';
import {applyMark,decodeLetter,encodeLetter,letterRuns,moveMarks} from '../data/letter-format.js';
import {letterToolbar} from './letter-toolbar.js';

// Find page boundaries without dropping spaces, line breaks or halves of a surrogate pair.
function pageLength(text,fits){
  if(!text)return 0;
  let low=0,high=Math.min(2048,text.length);
  while(fits(text.slice(0,high))){
    if(high===text.length)return high;
    low=high;high=Math.min(text.length,high*2);
  }
  while(high-low>1){
    const middle=Math.floor((low+high)/2);
    if(fits(text.slice(0,middle)))low=middle;else high=middle;
  }
  const boundary=text.slice(Math.max(0,low-110),low).match(/\s[^\s]*$/u);
  if(boundary)low-=boundary[0].length-1;
  if(low && /[\uD800-\uDBFF]/.test(text[low-1]))low--;
  return low||String.fromCodePoint(text.codePointAt(0)).length;
}
function layout(sections,fits){
  const pages=[];
  sections.forEach((section,part)=>{
    let start=0;
    do{
      const end=start+pageLength(section.slice(start),value=>fits(value,part,start));
      pages.push({part,start,end});
      start=end;
    }while(start<section.length);
  });
  return pages;
}
export function letterPages(message,fits=text=>text.length<=1900){
  const sections=decodeLetter(message).text.split('\f');
  return layout(sections,fits).map(p=>sections[p.part].slice(p.start,p.end));
}
export function letter(card,editable=false){
  let {text:source,marks}=decodeLetter(card.message);
  const sections=source.split('\f');
  const book=document.createElement('div');book.className='letter-book';
  book.innerHTML='<article class="stationery"><header><span>Christmas post</span><time datetime="2026-12-25">25 Dec 2026</time></header><div class="letter-seal">'+ornamentIcon(card.kind,card.color)+'</div><footer></footer></article><nav class="page-turns" aria-label="Letter pages"><button type="button" data-prev>← Previous</button><span aria-live="polite"></span><button type="button" data-next>Next →</button></nav>';
  const page=book.firstChild,nav=book.lastChild;
  page.dataset.paper=card.paper||'Parchment';page.lastChild.textContent='From '+card.name;
  const text=document.createElement(editable?'textarea':'div');text.className='letter-text';
  const preview=editable?document.createElement('div'):null;
  const probe=document.createElement('div');probe.className='letter-measure';probe.setAttribute('aria-hidden','true');
  page.insertBefore(text,page.lastChild);book.append(probe);
  if(preview){preview.className='letter-text';preview.hidden=true;text.after(preview);}
  let pages=layout(sections,s=>s.length<=1900),index=0,lastWidth=0,lastHeight=0;
  const prev=nav.querySelector('[data-prev]'),next=nav.querySelector('[data-next]');
  let remove;
  const sectionOffset=part=>sections.slice(0,part).reduce((offset,section)=>offset+section.length+1,0);
  function renderText(node,value,offset,links=false){
    if(!marks.length){node.textContent=value;return;}
    node.replaceChildren(...letterRuns(value,offset,marks).map(({text,style})=>{
      if(!Object.keys(style).length)return document.createTextNode(text);
      const run=document.createElement(style.link&&links?'a':'span');
      if(style.link&&links){run.href=style.link;run.target='_blank';run.rel='noopener noreferrer';}
      if(style.bold)run.classList.add('note-bold');
      if(style.italic)run.classList.add('note-italic');
      if(style.underline||style.link)run.classList.add('note-underline');
      if(style.font)run.dataset.noteFont=style.font;
      run.textContent=text;
      return run;
    }));
  }
  function show(){
    const p=pages[index],value=sections[p.part].slice(p.start,p.end);
    if(editable){
      if(text.value!==value)text.value=value;
      text.setAttribute('aria-label','Your Christmas note, page '+(index+1));
      remove.hidden=sections.length===1||!!sections[p.part];
      if(!preview.hidden)renderText(preview,value,sectionOffset(p.part)+p.start);
    }else renderText(text,value,sectionOffset(p.part)+p.start,true);
    prev.disabled=!index;next.disabled=index===pages.length-1;
    nav.querySelector('span').textContent='Page '+(index+1)+' of '+pages.length;
    nav.hidden=!editable&&pages.length===1;text.scrollTop=0;
  }
  function fit(part,offset){
    if(card.sealed){
      lastWidth=text.clientWidth;lastHeight=text.clientHeight;
      pages=[{part:0,start:0,end:sections[0].length}];index=0;show();return;
    }
    const visible=preview&&!preview.hidden?preview:text;
    const w=visible.clientWidth,h=visible.clientHeight;
    if(w&&h){
      lastWidth=w;lastHeight=h;
      probe.style.width=w+'px';probe.style.font=getComputedStyle(visible).font;
      let offset=0;
      const offsets=sections.map(section=>{
        const start=offset;offset+=section.length+1;return start;
      });
      pages=layout(sections,(s,part,start)=>{
        if(editable&&marks.length){
          probe.textContent=s+'\u200b';
          if(probe.offsetHeight>h-2)return false;
        }
        renderText(probe,s+'\u200b',offsets[part]+start);
        return probe.offsetHeight<=h-2;
      });
    }else pages=layout(sections,s=>s.length<=1900);
    index=pages.findIndex(p=>p.part===part && offset>=p.start && (offset<p.end||offset===sections[part].length&&offset===p.end));
    if(index<0)index=0;
    show();
  }
  let turning=false;
  async function turn(direction){
    const target=index+direction;
    if(turning||target<0||target>=pages.length)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){index=target;show();return;}
    turning=true;prev.disabled=true;next.disabled=true;
    page.setAttribute('aria-busy','true');
    if(editable)text.readOnly=true;
    try{
      await page.animate([{transform:'perspective(1200px) rotateY(0)',opacity:1},{transform:'perspective(1200px) rotateY('+(-direction*11)+'deg) translateX('+(-direction*5)+'px)',opacity:.35}],{duration:150,easing:'ease-in',fill:'none'}).finished.catch(()=>{});
      if(!book.isConnected)return;
      index=Math.min(target,pages.length-1);show();prev.disabled=true;next.disabled=true;
      await page.animate([{transform:'perspective(1200px) rotateY('+(direction*9)+'deg)',opacity:.4},{transform:'perspective(1200px) rotateY(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.catch(()=>{});
    }finally{
      turning=false;page.removeAttribute('aria-busy');
      if(editable)text.readOnly=false;
      if(book.isConnected)show();
    }
  }
  prev.onclick=()=>turn(-1);
  next.onclick=()=>turn(1);
  if(editable){
    text.placeholder='Dear friend, …';
    function updateMessage(start,end,length){
      marks=moveMarks(marks,start,end,length);
      source=sections.join('\f');
      card.message=encodeLetter(source,marks);
    }
    const bar=letterToolbar(text,(kind,value)=>{
      const p=pages[index],offset=sectionOffset(p.part)+p.start;
      const start=offset+text.selectionStart,end=offset+text.selectionEnd;
      if(start===end||turning)return false;
      const alreadySet=marks.some(mark=>mark.kind===kind&&mark.start<=start&&mark.end>=end);
      marks=applyMark(marks,kind,start,end,value??!alreadySet);
      card.message=encodeLetter(source,marks);
      book.dispatchEvent(new Event('input',{bubbles:true}));
      fit(p.part,p.start);
      const current=pages[index],base=sectionOffset(current.part)+current.start;
      text.setSelectionRange(start-base,end-base);
      return true;
    },()=>{
      preview.hidden=!preview.hidden;text.hidden=!preview.hidden;
      show();
      return !preview.hidden;
    });
    book.prepend(bar);
    let editStart;
    text.onbeforeinput=event=>{
      if(!event.isComposing)editStart=text.selectionStart;
    };
    function updateText(event){
      if(event.isComposing)return;
      const p=pages[index],part=sections[p.part],cursor=p.start+text.selectionEnd;
      const before=part.slice(p.start,p.end),after=text.value;
      let start=0,end=before.length,newEnd=after.length;
      const limit=Math.min(end,newEnd,editStart??end,text.selectionEnd);
      editStart=undefined;
      while(start<limit&&before[start]===after[start])start++;
      while(end>start&&newEnd>start&&before[end-1]===after[newEnd-1]){end--;newEnd--;}
      const offset=sectionOffset(p.part)+p.start;
      sections[p.part]=part.slice(0,p.start)+text.value+part.slice(p.end);
      if(before!==after)updateMessage(offset+start,offset+end,newEnd-start);
      text.setCustomValidity('');
      fit(p.part,cursor);
      const local=cursor-pages[index].start;text.setSelectionRange(local,local);
    }
    text.oninput=updateText;
    text.oncompositionend=updateText;
    const add=document.createElement('button');add.type='button';add.textContent='+ Add page';nav.append(add);
    add.onclick=()=>{
      const p=pages[index],tail=sections[p.part].slice(p.end);
      const split=sectionOffset(p.part)+p.end;
      sections[p.part]=sections[p.part].slice(0,p.end);sections.splice(p.part+1,0,tail);
      updateMessage(split,split,1);fit(p.part+1,0);text.focus();
    };
    remove=document.createElement('button');remove.type='button';remove.textContent='Remove blank page';nav.append(remove);
    remove.onclick=()=>{
      const part=pages[index].part;if(sections[part]||sections.length<=1)return;
      const split=sectionOffset(part)-(part===sections.length-1?1:0);
      sections.splice(part,1);updateMessage(split,split+1,0);fit(Math.min(part,sections.length-1),0);text.focus();
    };
  }
  show();
  const observer=new ResizeObserver(()=>{
    if(!book.isConnected){observer.disconnect();return;}
    const visible=preview&&!preview.hidden?preview:text;
    if(visible.clientWidth===lastWidth && visible.clientHeight===lastHeight)return;
    const p=pages[index];fit(p.part,p.start);
  });
  observer.observe(text);
  if(preview)observer.observe(preview);
  return book;
}
