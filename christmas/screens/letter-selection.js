// Convert DOM selection boundaries to offsets in the page's plain text.
export function letterSelection(editor){
  const selection=editor.ownerDocument.getSelection();
  if(!selection.rangeCount)return null;
  const range=selection.getRangeAt(0);
  if(!editor.contains(range.commonAncestorContainer))return null;
  function offset(node,index){
    const prefix=editor.ownerDocument.createRange();
    prefix.selectNodeContents(editor);prefix.setEnd(node,index);
    return prefix.toString().length;
  }
  return [offset(range.startContainer,range.startOffset),offset(range.endContainer,range.endOffset)];
}

export function selectLetterText(editor,start,end=start){
  const doc=editor.ownerDocument;
  function point(offset){
    const walker=doc.createTreeWalker(editor,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      if(offset<=node.length)return [node,Math.max(0,offset)];
      offset-=node.length;
    }
    return [editor,editor.childNodes.length];
  }
  const range=doc.createRange();
  range.setStart(...point(start));range.setEnd(...point(end));
  const selection=doc.getSelection();
  selection.removeAllRanges();selection.addRange(range);
}
