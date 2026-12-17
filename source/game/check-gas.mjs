// HtmlServiceのファイル連結だけを再現し、生成物をローカルで検査する。
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const gasDir=process.argv[2]||'gas';
const read=name=>fs.readFileSync(path.join(gasDir,name),'utf8');
const files=new Set(['Code.gs','appsscript.json','index.html']);
const context={HtmlService:{
 createHtmlOutputFromFile(name){files.add(name+'.html');return {getContent:()=>read(name+'.html')}},
 createTemplateFromFile(name){return {evaluate(){
  const html=read(name+'.html').replace(/<\?!= include\('([\w-]+)'\) \?>/g,(_,key)=>context.include(key));
  return {html,setTitle(){return this},addMetaTag(){return this}};
 }}}
}};
const {html}=vm.runInNewContext(read('Code.gs')+'\ndoGet()',context);
assert.equal(JSON.parse(read('appsscript.json')).webapp.access,'MYSELF');
assert.ok(!html.includes('<?'));
assert.deepEqual([...files].sort(),fs.readdirSync(gasDir).filter(f=>!f.startsWith('.')).sort());
const out=path.join(fs.mkdtempSync(path.join(os.tmpdir(),'design-quest-')),'index.html');
fs.writeFileSync(out,html);
console.log(pathToFileURL(out).href);
