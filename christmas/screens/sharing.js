export function shareTree(dialog,tree,id,url,call){
  const sheet=dialog.querySelector('#sheet');
  sheet.innerHTML='<section class="share-panel"><h2>Share your tree</h2><label class="share-link-label">Tree link<input class="share-link" readonly></label><button type="button" class="copy-share">Copy link</button><label class="share-visibility">Who can find your tree?<select><option value="Public">Public</option><option value="Private">Private · by invitation or link</option></select></label><p class="share-help"></p><form class="invite-form"><h3>Ask friends to leave an ornament</h3><label for="invite-names">Find people by name</label><div class="recipient-field"><div class="recipient-tokens"></div><input id="invite-names" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="name-suggestions" autocomplete="off" placeholder="Start typing a name"></div><div id="name-suggestions" role="listbox" hidden></div><p class="directory-hint">Loading available names…</p><button type="submit" class="primary">Send invitations</button></form><p class="share-status" role="status"></p></section>';
  const panel=sheet.firstChild,link=panel.querySelector('.share-link'),privacy=panel.querySelector('select'),notice=panel.querySelector('.share-status');
  const form=panel.querySelector('form'),input=panel.querySelector('#invite-names'),suggestions=panel.querySelector('#name-suggestions'),tokens=panel.querySelector('.recipient-tokens'),send=form.querySelector('button[type=submit]');
  link.value=url;privacy.value=tree.visibility;send.disabled=true;
  let people=[],matches=[],active=0,sending=false,visibilitySave=null;
  const selected=new Map();
  function help(){panel.querySelector('.share-help').textContent=privacy.value==='Public'?'Visible in the public tree gallery.':'Unlisted. School members can visit by link. Invited friends will see it in their own gallery.';}
  help();
  panel.querySelector('.copy-share').onclick=async()=>{
    try{await navigator.clipboard.writeText(url);notice.textContent='Tree link copied.';}
    catch{link.focus();link.select();notice.textContent='Select and copy your tree link.';}
  };
  async function saveVisibility(){
    if(visibilitySave)return visibilitySave;
    if(privacy.value===tree.visibility)return true;
    const value=privacy.value;privacy.disabled=true;notice.textContent='Saving sharing settings…';
    visibilitySave=(async()=>{
      try{await call('visibility',{id,visibility:value});tree.visibility=value;notice.textContent='Sharing settings saved.';return true;}
      catch(error){notice.textContent=error.message;return false;}
      finally{privacy.disabled=false;visibilitySave=null;}
    })();
    return visibilitySave;
  }
  privacy.onchange=()=>{help();saveVisibility();};
  function hideSuggestions(){suggestions.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');}
  function drawTokens(){
    tokens.replaceChildren();
    for(const person of selected.values()){
      const chip=document.createElement('span');chip.className='recipient-token';chip.append(person.name);
      const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove '+person.name);
      remove.onclick=()=>{selected.delete(person.uid);drawTokens();input.focus();};chip.append(remove);tokens.append(chip);
    }
    send.disabled=sending||!selected.size;
  }
  function add(person){selected.set(person.uid,person);input.value='';drawTokens();hideSuggestions();input.focus();}
  function markActive(){
    [...suggestions.children].forEach((node,i)=>node.setAttribute('aria-selected',String(i===active)));
    if(matches[active])input.setAttribute('aria-activedescendant','name-option-'+active);
  }
  function search(){
    const query=input.value.trim().toLocaleLowerCase();
    if(!query){
      hideSuggestions();
      panel.querySelector('.directory-hint').textContent=people.length?'Choose registered school users. Tab or Enter adds a suggested name.':'People appear here after signing in to the event.';
      return;
    }
    matches=people.filter(person=>!selected.has(person.uid)&&person.name.toLocaleLowerCase().includes(query)).sort((a,b)=>a.name.localeCompare(b.name));
    active=0;suggestions.replaceChildren();
    for(const [index,person] of matches.entries()){
      const option=document.createElement('button');option.type='button';option.role='option';option.tabIndex=-1;option.id='name-option-'+index;option.textContent=person.name;
      option.onpointerdown=event=>event.preventDefault();option.onclick=()=>add(person);suggestions.append(option);
    }
    suggestions.hidden=!matches.length;input.setAttribute('aria-expanded',String(!!matches.length));markActive();
    panel.querySelector('.directory-hint').textContent=matches.length?'Tab or Enter adds the highlighted name.':people.length?'No matching available users.':'People appear here after signing in to the event.';
  }
  input.oninput=search;
  input.onkeydown=event=>{
    if(event.key==='Escape'&&!suggestions.hidden){event.preventDefault();event.stopPropagation();hideSuggestions();return;}
    if((event.key==='ArrowDown'||event.key==='ArrowUp')&&!suggestions.hidden){
      event.preventDefault();active=(active+(event.key==='ArrowDown'?1:-1)+matches.length)%matches.length;markActive();suggestions.children[active]?.scrollIntoView({block:'nearest'});return;
    }
    if((event.key==='Tab'||event.key==='Enter')&&!suggestions.hidden&&matches[active]){
      event.preventDefault();add(matches[active]);return;
    }
    if(event.key==='Enter'){event.preventDefault();notice.textContent='Choose a suggested name to add someone.';}
  };
  form.onsubmit=async event=>{
    event.preventDefault();if(sending||!selected.size)return;
    if(!(await saveVisibility()))return;
    sending=true;drawTokens();notice.textContent='Sending invitations…';
    try{
      const result=await call('invite',{id,recipients:[...selected.keys()]});
      for(const uid of result.sent)selected.delete(uid);
      notice.textContent=result.failed.length?'Some invitations could not be sent. The remaining names are ready to retry.':result.sent.length===1?'Invitation sent.':'Invitations sent.';
    }catch(error){notice.textContent=error.message;}
    finally{sending=false;drawTokens();}
  };
  Promise.resolve().then(()=>call('directory')).then(result=>{
    if(!panel.isConnected)return;
    people=result;
    panel.querySelector('.directory-hint').textContent=people.length?'Choose registered school users. Tab or Enter adds a suggested name.':'People appear here after signing in to the event.';
    if(input.value)search();
  }).catch(error=>{if(panel.isConnected)panel.querySelector('.directory-hint').textContent=error.message;});
  dialog.setAttribute('aria-label','Share your tree');dialog.showModal();
  return async()=>{if(sending)return;if(await saveVisibility())dialog.close();};
}
export function invitationCenter(treeUrl){
  const center=document.createElement('aside');center.id='invitation-center';center.hidden=true;center.setAttribute('aria-label','Tree invitations');document.body.append(center);
  let known=new Set(),expanded=true;
  document.addEventListener('pointerdown',event=>{
    if(center.contains(event.target))return;
    expanded=false;
    center.querySelector('.invitation-list')?.setAttribute('hidden','');
    center.querySelector('.invitation-toggle')?.setAttribute('aria-expanded','false');
  });
  center.onkeydown=event=>{
    if(event.key!=='Escape')return;
    expanded=false;
    center.querySelector('.invitation-list')?.setAttribute('hidden','');
    const toggle=center.querySelector('.invitation-toggle');
    toggle?.setAttribute('aria-expanded','false');toggle?.focus();
  };
  return items=>{
    const heading=document.querySelector('.directory h1');
    if(heading)heading.after(center);else if(center.parentElement!==document.body)document.body.append(center);
    if(items.some(item=>!known.has(item.id)))expanded=true;
    known=new Set(items.map(item=>item.id));
    center.hidden=!items.length;center.replaceChildren();
    if(!items.length)return;
    const toggle=document.createElement('button');toggle.type='button';toggle.className='invitation-toggle';toggle.textContent=items.length+(items.length===1?' tree invitation':' tree invitations');toggle.setAttribute('aria-expanded',String(expanded));
    const list=document.createElement('div');list.className='invitation-list';list.hidden=!expanded;list.setAttribute('aria-live','polite');
    for(const item of items){
      const link=document.createElement('a');link.href=treeUrl({id:item.id});link.textContent=item.name+' invited you to leave an ornament';list.append(link);
    }
    toggle.onclick=()=>{expanded=!expanded;list.hidden=!expanded;toggle.setAttribute('aria-expanded',String(expanded));};
    center.append(toggle,list);
  };
}
