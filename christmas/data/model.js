import {decodeLetter} from './letter-format.js';

export const options = {
  species: ['Fir', 'Spruce', 'Blue cedar', 'Scots pine', 'Cypress', 'Western hemlock', 'Atlas cedar', 'Giant sequoia', 'Paper birch', 'Monkey puzzle', 'European larch', 'Stone pine'], setting: ['Courtyard', 'Woodland', 'Alpine dusk', 'Frozen lake', 'Northern lights', 'Harbor lights', 'Solstice mill', 'Snowbound railway', 'Glasshouse garden', 'Skating pond', 'Clocktower market', 'Tidepool cove', 'Glacier grotto', 'Summit observatory', 'Heron marsh', 'Bookbindery lane'],
  weather: ['Snowfall', 'Clear', 'Flurries', 'Snowstorm', 'Diamond dust', 'Lake mist', 'Sleet', 'Feather snow', 'Ice halo', 'Graupel', 'Light pillars'], star: ['None', 'Brass', 'Silver', 'Rose gold', 'Glass spire', 'Paper angel', 'Ribbon bow', 'Holly spray', 'Stained glass rosette', 'Straw wheel', 'Bethlehem star', 'Blown glass finial', 'Lace angel'],
  visibility: ['Public', 'Private'], kind: ['Bell','Bauble','Snowflake','Gift','Ribbon','Mitten','Stocking','Candle','Gingerbread','Wreath','Cocoa mug','Snow globe','Heart','Lantern','Candy cane','Snowman','Pinecone','Paper star','Jewel','Drum','Mushroom','Cabin','Book','Acorn','Painted pear','Wrapped sweet','Pocket watch','Teapot','Cardinal','Snowy owl'],
  paper: ['Parchment', 'Botanical', 'Polar blue', 'Cranberry border', 'Linen weave', 'Music manuscript', 'Marbled jade', 'Airmail', 'Field notebook', 'Tide chart'],
  color: ['Cranberry', 'Gold', 'Ice blue', 'Plum', 'Copper', 'Mint', 'Sapphire', 'Evergreen', 'Ivory', 'Mulberry', 'Tangerine', 'Rose quartz', 'Pewter', 'Peacock', 'Lampblack', 'Lichen', 'Ultramarine', 'Lilac chalk']
};
export function schoolName(email) {
  const address = String(email).toLowerCase();
  if (address === 'carolynj30@lakesideschool.org') return 'Seek J';
  const title = s => s[0].toUpperCase() + s.slice(1);
  const staff = /^([a-z]+)\.([a-z]+)@lakesideschool\.org$/.exec(address);
  if (staff) return title(staff[1]) + ' ' + title(staff[2]);
  const student = /^([a-z]+)([a-z])\d{2}@lakesideschool\.org$/.exec(address);
  return student ? title(student[1]) + ' ' + title(student[2]) + '.' : null;
}
export function settings(input, keys) {
  for (const key of keys) if (!options[key].includes(input[key]) && !(key==='kind' && legacyKinds.includes(input[key]))) throw Error('Choose a valid ' + key + '.');
  return Object.fromEntries(keys.map(key => [key,input[key]]));
}
export function treeSettings(input) {
  return settings(input,['species','setting','weather','star','visibility']);
}
export function makeCard(input,name) {
  if (typeof input.message !== 'string' || !decodeLetter(input.message).text.trim())
    throw Error('Write a Christmas note before hanging it.');
  return {...settings({...input,paper:input.paper??'Parchment'},['kind','color','visibility','paper']),message:input.message,name};
}
export function view(tree, entries, uid, now = Date.now()) {
  const owner = tree.owner === uid;
  const released = now >= Date.parse('2026-12-25T08:00:00Z');
  const {owner:unused,...scene} = tree;
  return {...scene,owner,released,mine:entries.find(([author]) => author === uid)?.[1] || null,
    cards:entries.map(([author,card]) => ({key:author,branch:card.branch??'Anywhere',kind:card.kind,color:card.color,paper:card.paper??'Parchment',name:card.name,
      message: released && (owner || author === uid || card.visibility === 'Public') ? card.message : null}))};
}








export const ornamentsPerTreePage=12;
export function treePage(total,requested=1){
  const pages=Math.max(1,Math.ceil(total/ornamentsPerTreePage));
  const page=Math.max(1,Math.min(pages,Number.isSafeInteger(requested)?requested:1));
  return {total,pages,page,start:(page-1)*ornamentsPerTreePage};
}

export function treeAppearance({name,species,setting,weather,star},cards,paging){
  return {name,species,setting,weather,star,page:paging.page,pages:paging.pages,
    cards:cards.map(({kind,color})=>({kind,color}))};
}



// Existing signed ornaments remain readable after the workshop collection is curated.
export const legacyKinds = ['Bell', 'Gift', 'Ribbon', 'Snowflake', 'Lantern', 'Mitten', 'Bauble', 'Heart', 'Crescent', 'Skate', 'Cardinal', 'Pinecone', 'Candle', 'Snowman', 'Apple', 'Candy cane', 'Gingerbread', 'Stocking', 'Jewel', 'Paper star', 'Mushroom', 'Teapot', 'Cabin', 'Fox', 'Wreath', 'Sled', 'Dove', 'Drum', 'Pocket watch', 'Painted pear', 'Tiny violin', 'Snow globe', 'Acorn', 'Wool scarf', 'Toy sailboat', 'Wrapped sweet', 'Brass key', 'Winter boot', 'Book', 'Arctic hare', 'Rocking horse', 'Snowy owl', 'Cocoa mug', 'Music box', 'Koi kite', 'Hourglass', 'Accordion', 'Clove pomander', 'Thread spool', 'Tram car', 'Fountain pen nib', 'Christmas pudding', 'Nutcracker', 'Christmas robin'].filter(kind=>!options.kind.includes(kind));
