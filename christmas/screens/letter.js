import {ornamentIcon} from '../scene/art.js';
import {applyMark,decodeLetter,encodeLetter,letterRuns,letterStyle,moveMarks} from '../data/letter-format.js';
import {letterToolbar} from './letter-toolbar.js';
import {letterSelection,selectLetterText} from './letter-selection.js';

const graphemes=typeof Intl.Segmenter==='function'?new Intl.Segmenter():null;

// Keep emoji and other multi-character glyphs intact across pages.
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
  if(graphemes){
    const segments=graphemes.segment(text);
    return segments.containing(low).index||segments.containing(0).segment.length;
  }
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
  const text=document.createElement('div');text.className='letter-text';
  const probe=document.createElement('div');probe.className='letter-measure';probe.setAttribute('aria-hidden','true');
  page.insertBefore(text,page.lastChild);book.append(probe);
  let pages=layout(sections,s=>s.length<=1900),index=0,lastWidth=0,lastHeight=0;
  const prev=nav.querySelector('[data-prev]'),next=nav.querySelector('[data-next]');
  let remove,toolbar,selection=[0,0],pendingStyle={},stopWatchingSelection,composing=false;
  const sectionOffset=part=>sections.slice(0,part).reduce((offset,section)=>offset+section.length+1,0);
  function renderText(node,value,offset,links=false){
    if(!marks.length||!value){node.textContent=value;return;}
    node.replaceChildren(...letterRuns(value,offset,marks).map(({text,style})=>{
      if(!Object.keys(style).length)return document.createTextNode(text);
      const run=document.createElement(style.link&&links?'a':'span');
      if(style.link&&links){run.href=style.link;run.target='_blank';run.rel='noopener noreferrer';}
      if(style.bold)run.classList.add('note-bold');
      if(style.italic)run.classList.add('note-italic');
      if(style.underline||style.link)run.classList.add('note-underline');
      if(style.link)run.classList.add('note-link');
      if(style.font)run.dataset.noteFont=style.font;
      run.textContent=text;
      return run;
    }));
  }
  function show(){
    const p=pages[index],value=sections[p.part].slice(p.start,p.end);
    renderText(text,value,sectionOffset(p.part)+p.start,!editable);
    if(editable){
      if(value.endsWith('\n'))text.append(document.createElement('br'));
      text.setAttribute('aria-label','Your Christmas note, page '+(index+1));
      remove.hidden=sections.length===1||!!sections[p.part];
    }
    prev.disabled=!index;next.disabled=index===pages.length-1;
    nav.querySelector('span').textContent='Page '+(index+1)+' of '+pages.length;
    nav.hidden=!editable&&pages.length===1;text.scrollTop=0;
  }
  function fit(part,offset){
    if(card.sealed){
      lastWidth=text.clientWidth;lastHeight=text.clientHeight;
      pages=[{part:0,start:0,end:sections[0].length}];index=0;show();return;
    }
    const w=text.clientWidth,h=text.clientHeight;
    if(w&&h){
      lastWidth=w;lastHeight=h;
      probe.style.width=w+'px';probe.style.font=getComputedStyle(text).font;
      let offset=0;
      const offsets=sections.map(section=>{
        const start=offset;offset+=section.length+1;return start;
      });
      pages=layout(sections,(s,part,start)=>{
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
    toolbar?.closeLink();selection=[0,0];pendingStyle={};
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){index=target;show();toolbar?.refresh();return;}
    turning=true;prev.disabled=true;next.disabled=true;
    page.setAttribute('aria-busy','true');
    if(editable)text.contentEditable='false';
    try{
      await page.animate([{transform:'perspective(1200px) rotateY(0)',opacity:1},{transform:'perspective(1200px) rotateY('+(-direction*11)+'deg) translateX('+(-direction*5)+'px)',opacity:.35}],{duration:150,easing:'ease-in',fill:'none'}).finished.catch(()=>{});
      if(!book.isConnected)return;
      index=Math.min(target,pages.length-1);show();prev.disabled=true;next.disabled=true;
      await page.animate([{transform:'perspective(1200px) rotateY('+(direction*9)+'deg)',opacity:.4},{transform:'perspective(1200px) rotateY(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.2,.7,.3,1)'}).finished.catch(()=>{});
    }finally{
      turning=false;page.removeAttribute('aria-busy');
      if(editable)text.contentEditable='plaintext-only';
      if(book.isConnected){show();toolbar?.refresh();}
    }
  }
  prev.onclick=()=>turn(-1);
  next.onclick=()=>turn(1);
  if(editable){
    text.classList.add('letter-editing');
    text.contentEditable='plaintext-only';
    text.dataset.placeholder='Dear friend, …';
    text.setAttribute('role','textbox');text.setAttribute('aria-multiline','true');
    const undo=[],redo=[];
    let lastTyping,editSelection;
    const pageOffset=()=>sectionOffset(pages[index].part)+pages[index].start;
    const currentStyle=()=>{
      const offset=pageOffset(),[start,end]=selection;
      return {...letterStyle(marks,offset+start,offset+end),...(start===end?pendingStyle:{})};
    };
    function syncSelection(){
      const live=letterSelection(text);
      if(!live)return;
      if(live.some((offset,i)=>offset!==selection[i])){pendingStyle={};lastTyping=null;}
      selection=live;toolbar.refresh();
    }
    function restore(part,start,end=start){
      fit(part,start);
      const p=pages[index],length=p.end-p.start;
      selection=[start,end].map(value=>Math.min(length,Math.max(0,value-p.start)));
      if(document.activeElement===text)selectLetterText(text,...selection);
      toolbar.refresh();
    }
    function snapshot(){
      const p=pages[index];
      return {source,marks,part:p.part,start:p.start+selection[0],end:p.start+selection[1]};
    }
    function remember(type){
      const now=performance.now(),offset=pageOffset()+selection[0];
      const continues=type==='insertText'&&lastTyping?.end===offset&&now-lastTyping.at<800;
      if(!continues){
        undo.push(snapshot());
        if(undo.length>80)undo.shift();
      }
      redo.length=0;lastTyping=type==='insertText'?{at:now}:null;
    }
    function changed(){
      source=sections.join('\f');
      card.message=encodeLetter(source,marks);
      text.removeAttribute('aria-invalid');
      book.dispatchEvent(new Event('input',{bubbles:true}));
    }
    function history(from,to){
      if(turning||!from.length)return;
      to.push(snapshot());const previous=from.pop();
      marks=previous.marks;sections.splice(0,sections.length,...previous.source.split('\f'));
      pendingStyle={};lastTyping=null;changed();restore(previous.part,previous.start,previous.end);
    }
    function format(kind,value){
      if(turning)return;
      const p=pages[index],offset=pageOffset(),style=currentStyle();
      let [start,end]=selection;
      const setting=value??!style[kind];
      lastTyping=null;
      if(start===end&&kind==='link'){
        const link=marks.find(mark=>mark.kind==='link'&&mark.start<=offset+start&&mark.end>offset+start);
        if(!link)return;
        start=Math.max(0,link.start-offset);end=Math.min(p.end-p.start,link.end-offset);
      }
      if(start!==end){
        remember('format');
        marks=applyMark(marks,kind,offset+start,offset+end,setting);
        changed();
      }else pendingStyle[kind]=setting;
      text.focus({preventScroll:true});restore(p.part,p.start+start,p.start+end);
    }
    toolbar=letterToolbar(text,{format,currentStyle,hasSelection:()=>selection[0]!==selection[1]});
    book.prepend(toolbar.bar);
    text.addEventListener('pointerup',syncSelection);
    text.addEventListener('keyup',syncSelection);
    stopWatchingSelection=()=>document.removeEventListener('selectionchange',syncSelection);
    text.addEventListener('focus',()=>document.addEventListener('selectionchange',syncSelection));
    text.addEventListener('blur',stopWatchingSelection);
    function replace(start,end,value,type){
      if(start===end&&!value)return;
      const p=pages[index],part=sections[p.part],offset=pageOffset();
      const style={...letterStyle(marks,offset+start,offset+end),...pendingStyle};
      remember(type);
      marks=moveMarks(marks,offset+start,offset+end,value.length);
      if(value)for(const [kind,setting] of Object.entries(style)){
        marks=applyMark(marks,kind,offset+start,offset+start+value.length,setting);
      }
      sections[p.part]=part.slice(0,p.start+start)+value+part.slice(p.start+end);
      changed();
      const caret=start+value.length;
      if(lastTyping)lastTyping.end=offset+caret;
      restore(p.part,p.start+caret);
    }
    text.onbeforeinput=event=>{
      if(composing||event.isComposing)return;
      syncSelection();editSelection=selection;
      if(event.inputType==='insertParagraph'||event.inputType==='insertLineBreak'){
        event.preventDefault();replace(...selection,'\n',event.inputType);
      }else if(event.inputType==='historyUndo'||event.inputType==='historyRedo'){
        event.preventDefault();
        if(event.inputType==='historyUndo')history(undo,redo);else history(redo,undo);
      }
    };
    text.onpaste=event=>{
      event.preventDefault();syncSelection();
      const value=event.clipboardData.getData('text/plain').replace(/\r\n?/g,'\n').replaceAll('\f','\n');
      if(value)replace(...selection,value,'insertFromPaste');
    };
    text.onkeydown=event=>{
      if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
      const key=event.key.toLowerCase();
      if(key==='z'||key==='y'){
        event.preventDefault();
        if(key==='y'||event.shiftKey)history(redo,undo);else history(undo,redo);
      }
    };
    text.addEventListener('compositionstart',()=>{
      syncSelection();editSelection=selection;composing=true;
    });
    function updateText(event){
      if(composing||event.isComposing)return;
      const p=pages[index],before=sections[p.part].slice(p.start,p.end),after=text.textContent;
      const saved=editSelection??selection;
      editSelection=undefined;
      if(before===after)return;
      const caret=letterSelection(text)?.[1]??after.length;
      let start=0,end=before.length,newEnd=after.length;
      const limit=Math.min(end,newEnd,saved[0],caret);
      while(start<limit&&before[start]===after[start])start++;
      while(end>start&&newEnd>start&&before[end-1]===after[newEnd-1]){end--;newEnd--;}
      selection=saved;
      replace(start,end,after.slice(start,newEnd),event.inputType);
    }
    text.oninput=updateText;
    text.addEventListener('compositionend',event=>{
      composing=false;updateText(event);
    });
    const add=document.createElement('button');add.type='button';add.textContent='+ Add page';nav.append(add);
    add.onclick=()=>{
      if(turning)return;
      remember('page');
      const p=pages[index],tail=sections[p.part].slice(p.end);
      const split=sectionOffset(p.part)+p.end;
      sections[p.part]=sections[p.part].slice(0,p.end);sections.splice(p.part+1,0,tail);
      marks=moveMarks(marks,split,split,1);
      pendingStyle={};changed();text.focus();restore(p.part+1,0);
    };
    remove=document.createElement('button');remove.type='button';remove.textContent='Remove blank page';nav.append(remove);
    remove.onclick=()=>{
      const part=pages[index].part;if(turning||sections[part]||sections.length<=1)return;
      remember('page');
      const split=sectionOffset(part)-(part===sections.length-1?1:0);
      sections.splice(part,1);marks=moveMarks(marks,split,split+1,0);
      pendingStyle={};changed();text.focus();restore(Math.min(part,sections.length-1),0);
    };
  }
  show();
  const observer=new ResizeObserver(()=>{
    if(!book.isConnected){observer.disconnect();stopWatchingSelection?.();return;}
    if(composing)return;
    if(text.clientWidth===lastWidth&&text.clientHeight===lastHeight)return;
    const p=pages[index];
    if(editable&&document.activeElement===text){
      const live=letterSelection(text)??selection;
      fit(p.part,p.start+live[0]);
      const start=p.start-pages[index].start;
      selection=live.map(offset=>Math.max(0,start+offset));
      selectLetterText(text,...selection);toolbar.refresh();
    }else fit(p.part,p.start);
  });
  observer.observe(text);
  return book;
}
