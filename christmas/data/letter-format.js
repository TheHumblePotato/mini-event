// Keep formatting in the protected message field so it follows the same release
// and privacy rules as the text. Unformatted letters retain their original form.
const prefix='\u001eChristmas letter 1\n';
export const letterFonts=['Georgia','Sans serif','Typewriter','Book serif'];
const kinds=['bold','italic','underline','font','link'];

export function letterUrl(value){
  try{
    const url=new URL(value);
    if(['https:','http:'].includes(url.protocol)&&!url.username&&!url.password)return url.href;
  }catch{}
  return '';
}

export function decodeLetter(message){
  if(message.startsWith(prefix)){
    try{
      const {text,marks}=JSON.parse(message.slice(prefix.length));
      if(typeof text==='string'&&Array.isArray(marks)){
        return {text,marks:marks.flatMap(mark=>{
          const {kind,start,end,value}=mark??{};
          if(!kinds.includes(kind)||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=end||end>text.length)return [];
          const safeValue=kind==='link'?letterUrl(value):kind==='font'?letterFonts.includes(value)&&value:true;
          return safeValue?[{kind,start,end,value:safeValue}]:[];
        })};
      }
    }catch{}
  }
  return {text:message,marks:[]};
}

export function encodeLetter(text,marks){
  return marks.length||text.startsWith(prefix)?prefix+JSON.stringify({text,marks}):text;
}

export function applyMark(marks,kind,start,end,value){
  const result=[];
  for(const mark of marks){
    if(value&&mark.kind===kind&&mark.value===value&&mark.end>=start&&mark.start<=end){
      start=Math.min(start,mark.start);end=Math.max(end,mark.end);continue;
    }
    if(mark.kind!==kind||mark.end<=start||mark.start>=end){result.push(mark);continue;}
    if(mark.start<start)result.push({...mark,end:start});
    if(mark.end>end)result.push({...mark,start:end});
  }
  if(value)result.push({kind,start,end,value});
  return result;
}

export function letterStyle(marks,start,end=start){
  return Object.fromEntries(marks.filter(mark=>start===end
    ? mark.start<start&&mark.end>=end&&(mark.kind!=='link'||mark.end>end)
    : mark.start<=start&&mark.end>=end).map(mark=>[mark.kind,mark.value]));
}

export function moveMarks(marks,start,end,length){
  const delta=length-(end-start);
  return marks.flatMap(mark=>{
    if(mark.end<=start)return [mark];
    if(mark.start>=end)return [{...mark,start:mark.start+delta,end:mark.end+delta}];
    // Text typed inside an existing span inherits its style.
    if(mark.start<start&&mark.end>end)return [{...mark,end:mark.end+delta}];
    if(mark.start<start)return [{...mark,end:start}];
    if(mark.end>end)return [{...mark,start:start+length,end:mark.end+delta}];
    return [];
  });
}

export function letterRuns(text,offset,marks){
  const end=offset+text.length;
  const visible=marks.filter(mark=>mark.start<end&&mark.end>offset);
  if(!visible.length)return [{text,style:{}}];
  const starts=new Map(),ends=new Map();
  const record=(map,point,mark)=>{if(!map.has(point))map.set(point,[]);map.get(point).push(mark);};
  for(const mark of visible){
    record(starts,Math.max(offset,mark.start),mark);
    record(ends,Math.min(end,mark.end),mark);
  }
  const points=[...new Set([offset,end,...starts.keys(),...ends.keys()])].sort((a,b)=>a-b);
  const active=new Set(),runs=[];
  for(let i=0;i<points.length-1;i++){
    const point=points[i];
    for(const mark of ends.get(point)??[])active.delete(mark);
    for(const mark of starts.get(point)??[])active.add(mark);
    runs.push({text:text.slice(point-offset,points[i+1]-offset),style:Object.fromEntries([...active].map(mark=>[mark.kind,mark.value]))});
  }
  return runs;
}
