import assert from 'node:assert/strict';
import {test} from 'node:test';
import {applyMark,decodeLetter,encodeLetter,letterRuns,letterStyle,letterUrl,moveMarks} from '../../../christmas/data/letter-format.js';

test('rich text round-trips alongside legacy letters and manual page breaks',()=>{
  const text='Happy Christmas!\fSecond page.';
  let marks=applyMark([],'bold',0,16,true);
  marks=applyMark(marks,'italic',6,15,true);
  marks=applyMark(marks,'font',17,text.length,'Book serif');
  assert.deepEqual(decodeLetter(encodeLetter(text,marks)),{text,marks});
  assert.equal(encodeLetter(text,[]),text);
  assert.deepEqual(letterRuns(text.slice(6,16),6,marks),[
    {text:'Christmas',style:{bold:true,italic:true}},
    {text:'!',style:{bold:true}}
  ]);
});

test('removing part of a style and editing the text keeps the remaining spans attached',()=>{
  const marks=applyMark(applyMark([],'underline',0,10,true),'underline',3,6,false);
  const moved=moveMarks(marks,7,8,3);
  assert.deepEqual(moved.map(({start,end})=>[start,end]),[[0,3],[6,12]]);
});

test('typing beside formatted text extends its style without fragmenting it or extending a link',()=>{
  let marks=applyMark([],'bold',0,4,true);
  marks=applyMark(marks,'link',0,4,'https://example.com/');
  assert.deepEqual(letterStyle(marks,3),{bold:true,link:'https://example.com/'});
  assert.deepEqual(letterStyle(marks,4),{bold:true});
  marks=applyMark(moveMarks(marks,4,4,5),'bold',4,9,true);
  assert.deepEqual(letterRuns('Dear Alex',0,marks),[
    {text:'Dear',style:{bold:true,link:'https://example.com/'}},
    {text:' Alex',style:{bold:true}}
  ]);
});

test('decoded notes treat pasted HTML as text and discard unsafe style values',()=>{
  const text='<b>plain text</b>';
  const marks=['javascript:alert(1)','data:text/html,test','https://user@example.com','https://example.com'].map(value=>({kind:'link',start:0,end:3,value}));
  marks.push({kind:'font',start:0,end:4,value:'unlisted'});
  assert.deepEqual(decodeLetter(encodeLetter(text,marks)),{text,marks:[{kind:'link',start:0,end:3,value:'https://example.com/'}]});
  assert.equal(letterUrl('//example.com'),'');
});
