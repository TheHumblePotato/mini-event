// Browser-only sample accounts and data, isolated from school sign-in and cloud storage.
import {schoolName,treeSettings,makeCard,view,treePage,treeAppearance,ornamentsPerTreePage} from '../../christmas/data/model.js';
const people=['alexs27@lakesideschool.org','alex.smith@lakesideschool.org','samj28@lakesideschool.org'];
export const accounts=people.map(email=>({email,name:schoolName(email)}));
export function demoCall(email,action,input={}) {
  if(!people.includes(email)) throw Error('Choose a preview account.');
  const key='christmas-demo-v1', trees=JSON.parse(localStorage.getItem(key)||'{}');
  const name=schoolName(email);
  const inviteKey='winter-demo-invitations-v1';
  const invitations=JSON.parse(localStorage.getItem(inviteKey)||'{}');
  function saveInvitations(){
    localStorage.setItem(inviteKey,JSON.stringify(invitations));
    globalThis.dispatchEvent?.(new Event('winter-invitations'));
  }
  function acknowledge(){
    if(invitations[email]?.[input.id]){delete invitations[email][input.id];saveInvitations();}
  }
  const own=Object.keys(trees).find(id=>trees[id].scene.owner===email);
  if(action==='register')return true;
  if(action==='directory')return accounts.filter(a=>a.email!==email).map(a=>({uid:a.email,name:a.name}));
  if(action==='invitations')return Object.entries(invitations[email]??{}).map(([id,item])=>({id,...item}));
  if(action==='mine') return own || null;
  if(action==='gallery') return Object.entries(trees).filter(([id,t])=>t.scene.visibility==='Public'||invitations[email]?.[id]).map(([id,t])=>({
    id,name:t.scene.name,species:t.scene.species,setting:t.scene.setting,star:t.scene.star,visibility:t.scene.visibility,
    own:t.scene.owner===email,decorated:Object.hasOwn(t.cards,email),suggested:!!invitations[email]?.[id],count:Object.keys(t.cards).length
  }));
  if(action==='create'){
    if(own) return own;
    const id=crypto.randomUUID();
    trees[id]={scene:{...treeSettings({visibility:'Public',...input}),name,owner:email},cards:{}};
    localStorage.setItem(key,JSON.stringify(trees));
    return id;
  }
  const tree=trees[input.id];
  if(!tree) throw Error('Tree not found in this preview.');
  if(action==='treePreview'){
    if(tree.scene.owner!==email)throw Error('Only your own tree can appear on your home page.');
    const cards=Object.values(tree.cards),paging=treePage(cards.length,input.page);
    return treeAppearance(tree.scene,cards.slice(paging.start,paging.start+ornamentsPerTreePage),paging);
  }
  if(action==='visibility'){
    if(tree.scene.owner!==email||!['Public','Private'].includes(input.visibility))throw Error('Only the owner can manage sharing.');
    tree.scene.visibility=input.visibility;localStorage.setItem(key,JSON.stringify(trees));return true;
  }
  if(action==='invite'){
    if(tree.scene.owner!==email)throw Error('Only the owner can invite people.');
    if(!Array.isArray(input.recipients)||!input.recipients.length)throw Error('Choose people from the available names.');
    const sent=[],failed=[];
    for(const recipient of new Set(input.recipients)){
      if(!people.includes(recipient)||recipient===email){failed.push(recipient);continue;}
      invitations[recipient]??={};
      invitations[recipient][input.id]??={from:email,name};
      sent.push(recipient);
    }
    saveInvitations();return {sent,failed};
  }
  if(action==='customize'){
    if(tree.scene.owner!==email) throw Error('Only the owner can change this tree.');
    Object.assign(tree.scene,treeSettings(input),{name});
    localStorage.setItem(key,JSON.stringify(trees));
    return true;
  }
  if(action==='view'){
    const entries=Object.entries(tree.cards),paging=treePage(entries.length,input.page);
    const christmas=globalThis.sessionStorage?.getItem('winter-preview-christmas')==='1';
    const result={...view(tree.scene,entries.slice(paging.start,paging.start+ornamentsPerTreePage),email,christmas?Date.parse('2026-12-25T08:00:00Z'):Date.now()),...paging,mine:tree.cards[email]??null};
    acknowledge();return result;
  }
  if(action==='remove'){
    if(tree.scene.owner===email)throw Error('Only the sender can remove an ornament.');
    delete tree.cards[email];
    localStorage.setItem(key,JSON.stringify(trees));return true;
  }
  if(action!=='hang'||tree.scene.owner===email) throw Error('Visit a friend to leave an ornament.');
  tree.cards[email]={...makeCard(input,name),branch:tree.cards[email]?.branch??'Anywhere'};
  localStorage.setItem(key,JSON.stringify(trees));
  acknowledge();
  return true;
}




