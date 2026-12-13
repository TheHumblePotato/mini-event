import {scene} from '../scene/art.js';
import {winterAir} from '../scene/weather.js';

export function homeTree(art,defaults){
  art.innerHTML='<div class="hero-tree-scene" role="img" aria-label="A winter tree"><div class="hero-tree-art" inert></div></div><div class="hero-tree-pages" role="group" aria-label="Your tree pages" hidden><button type="button" aria-label="Previous tree page">←</button><span aria-live="polite"></span><button type="button" aria-label="Next tree page">→</button></div>';
  const stage=art.firstElementChild,drawing=stage.firstElementChild;
  const controls=art.lastElementChild,[prev,next]=controls.querySelectorAll('button');
  const label=controls.querySelector('span');
  drawing.innerHTML=scene(defaults);
  return async load=>{
    let page=1,loading=false,air;
    async function show(requested){
      if(loading)return;
      loading=true;
      try{
        const tree=await load(requested);
        if(!tree)return;
        drawing.innerHTML=scene(tree,true);
        stage.setAttribute('aria-label',tree.name+'’s tree');
        (air??=winterAir(stage)).set(tree.weather);
        page=tree.page;
        controls.hidden=tree.pages<=1;
        prev.disabled=page<=1;next.disabled=page>=tree.pages;
        label.textContent=page+' / '+tree.pages;
      }catch{
        if(!controls.hidden)label.textContent='Try again';
      }finally{loading=false;}
    }
    prev.onclick=()=>show(page-1);
    next.onclick=()=>show(page+1);
    addEventListener('pageshow',event=>{if(event.persisted)show(page);});
    await show(page);
  };
}
