import {letterFonts,letterUrl} from '../data/letter-format.js';

export function letterToolbar(text,format,togglePreview){
  const bar=document.createElement('div');
  bar.className='letter-tools';
  bar.innerHTML='<div class="letter-controls" role="group" aria-label="Letter formatting"><button type="button" data-style="bold" aria-label="Bold" title="Bold"><b>B</b></button><button type="button" data-style="italic" aria-label="Italic" title="Italic"><i>I</i></button><button type="button" data-style="underline" aria-label="Underline" title="Underline"><u>U</u></button><button type="button" data-link>Link</button><select aria-label="Font"></select><button type="button" data-preview aria-pressed="false">Preview</button></div><div class="letter-link" hidden><input type="url" aria-label="Link address" placeholder="https://example.com"><button type="button" data-apply>Apply</button><button type="button" data-unlink>Remove link</button></div><span class="letter-tool-status" role="status"></span>';
  const font=bar.querySelector('select'),row=bar.querySelector('.letter-link'),url=row.querySelector('input');
  const preview=bar.querySelector('[data-preview]'),link=bar.querySelector('[data-link]');
  const buttons=[...bar.querySelectorAll('[data-style]')];
  const status=bar.querySelector('[role=status]');
  font.add(new Option('Font',''));
  for(const name of letterFonts)font.add(new Option(name));
  function closeLink(){row.hidden=true;url.value='';link.setAttribute('aria-expanded','false');}
  closeLink();
  function apply(kind,value){
    const result=format(kind,value);
    status.textContent=result?'':'Select the words you want to format.';
    if(result)text.focus({preventScroll:true});
  }
  for(const button of buttons){
    button.onclick=()=>apply(button.dataset.style);
  }
  font.onchange=()=>{if(font.value)apply('font',font.value);font.selectedIndex=0;};
  link.onclick=()=>{
    if(!row.hidden){closeLink();return;}
    if(text.selectionStart===text.selectionEnd){status.textContent='Select the words to turn into a link.';return;}
    row.hidden=false;status.textContent='';link.setAttribute('aria-expanded','true');url.focus();
  };
  function saveLink(){
    const value=letterUrl(url.value.trim());
    if(!value){status.textContent='Enter a full web address starting with https:// or http://.';url.focus();return;}
    closeLink();apply('link',value);
  }
  row.querySelector('[data-apply]').onclick=saveLink;
  row.querySelector('[data-unlink]').onclick=()=>{closeLink();apply('link',false);};
  url.onkeydown=event=>{
    if(event.key==='Enter'){event.preventDefault();saveLink();}
    if(event.key==='Escape'){event.preventDefault();closeLink();text.focus();}
  };
  preview.onclick=()=>{
    closeLink();status.textContent='';
    const active=togglePreview();
    preview.setAttribute('aria-pressed',String(active));
    preview.textContent=active?'Keep writing':'Preview';
    for(const control of [...buttons,font,link])control.disabled=active;
    if(!active)text.focus({preventScroll:true});
  };
  text.addEventListener('keydown',event=>{
    if(!(event.ctrlKey||event.metaKey)||event.altKey||event.shiftKey)return;
    const button=buttons.find(button=>button.dataset.style[0]===event.key.toLowerCase());
    if(button){event.preventDefault();button.click();}
  });
  return bar;
}
