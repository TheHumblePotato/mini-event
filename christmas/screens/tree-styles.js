import {options} from '../data/model.js';
import {scene} from '../scene/art.js';
import {animate} from './ceremony.js';

const fields = {species:'Tree species', setting:'Landscape', weather:'Weather', star:'Topper'};

export function treeStyleFields(form, tree, stage) {
  const controls = form.querySelector('.tree-style-fields');
  for (const [key, title] of Object.entries(fields)) {
    const label = document.createElement('label');
    label.textContent = title;
    const select = document.createElement('select');
    select.name = key;
    for (const value of options[key]) select.add(new Option(value, value));
    select.value = options[key].includes(tree[key]) ? tree[key] : options[key][0];
    label.append(select);
    controls.append(label);
  }
  const appearance = ['species','setting','weather','star'];
  let displayed = stage.firstElementChild ? tree : null;
  function preview() {
    const values = Object.fromEntries(new FormData(form));
    if (displayed && appearance.every(key => displayed[key] === values[key])) return;
    const current=stage.firstElementChild;
    if(!current){
      stage.innerHTML=scene({...tree,...values},true);
    }else{
      const template=document.createElement('template');
      template.innerHTML=scene({...tree,...values},true);
      const next=template.content.firstElementChild;
      if(displayed.setting!==values.setting||displayed.weather!==values.weather){
        for(const layer of ['.horizon','.village','.near-ground']){
          current.querySelector(layer).replaceChildren(...next.querySelector(layer).childNodes);
        }
      }
      if(displayed.species!==values.species){
        current.querySelector('.crown').replaceChildren(...next.querySelector('.crown').childNodes);
        animate(current.querySelector('.boughs'),[{opacity:.82},{opacity:1}],{duration:230});
      }else if(displayed.star!==values.star){
        current.querySelector('.tree-topper')?.remove();
        const topper=next.querySelector('.tree-topper');
        if(topper){
          current.querySelector('.boughs').after(topper);
          animate(topper,[{opacity:.35,translate:'0 -1.5px'},{opacity:1,translate:'0 0'}],{duration:230});
        }
      }
      current.dataset.setting=values.setting;
      current.dataset.weather=values.weather;
    }
    displayed = values;
  }
  controls.addEventListener('change', preview);
  preview();
  return preview;
}
