import {workshop} from './screens/workshop.js';
import {scene} from './scene/art.js';
import {schoolName} from './data/model.js';
import {treeStyleFields} from './screens/tree-styles.js';
import {showGallery} from './screens/gallery.js';
import {homeTree} from './screens/home-tree.js';
import {showPostcard} from './screens/postcard.js';
import {local,demo,connection} from './data/session.js';
import {countdown} from './screens/countdown.js';
import {showEnvelope,sealForTree,hangOnBranches,cursorSparkles} from './screens/ceremony.js';
import {shareTree,invitationCenter} from './screens/sharing.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const home=!$('content');
const previewChristmas=demo&&sessionStorage.getItem('winter-preview-christmas')==='1';
const treeUrl=(args={})=>{
  const url=new URL(home?'christmas/tree.html':'tree.html',location.href);
  for(const [key,value] of Object.entries(args)) url.searchParams.set(key,value);
  if(demo) url.searchParams.set('demo','1');
  return url.href;
};
const updateInvitations=invitationCenter(treeUrl);
async function refreshInvitations(){
  if(!call)return;
  try{updateInvitations(await call('invitations'));}catch{updateInvitations([]);}
}
function theme(value){
  document.documentElement.dataset.theme=value;
  $('theme').textContent=value==='dark'?'Light mode':'Dark mode';
}
theme(localStorage.getItem('winter-theme') || (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'));
$('theme').onclick=()=>{
  const value=document.documentElement.dataset.theme==='dark'?'light':'dark';
  localStorage.setItem('winter-theme',value); theme(value);
};
const defaults={species:'Fir',setting:'Courtyard',weather:'Snowfall',star:'None'};
const personalizeHome=home?homeTree($('heroArt'),defaults):null;
if(home){$('decoHome').href=treeUrl();$('browseHome').href=treeUrl({gallery:'1'});}
else { $('myTree').href=treeUrl(); $('publicTrees').href=treeUrl({gallery:'1'});$('browseTrees').href=treeUrl({gallery:'1'}); }
countdown($('christmasCountdown'),()=>previewChristmas?Date.parse('2026-12-25T08:00:00Z'):Date.now(),()=>{
  if(home||!call)return;
  const refresh=()=>render().catch(error=>status(error.message));
  const active=document.querySelector('dialog[open]');
  if(active)active.addEventListener('close',refresh,{once:true});else refresh();
});
cursorSparkles();
if(!home)document.addEventListener('keydown',event=>{
  if(event.key==='Tab')$('scene')?.classList.remove('pointer-ornament');
});
if(local && !demo){
  const a=document.createElement('a');a.href=home?'?demo=1':treeUrl({demo:'1'});a.textContent='Play with local preview accounts';$('preview').append(a);
}
const status=text=>{$('status').textContent=text;};
function submit(form,fn){
  form.onsubmit=async event=>{
    event.preventDefault();if(form.inert)return;
    form.inert=true;
    try{await fn(Object.fromEntries(new FormData(form)));}catch(e){status(e.message);}finally{form.inert=false;}
  };
}
let call,signature,accountKey;
let currentPage=1, revision=0, ownId;
async function loadHomeTree(){
  await personalizeHome(async page=>{
    const id=ownId??=await call('mine');
    return id?call('treePreview',{id,page}):null;
  });
}
function loading(active){
  if(home)return;
  $('tree-loading').hidden=!active;
  $('content').setAttribute('aria-busy',String(active));
}
async function render(page=currentPage){
  const request=++revision;
  const content=$('content');
  if(!content.firstElementChild)loading(true);
  content.inert=true;
  content.setAttribute('aria-busy','true');
  try{return await renderPage(request,page);}finally{if(request===revision){loading(false);content.inert=false;}}
}
async function renderPage(request,page){
  const content=$('content');
  if(params.has('gallery')){
    document.body.classList.add('in-gallery');
    $('browseTrees').textContent='My tree';$('browseTrees').href=treeUrl();
    $('tree-loading').hidden=true;
    content.inert=false;
    await showGallery(content,()=>call('gallery'),treeUrl);
    if(request===revision)status('');
    return;
  }
  const id=params.has('id')?params.get('id'):(ownId??=await call('mine'));
  if(request!==revision)return;
  if(!id){
    content.innerHTML='<div class="layout"><div class="art" id="scene"></div><form><h2>Plant your tree</h2><div class="tree-style-fields"></div><button>Plant tree</button></form></div>';
    const form=content.querySelector('form');
    treeStyleFields(form,defaults,$('scene'));status('');
    let changed=false;
    form.onchange=()=>{changed=true;};
    $('scene').onclick=()=>{if(changed)form.requestSubmit();};
    submit(form,async values=>{
      const id=await call('create',{...values,visibility:'Public'});
      params.set('id',id);history.replaceState(null,'',treeUrl({id}));
      await render(1);
    });return;
  }
  const tree=await call('view',{id,page});
  if(request!==revision)return;
  currentPage=tree.page;
  content.innerHTML='<article class="grove"><header class="grove-head"><div><h2 id="treeName"></h2></div><button id="copy">Copy tree link</button></header><div class="art landscape" id="scene"></div><footer><span id="reveal"></span></footer></article><div class="branch-head"><h2>On the branches</h2><div id="actions"></div></div><nav id="tree-pages" aria-label="Tree pages" hidden></nav><dialog id="letter"><button type="button" class="close" aria-label="Close">×</button><div id="sheet"></div></dialog>';
  $('treeName').textContent=tree.name+'’s tree';
  if(tree.mine){
    const mark=document.createElement('span');
    mark.className='tree-name-decorated';mark.textContent='✓';
    mark.title='You decorated this tree';mark.setAttribute('role','img');mark.setAttribute('aria-label',mark.title);
    $('treeName').append(mark);
  }
  const days=Math.max(0,Math.ceil((Date.parse('2026-12-25T08:00:00Z')-Date.now())/86400000));
  $('reveal').textContent=tree.released?'Christmas notes are open':days+' days until Christmas';
  $('scene').innerHTML=scene(tree,true);
  const dialog=$('letter'), sheet=$('sheet');
  const close=()=>dialog.close();
  let dismiss=close,pressedBackdrop=false;
  function outside(event){
    const box=dialog.getBoundingClientRect();
    return event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom);
  }
  dialog.onpointerdown=e=>{pressedBackdrop=outside(e);};
  dialog.onclick=e=>{if(pressedBackdrop&&outside(e))dismiss();pressedBackdrop=false;};
  dialog.oncancel=e=>{e.preventDefault();dismiss();};
  dialog.querySelector('.close').onclick=()=>dismiss();
  dialog.onclose=()=>{
    if(dialog.returnValue==='draft')status('Unfinished ornament saved in this tab.');
    dialog.returnValue='';
  };
  const postcard=$('postcard');
  postcard.hidden=false;
  postcard.onclick=()=>{
    if($('panelToggle').getAttribute('aria-expanded')==='true')$('panelToggle').click();
    $('panelToggle').focus();
    dismiss=close;
    showPostcard(dialog,$('scene').querySelector('svg'),tree);
  };
  $('copy').onclick=async()=>{const url=treeUrl({id});try{await navigator.clipboard.writeText(url);status('Tree link copied.');}catch{status(url);}};
  if(tree.owner){
    $('copy').textContent='Share tree';
    $('copy').onclick=()=>{dismiss=shareTree(dialog,tree,id,treeUrl({id}),call);};
  }
  if(tree.pages>1){
    const nav=$('tree-pages');nav.hidden=false;
    nav.innerHTML='<button aria-label="Previous tree page">←</button><span></span><button aria-label="Next tree page">→</button>';
    nav.querySelector('span').textContent='Tree '+tree.page+' / '+tree.pages;
    for(const [i,button] of [...nav.querySelectorAll('button')].entries()){
      const dest=tree.page+(i?1:-1);button.disabled=dest<1||dest>tree.pages;
      button.onclick=async()=>{try{await render(dest);}catch(e){status(e.message);}};
    }
  }
  function read(index){
    dismiss=close;
    const card=tree.cards[index];
    showEnvelope(sheet,{...card,sealed:!tree.released},'winter-opened/'+accountKey+'/'+id+'/'+(card.key??card.name));
    dialog.setAttribute('aria-label',card.kind+' from '+card.name);
    dialog.showModal();
  }
  const openOrnament=e=>{
    const item=e.target.closest('[data-card]');
    if(!item)return;
    $('scene').classList.toggle('pointer-ornament',e.type==='click'&&e.detail>0);
    read(Number(item.dataset.card));
  };
  $('scene').onclick=openOrnament;
  $('scene').onkeydown=e=>{
    if((e.key==='Enter'||e.key===' ')&&e.target.closest('[data-card]')){e.preventDefault();openOrnament(e);}
  };
  if(tree.owner){
    const edit=document.createElement('button');
    edit.textContent='Style tree';
    $('actions').append(edit);
    edit.onclick=()=>{
      sheet.innerHTML='<form><h2>Style your tree</h2><div class="tree-style-fields"></div><p role="status"></p><button>Save</button></form>';
      const form=sheet.querySelector('form');
      const preview=treeStyleFields(form,tree,$('scene'));
      dismiss=()=>form.requestSubmit();
      dialog.setAttribute('aria-label','Style your tree');dialog.showModal();
      submit(form,async values=>{
        if(Object.keys(values).some(key=>values[key]!==tree[key])){
          preview();
          form.querySelector('p').textContent='Saving tree…';
          try{await call('customize',{id,visibility:tree.visibility,...values});}catch(e){form.querySelector('p').textContent=e.message;return;}
          Object.assign(tree,values,{name:signature});
          $('treeName').textContent=signature+'’s tree';
        }
        dialog.close();
        status('Tree style saved.');
      });
    };
  }
  if(!tree.owner){
    if(tree.mine){
      const remove=document.createElement('button');
      remove.textContent='Remove your ornament';
      remove.onclick=async()=>{
        remove.disabled=true;
        try{
          await call('remove',{id});
          try{sessionStorage.removeItem('winter-draft/'+accountKey+'/'+id);}catch{}
          await render(currentPage);status('Your ornament was removed.');
        }catch(error){status(error.message);remove.disabled=false;}
      };
      $('actions').append(remove);
    }
    const compose=document.createElement('button');
    compose.className='primary';compose.textContent=tree.mine?'Edit your ornament':'Hang an ornament';
    $('actions').prepend(compose);
    compose.onclick=()=>{status('');dismiss=workshop(dialog,tree.mine,signature,'winter-draft/'+accountKey+'/'+id,async values=>{
      await call('hang',{id,...values});
      const origin=await sealForTree(dialog,values);
      try{
        const updated=await render(tree.mine?currentPage:Number.MAX_SAFE_INTEGER);
        const slot=updated?.cards.findIndex(card=>card.key===accountKey);
        await hangOnBranches(values,origin,document.querySelector('[data-card="'+slot+'"]'));
        status('Your signed ornament is on the tree.');
      }
      catch{dialog.close();status('Ornament saved. Reload to see the updated branches.');}
    });};
  }
  status('');
  refreshInvitations();
  return tree;
}
async function start(){
  const {backend,error}=await connection;
  if(error)throw error;
  if(demo){
    const {accounts,demoCall}=backend;
    const email=sessionStorage.getItem('winter-actor')||accounts[0].email;
    $('account').hidden=true;
    $('preview').innerHTML='<label>Local preview account<select></select></label>';
    const select=$('preview').querySelector('select');
    for(const person of accounts)select.add(new Option(person.name,person.email));
    select.value=email;select.onchange=()=>{sessionStorage.setItem('winter-actor',select.value);location.reload();};
    signature=schoolName(email);
    accountKey=email;
    call=(action,input)=>demoCall(email,action,input);
    addEventListener('storage',refreshInvitations);
    addEventListener('winter-invitations',refreshInvitations);
    await refreshInvitations();
    const day=document.createElement('label');day.className='preview-day';
    const switchDay=document.createElement('input');switchDay.type='checkbox';switchDay.checked=previewChristmas;
    day.append(switchDay,'Preview Christmas Day');document.body.append(day);
    switchDay.onchange=()=>{sessionStorage.setItem('winter-preview-christmas',switchDay.checked?'1':'0');location.reload();};
    if(home)await loadHomeTree();else await render();
    return;
  }
  const cloud=backend;call=cloud.call;
  $('account').onclick=()=>cloud.toggle().catch(e=>status(e.message));
  let initial=true;
  cloud.watch(async user=>{
    if(!initial){location.reload();return;} initial=false;
    $('account').textContent=user?'Sign out':'Sign in';
    if(user?.emailVerified&&schoolName(user.email)){
      if(home)void loadHomeTree();
      await call('register').catch(()=>{});
      cloud.watchInvitations(user,updateInvitations,()=>updateInvitations([]));
    }
    if(!home){
      if(!user){loading(false);document.querySelector('#panelToggle')?.click();status('Sign in with your Lakeside school account to visit trees.');return;}
      if(!schoolName(user.email)){loading(false);status('Switch to your Lakeside school account.');return;}
      signature=schoolName(user.email);
      accountKey=user.uid;
      try{await render();}catch(e){status(e.message);}
    }
  });
}
start().catch(error=>{loading(false);status(demo?error.message:'School sign-in could not connect. Check your connection and reload.');});












