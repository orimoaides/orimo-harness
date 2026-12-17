// 画面を自動で操作して撮る
import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';
const base=os.homedir()+'/Library/Caches/ms-playwright/';let bin;
for(const d of fs.readdirSync(base).filter(x=>x.startsWith('chromium_headless_shell')))for(const e of fs.readdirSync(base+d)){const p=base+d+'/'+e;if(fs.statSync(p).isDirectory())for(const f of fs.readdirSync(p))if(/headless.shell$/.test(f))bin=p+'/'+f}
const [,,file,script,w='1280',h='720']=process.argv;
const P=Number(process.env.TEST_PORT)||9333,c=spawn(bin,['--no-sandbox','--remote-debugging-port='+P,`--window-size=${w},${h}`,'--user-data-dir='+fs.mkdtempSync(os.tmpdir()+'/dq'),'about:blank'],{stdio:'ignore'});
const sl=ms=>new Promise(r=>setTimeout(r,ms));let t;for(let i=0;i<50;i++){try{t=(await(await fetch(`http://127.0.0.1:${P}/json`)).json()).find(x=>x.type==='page');if(t)break}catch{}await sl(200)}
const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const cb={},errs=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id)cb[m.id]?.(m.result||m);if(m.method==='Runtime.exceptionThrown')errs.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errs.push(m.params.entry.text)};
const send=(method,params={})=>new Promise(r=>{cb[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:false});
await send('Page.navigate',{url:file});await sl(1500);
const K={m:[77,'m'],Enter:[13,'Enter'],ArrowRight:[39,'ArrowRight'],ArrowLeft:[37,'ArrowLeft'],ArrowDown:[40,'ArrowDown'],ArrowUp:[38,'ArrowUp'],Escape:[27,'Escape'],Backspace:[8,'Backspace']};
fs.mkdirSync('s',{recursive:true});const api={sl,errs,key:async(k,hold=30)=>{const[c,n]=K[k];await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:n,code:n,windowsVirtualKeyCode:c});await sl(hold);await send('Input.dispatchKeyEvent',{type:'keyUp',key:n,code:n,windowsVirtualKeyCode:c})},
 ev:async x=>(await send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true})).result?.value,
 shot:async n=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(n,Buffer.from(r.data,'base64'))}};
try{await(await import(script)).default(api)}catch(e){console.log('ERR',e);errs.push(String(e))}console.log('画面のエラー:',errs.length?errs:'なし');ws.close();c.kill();process.exit(errs.length?1:0);
