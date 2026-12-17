// 1小節8マス。1〜9、a、bは音階の度数、-は前の音を伸ばし、.は休む。
// 16小節の旋律と低音、分散和音をWeb Audioのクロックで合わせる。
function createScore(){
 const tunes={
  title:[112,62,'1451632514514251',
   '1-35 8--5|6-54 3-21|2-57 9-87|8--5 3-5.|6-68 a-98|7-53 2-3.|4-68 9-86|7--- 5-67|8-58 a--9|8-64 3-21|2-57 9-87|8--- .356|8-64 6---|4-32 1-24|5-79 8752|1--- ....'],
  road:[104,60,'1645234516342515',
   '3-5. 5-32|1-3. 6---|4-6. 8-76|5--- .2-1|2-46 5-42|3-5. 7-5.|6-54 3-21|2--- ....|3-5. 8-97|6-3. 1---|7-5. 3-57|6--- .8-6|4-24 6-84|5-72 3-42|1--3 5-3.|2--- ....'],
  cave:[74,57,'1645174516472451',
   '1--- ..53|6--- ....|.4-6 8---|7--- ..52|3--- .2-1|7--- ....|6-43 4---|2--- ....|8--- .5-3|6--- ..31|4--- ..68|7--- ....|2-4. 6--5|4--- ..32|5--2 3-2.|1--- ....'],
  castle:[88,65,'1541634515642341',
   '5--3 1-35|7--- 5---|6--5 4-68|5--- 3---|6-68 a--8|7--- 5-3.|4--6 8-64|5--- ....|3-58 a--8|9--- 7---|8--9 a-98|6--- 4---|2-46 8--6|5--3 7-5.|6-43 2-4.|3--- ....'],
  battle:[148,57,'1167455116742575',
   '1.15 3-51|8.85 3589|a-86 3.36|7-57 97-5|4.46 8-64|5.57 9-75|2-32 5752|3-21 1.35|8.58 a-98|5.35 8-53|6-86 a.98|7-97 b.97|8.64 2468|9-75 2-57|9.97 5-32|5--5 7-52'],
  end:[80,62,'1465234516344251',
   '1-35 8---|6--- 4--5|3-16 8--6|5--- ....|2-46 9--8|7--- 5-3.|4-68 a-98|9--- ....|8--5 3-5.|6--- 8-6.|7--5 3-2.|4--- ....|6-54 8-64|2--- 4-6.|5-79 8752|1--- ....']
 };
 const scales=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10]];
 let ctx,master,music,fx,brass,horns,noise,introEnd=0,current='',next=0,step=0,enabled=false,soft=false;
 function level(g,value,time=.1){g.gain.setTargetAtTime(value,ctx.currentTime,time)}
 function mix(){if(ctx){level(master,enabled&&!document.hidden?1:0,.018);level(music,soft?.28:1);level(fx,soft?.45:1)}}
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  music=ctx.createGain();music.connect(master);fx=ctx.createGain();fx.connect(master);
  const harmonic=new Float32Array([0,1,.64,.48,.36,.25,.22,.16,.12,.08,.052,.03,.01]);
  brass=ctx.createPeriodicWave(new Float32Array(harmonic.length),harmonic);
  const mellow=new Float32Array([0,1,.73,.23,.13,.055,.027,.019,.013]);
  horns=ctx.createPeriodicWave(new Float32Array(mellow.length),mellow);
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const a=noise.getChannelData(0);let seed=935;
  for(let i=0;i<a.length;i++){seed=(seed*16807)%2147483647;a[i]=seed/1073741824-1}
  setInterval(tick,50);
 }
 function tone(bus,f,t,d,type,amp,sweep){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;
  o.frequency.setValueAtTime(f,t);if(sweep)o.frequency.exponentialRampToValueAtTime(sweep,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+Math.min(.009,d*.12));
  g.gain.exponentialRampToValueAtTime(amp*.35,t+d*.78);g.gain.linearRampToValueAtTime(0,t+d);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.001);
 }
 // ファンファーレの金管。トランペットの明るい音と、ホルンの厚みを重ねる。
 function horn(bus,f,t,d,volume,wave=brass){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.setPeriodicWave(wave);
  o.frequency.setValueAtTime(f*.996,t);
  o.frequency.linearRampToValueAtTime(f,t+.026);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(volume,t+.028);
  g.gain.linearRampToValueAtTime(volume*.76,t+d*.76);
  g.gain.exponentialRampToValueAtTime(.0001,t+d+.105);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+d+.11);
 }
 function drum(bus,t,d,volume,frequency=1750){
  const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
  n.buffer=noise;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.65;
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  n.connect(filter);filter.connect(g);g.connect(bus);n.start(t,0,d);
 }
 function overture(){
  const start=ctx.currentTime+.045,unit=.18;
  const hz=n=>440*2**((n-69)/12);
  // 6/8拍子。高い金管の呼びかけに、低い金管が答える。
  // 各行は八分音符での開始位置と長さ、上声と内声のMIDI音高。
  const phrases=[
   [1,.72,78,69,62],[2,.72,76,67,62],[3,2.55,74,66,57],
   [6,.72,81,74,66],[7,.72,78,71,62],[8,.72,83,74,67],
   [9,2.55,86,78,69],
   [12,1.60,79,74,67],[14,.78,78,71,62],
   [15,1.55,76,71,64],[17,.78,73,67,57],
   [18,1.85,76,73,67],[20,.83,81,73,64],
   [21,4.6,86,78,69],
  ];
  const bass=[[0,38],[3,38],[6,43],[9,38],[12,43],[15,40],[18,45],[21,38]];
  for(const [offset,length,lead,middle,low] of phrases){
   const t=start+offset*unit,d=length*unit;
   horn(music,hz(lead),t,d,.118);
   horn(music,hz(lead)*1.002,t+.011,d,.031);
   horn(music,hz(middle),t+.008,d,.066,horns);
   horn(music,hz(low),t+.016,d,.062,horns);
   if(length>2)horn(music,hz(low-12),t+.019,d,.049,horns);
  }
  for(const [offset,note] of bass){
   const t=start+offset*unit;
   tone(music,hz(note),t,.40,'sine',.115,hz(note-2));
   horn(music,hz(note+12),t,.29,.043,horns);
  }
  const rolls=[[0,6,.7],[16,3,.55],[19,2,.65]];
  for(const [offset,count,strength] of rolls){
   for(let i=0;i<count;i++){
    drum(music,start+(offset+i/3)*unit,.11,.046*strength*(1+i/count),2100);
   }
  }
  for(const offset of [3,9,21])drum(music,start+offset*unit,.64,.057,6900);
  introEnd=start+27*unit;
 }
 function tick(){
  if(!enabled||document.hidden||!current)return;
  const [bpm,tonic,chords,line]=tunes[current],pattern=line.replace(/[ |]/g,'');
  const fierce=current==='battle',deep=current==='cave',beat=30/bpm;
  const scale=scales[Number(fierce||deep)];
  const hz=(n,oct=0)=>440*2**((tonic+scale[(n-1)%7]+12*(oct+Math.floor((n-1)/7))-69)/12);
  if(current==='title'&&next<introEnd)next=introEnd;
  if(next<ctx.currentTime)next=ctx.currentTime+.016;
  while(next<ctx.currentTime+.18){
   const p=step%8,root=+chords[step>>3],note=parseInt(pattern[step],12);
   if(note){
    let n=1;while(pattern[step+n]==='-')n++;
    if(current==='title'){
     horn(music,hz(note),next,beat*(n-.1),.059);
     horn(music,hz(note+5,-1),next,beat*(n-.13),.024);
    }else tone(music,hz(note),next,beat*(n-.13),deep?'sine':'square',deep?.056:.023);
    if(deep||current==='end')tone(music,hz(note,1),next+beat*1.5,beat*.86,'sine',.011);
   }
   if(p%4===0||fierce&&p%2===0)
    tone(music,hz(root+(p===4?4:0),-2),next,beat*(fierce?1.45:deep?3.8:2.5),'triangle',.072);
   if(!deep||p===2||p===7){
    const arp=(step<64?[0,4,2,4,0,2,4,7]:[7,4,2,4,7,4,2,0])[p];
    tone(music,hz(root+arp,-1),next,beat*.76,'triangle',.032);
   }
   if(fierce||current==='road'||current==='title'){
    if(p%4===0)tone(music,140,next,.115,'sine',.045,45);
    if(current==='title'&&p%4===2)drum(music,next,.13,.032);
    if(p%4===2||fierce&&p%2)tone(music,1650,next,.035,'triangle',.011,280);
   }
   step=(step+1)%128;next+=beat;
  }
 }
 function scene(name){
  if(current===name)return;current=name;step=0;next=0;
  if(ctx){
   const old=music;level(old,0,.03);setTimeout(()=>old.disconnect(),350);
   music=ctx.createGain();music.connect(master);music.gain.value=soft?.28:1;tick();
  }
 }
 function beep(f,d,type='square',amp=.024){if(enabled&&!document.hidden)tone(fx,f,ctx.currentTime,d,type,amp)}
 function toggle(){
  if(!ctx)init();enabled=!enabled;if(enabled){ctx.resume();if(current==='title'&&!introEnd)overture();tick()}mix();return enabled;
 }
 document.addEventListener('visibilitychange',()=>{mix();if(!document.hidden)tick()});
 return {scene,beep,toggle,quiet(v){soft=v;mix()},get track(){return current}};
}
