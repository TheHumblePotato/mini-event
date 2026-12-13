import {letterFonts,letterUrl} from '../data/letter-format.js';

export function letterToolbar(editor,{format,currentStyle,hasSelection}){
  const bar=document.createElement('div');
  bar.className='letter-tools';
  bar.innerHTML='<div class="letter-controls" role="group" aria-label="Letter formatting"><button type="button" data-style="bold" aria-label="Bold" title="Bold (Ctrl+B)"><b>B</b></button><button type="button" data-style="italic" aria-label="Italic" title="Italic (Ctrl+I)"><i>I</i></button><button type="button" data-style="underline" aria-label="Underline" title="Underline (Ctrl+U)"><u>U</u></button><button type="button" data-link aria-expanded="false">Link</button><select aria-label="Font"></select></div><div class="letter-link" hidden><input type="text" inputmode="url" aria-label="Link address" placeholder="https://example.com"><button type="button" data-apply>Apply</button><button type="button" data-unlink>Remove link</button></div><span class="letter-tool-status" role="status"></span>';
  const font=bar.querySelector('select'),row=bar.querySelector('.letter-link'),url=row.querySelector('input');
  const link=bar.querySelector('[data-link]'),unlink=row.querySelector('[data-unlink]');
  const buttons=[...bar.querySelectorAll('[data-style]')];
  const status=bar.querySelector('[role=status]');
  for(const name of letterFonts)font.add(new Option(name));
  function refresh(){
    const style=currentStyle();
    for(const button of buttons)button.setAttribute('aria-pressed',String(!!style[button.dataset.style]));
    font.value=style.font||letterFonts[0];
  }
  function closeLink(){
    row.hidden=true;url.value='';status.textContent='';link.setAttribute('aria-expanded','false');
  }
  function apply(kind,value){
    closeLink();format(kind,value);refresh();
  }
  // Clicking the controls should keep the selected words highlighted.
  bar.onmousedown=event=>{if(event.target.closest('button'))event.preventDefault();};
  for(const button of buttons)button.onclick=()=>apply(button.dataset.style);
  font.onchange=()=>apply('font',font.value);
  link.onclick=()=>{
    if(!row.hidden){closeLink();editor.focus();return;}
    const style=currentStyle();
    if(!hasSelection()&&!style.link){status.textContent='Select the words to turn into a link.';return;}
    row.hidden=false;status.textContent='';link.setAttribute('aria-expanded','true');
    url.value=style.link??'';unlink.hidden=!style.link;url.focus();url.select();
  };
  function saveLink(){
    const value=letterUrl(url.value.trim());
    if(!value){status.textContent='Enter a full web address starting with https:// or http://.';url.focus();return;}
    apply('link',value);
  }
  row.querySelector('[data-apply]').onclick=saveLink;
  unlink.onclick=()=>apply('link',false);
  url.onkeydown=event=>{
    if(event.key==='Enter'){event.preventDefault();saveLink();}
    if(event.key==='Escape'){event.preventDefault();closeLink();editor.focus();}
  };
  editor.addEventListener('keydown',event=>{
    if(!(event.ctrlKey||event.metaKey)||event.altKey||event.shiftKey)return;
    const key=event.key.toLowerCase();
    const button=key==='k'?link:buttons.find(button=>button.dataset.style[0]===key);
    if(button){event.preventDefault();button.click();}
  });
  return {bar,refresh,closeLink};
}
