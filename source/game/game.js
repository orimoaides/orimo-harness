(function(){
const $=selector=>document.querySelector(selector);
const stage=$('#stage');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const score=createScore();
const progress={chapter:0,best:{},pass:null,readCases:[],last:null,bonusBest:null};
const saveKey='design-quest-v5';
const PASS_MARK=7;
let screen='title';
let onKey=null;

function fit(){
 const scale=Math.min(innerWidth/1280,innerHeight/720);
 stage.style.transform=`translate(${(innerWidth-1280*scale)/2}px,${(innerHeight-720*scale)/2}px) scale(${scale})`;
}
addEventListener('resize',fit);fit();

function fan(){
 [523,659,784,1047].forEach((pitch,index)=>setTimeout(()=>score.beep(pitch,.16),index*110));
}

function show(name,track){
 screen=name;
 stage.dataset.screen=name;
 for(const id of ['title','prologue','scene','end'])$('#'+id).hidden=id!==name;
 score.scene(track);
}
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function fade(action){
 $('#fade').classList.add('on');
 if(!reducedMotion)await delay(265);
 action();
 $('#fade').classList.remove('on');
 if(!reducedMotion)await delay(275);
}

function press(){
 return new Promise(resolve=>{
  onKey=key=>{
   if(key!=='ok'&&key!=='back')return;
   onKey=null;resolve(key);
  };
 });
}
async function say(speaker,copy){
 const box=$('#msg'),who=box.querySelector('.who'),text=box.querySelector('.tx'),next=box.querySelector('.nx');
 who.hidden=!speaker;who.textContent=speaker;text.textContent='';next.hidden=true;
 box.setAttribute('aria-label',speaker?speaker+'。'+copy:copy);box.hidden=false;
 let skip=reducedMotion;
 onKey=key=>{if(key==='ok')skip=true};
 for(let i=1;i<=copy.length&&!skip;i++){
  text.textContent=copy.slice(0,i);
  if(i%5===0)score.beep(speaker==='AIフクロウ' ? 760 : 500,.026,'triangle',.018);
  await delay(18);
 }
 text.textContent=copy;next.hidden=false;await press();box.hidden=true;
}
function choose(list,index=0,canGoBack=false,columns=1){
 return new Promise(resolve=>{
  let current=index;
  const items=[...list.children];
  const update=()=>{
  items.forEach((item,i)=>item.classList.toggle('on',i===current));
  if(list.scrollHeight>list.clientHeight)items[current]?.scrollIntoView({block:'nearest'});
 };
  const finish=value=>{
   onKey=null;
   items.forEach(item=>item.onclick=null);
   score.beep(760,.06);resolve(value);
  };
  for(const [i,item] of items.entries())item.onclick=event=>{event.stopPropagation();finish(i)};
  update();
  onKey=key=>{
   if(key==='ok'){finish(current);return}
   if(key==='back'&&canGoBack){finish(-1);return}
   if(columns===2&&/^[1-4]$/.test(key)){finish(Number(key)-1);return}
   const step={left:-1,up:-columns,right:1,down:columns}[key];
   if(!step)return;
   current=(current+step+items.length)%items.length;update();score.beep(500,.03);
  };
 });
}
function menuItems(list,labels){
 list.replaceChildren(...labels.map(label=>{
  const item=document.createElement('li');item.textContent=label;return item;
 }));
}
async function askQuestion(question,level,number,onAnswer){
 const panel=$('#quiz'),options=$('#cmd'),note=$('#answer-note');
 const hint=$('#quiz-hint'),hintCopy=$('#hint-copy');
 hint.hidden=false;hintCopy.hidden=true;hint.setAttribute('aria-expanded','false');
 hintCopy.textContent=QUIZ_HINTS[level.id][number-1];
 hint.onclick=()=>{
  hintCopy.hidden=!hintCopy.hidden;hint.setAttribute('aria-expanded',String(!hintCopy.hidden));hint.blur();
 };
 $('#quizTitle').textContent=`${level.name}　第${number}問 / ${level.questions.length}`;
 $('#question').textContent=question.ask;
 menuItems(options,question.options);
 for(const [i,item] of [...options.children].entries()){
  const badge=document.createElement('span');
  badge.className='choice-letter';badge.textContent='ABCD'[i];
  item.prepend(badge);
 }
 panel.classList.remove('answered');note.hidden=true;panel.hidden=false;
 const answer=await choose(options,0,false,2);
 hint.hidden=true;hintCopy.hidden=true;hint.onclick=null;
 const correct=answer===question.answer;
 for(const [i,item] of [...options.children].entries()){
  item.classList.remove('on');
  if(i===question.answer)item.classList.add('correct');
  if(i===answer&&!correct)item.classList.add('incorrect');
 }
 panel.classList.add('answered');
 $('#answer-text').textContent=(correct?'正解。':'正解は '+ 'ABCD'[question.answer]+'。')+question.why;
 const source=$('#answer-source'),citation=QUIZ_SOURCES[question.source];
 source.hidden=!citation;
 if(citation){source.href=citation[1];source.textContent=citation[0]}
 note.hidden=false;
 onAnswer(correct);
 await press();
 panel.hidden=true;
 return correct;
}

async function sheets(ids){
 const panel=$('#sheet'),content=panel.querySelector('.in'),counter=panel.querySelector('.pos');
 const toc=$('#lesson-toc'),prev=$('#sheet-prev'),next=$('#sheet-next');
 const lecture=ids[0]!=='refs';
 panel.dataset.mode=lecture?'lecture':'refs';
 score.quiet(true);panel.hidden=false;
 toc.replaceChildren();
 const tabs=lecture?ids.map((id,index)=>{
  const item=document.createElement('li');
  const button=document.createElement('button');
  const number=document.createElement('span');
  number.className='toc-number';number.textContent=String(index+1).padStart(2,'0');
  button.type='button';button.append(number,LESSONS[index][1]);item.append(button);toc.append(item);
  return button;
 }):[];
 for(let i=0;i<ids.length;){
  content.innerHTML=SHEETS[ids[i]];
  for(const a of content.querySelectorAll('a')){a.target='_blank';a.rel='noopener noreferrer'}
  for(const [j,tab] of tabs.entries()){
   if(i===j)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');
  }
  counter.textContent=lecture?(i+1)+' / '+ids.length:'参考資料';
  panel.querySelector('.deck-meter i').style.width=(i+1)/ids.length*100+'%';
  prev.disabled=i===0;
  next.textContent=i+1<ids.length?'次の資料 →':lecture?'授業を終える →':'タイトルへ →';
  i=await new Promise(resolve=>{
   const finish=page=>{onKey=null;resolve(page)};
   prev.onclick=()=>{prev.blur();finish(Math.max(i-1,0))};
   next.onclick=()=>{next.blur();finish(i+1)};
   tabs.forEach((tab,j)=>{tab.onclick=()=>{tab.blur();finish(j)}});
   onKey=key=>{
    if(key==='ok'||key==='right')finish(i+1);
    if(key==='back'||key==='left')finish(Math.max(i-1,0));
   };
  });
 }
 for(const tab of tabs)tab.onclick=null;
 prev.onclick=next.onclick=null;
 panel.hidden=true;content.replaceChildren();score.quiet(false);
}

function save(){
 try{localStorage.setItem(saveKey,JSON.stringify(progress))}catch{}
}
function load(){
 try{
  const data=JSON.parse(localStorage.getItem(saveKey));
  if(data&&Number.isInteger(data.chapter)&&CHAPTERS[data.chapter]&&data.best){
   return {...data,readCases:Array.isArray(data.readCases)?data.readCases:[],last:data.last?.edition===2?data.last:null};
  }
 }catch{}
 return null;
}
function setScene(kind,background,chapter,track){
 $('#scene').dataset.scene=kind;
 $('#backdrop').src=IMG[background];
 $('#chapter').textContent=CHAPTERS[chapter];
 $('#blackboard').hidden=kind!=='class';
 $('#teacher').hidden=kind!=='class';
 $('#orimo').hidden=kind==='class';
 $('#orimo').classList.remove('walk');
 $('#companion').hidden=kind!=='trial';
 $('#opponent').hidden=kind!=='trial';
 $('#encounter').hidden=true;
 $('#map-stations').hidden=kind!=='journey';
 $('#progress').hidden=kind!=='trial';
 show('scene',track);
}
async function classScene(){
 await fade(()=>show('prologue','road'));
 await press();
 await fade(()=>setScene('class','studio',0,'castle'));
 await say('おりも先生','こんにちは。AIが返事をするところから、仕事を任せるところまで。\n今日は、そこに必要になった仕組みを資料で見ていきます。');
 await sheets(LESSONS.map(([id])=>id));
 await say('おりも先生','授業はここまで。草原で、いまの話がどれだけ身についたか試しておいで。');
}
const STOPS=[
 {id:'library',name:'事例図書館',x:171},
 {id:'record',name:'冒険の記録',x:664},
 {id:'battle',name:'草原へ',x:1114}
];
let mapX=361,mapActive=false;

function placeAdventurer(x,pace=0){
 mapX=Math.max(70,Math.min(1205,x));
 const hero=$('#orimo'),mile=mapX/1280;
 hero.style.setProperty('--map-x',mapX+'px');
 hero.style.setProperty('--map-y',(348+69*Math.sin(Math.PI*mile))+'px');
 if(pace)hero.classList.toggle('face-left',pace<0);
 const near=STOPS.find(stop=>Math.abs(stop.x-mapX)<96);
 $('#encounter').textContent=near?'Enter　'+near.name+'へ':'← → 歩く　／　行き先の看板をクリック';
 for(const button of $('#map-stations').children)button.classList.toggle('near',button.dataset.stop===near?.id);
 return near;
}

function nextStop(){
 return new Promise(resolve=>{
  mapActive=true;
  const stations=$('#map-stations').children;
  const finish=stop=>{
   onKey=null;mapActive=false;
   for(const button of stations)button.onclick=null;
   resolve(stop);
  };
  for(const [i,button] of [...stations].entries())button.onclick=()=>{
   button.blur();const stop=STOPS[i];placeAdventurer(stop.x);finish(stop.id);
  };
  onKey=key=>{
   if(key==='left'||key==='right')placeAdventurer(mapX+(key==='left'?-25:25),key==='left'?-1:1);
   if(key==='ok'){
    const near=placeAdventurer(mapX);
    if(near){finish(near.id);return}
    placeAdventurer(STOPS.find(stop=>stop.x>mapX)?.x||STOPS.at(-1).x);
   }
  };
 });
}

function journalPage(kicker,title,summary,items,note='',citation){
 const panel=$('#journal'),menu=$('#journal-menu');
 $('#journal-kicker').textContent=kicker;
 $('#journal-title').textContent=title;
 $('#journal-summary').textContent=summary;
 const noteBox=$('#journal-note'),source=$('#journal-source');
 noteBox.hidden=!note;noteBox.textContent=note;
 source.hidden=!citation;
 if(citation){source.href=citation[1];source.textContent=citation[0]}
 menuItems(menu,items);
 panel.hidden=false;
 return choose(menu,0,true);
}

async function caseLibrary(){
 for(;;){
  const index=await journalPage('寄り道　事例図書館','他社の冒険記録',
   '読んだ事例　'+progress.readCases.length+' / '+CASES.length,
   [...CASES.map(item=>(progress.readCases.includes(item.source)?'◆　':'◇　')+item.title),
    '変化級　事例の寄り道 '+(progress.bonusBest==null?'3問':'最高 '+progress.bonusBest+' / 3'),'マップへもどる']);
  if(index<0||index===CASES.length+1)break;
  if(index===CASES.length){await caseChallenge();continue;}
  const item=CASES[index];
  if(!progress.readCases.includes(item.source)){progress.readCases.push(item.source);save();score.beep(930,.18,'triangle',.05)}
  await journalPage('事例カード',item.title,item.summary,['一覧にもどる'],item.takeaway,QUIZ_SOURCES[item.source]);
 }
 $('#journal').hidden=true;
}

async function caseChallenge(){
 $('#journal').hidden=true;
 $('#encounter').hidden=true;$('#map-stations').hidden=true;
 let points=0;
 for(const [i,question] of CASE_TRIAL.questions.entries()){
  await askQuestion(question,CASE_TRIAL,i+1,correct=>{
   if(correct)points++;
   score.beep(correct?960:170,.17,'triangle',.07);
  });
 }
 progress.bonusBest=Math.max(points,progress.bonusBest||0);save();
 if(points===CASE_TRIAL.questions.length)fan();
 await journalPage('変化級　事例の寄り道',points===3?'事例の読み手のしるしを手に入れた！':'事例の寄り道　終了',
  '正解 '+points+' / 3　本編の合否には入りません。',['図書館にもどる']);
 $('#map-stations').hidden=false;$('#encounter').hidden=false;
}

async function reviewMistakes(last){
 if(!last)return;
 const level=QUIZ_LEVELS.find(item=>item.id===last.level);
 if(!level)return;
 for(;;){
  const items=last.wrong.map(i=>'第'+(i+1)+'問　'+level.questions[i].ask);
  const index=await journalPage('直近の挑戦',level.name+'の答え合わせ',
   last.wrong.length?'正解 '+last.correct+' / 10　間違えた問題を選んで確認できます。':'全問正解！',
   [...items,'もどる']);
  if(index<0||index===items.length)break;
  const question=level.questions[last.wrong[index]];
  await journalPage('答え合わせ',question.ask,'正解　'+question.options[question.answer],['一覧にもどる'],
   question.why,QUIZ_SOURCES[question.source]);
 }
 $('#journal').hidden=true;
}

async function battleRecord(){
 const summary=QUIZ_LEVELS.map(level=>{
  const best=progress.best[level.id];
  return level.name+'  '+(best==null?'未挑戦':'最高 '+best+' / 10'+(best>=PASS_MARK?' 合格':''));
 }).join('　｜　');
 for(;;){
  const choices=progress.last?['知見帳をひらく','直近の答え合わせ','マップへもどる']:['知見帳をひらく','マップへもどる'];
  const n=await journalPage('冒険の記録','これまでの戦績',summary,choices);
  if(n===0){$('#journal').hidden=true;await notebook();continue}
  if(n===1&&progress.last){await reviewMistakes(progress.last);continue}
  $('#journal').hidden=true;return;
 }
}

async function journey(){
 await fade(()=>setScene('journey','village',1,'road'));
 placeAdventurer(361);
 await say('','赤髪の冒険者は町へ出た。草原への道には、他のチームの記録を集めた図書館もある。');
 $('#encounter').hidden=false;
 for(;;){
  const stop=await nextStop();
  if(stop==='battle')break;
  if(stop==='library')await caseLibrary();else await battleRecord();
 }
 $('#map-stations').hidden=true;$('#encounter').hidden=true;
 await delay(reducedMotion?0:250);
}
function showMarks(marks,total){
 const bar=$('#hearts');
 bar.replaceChildren(...Array.from({length:total},(_,i)=>{
  const pip=document.createElement('span');
  pip.className=marks[i]===true?'right':marks[i]===false?'wrong':'unanswered';
  pip.textContent=marks[i]===true?'○':marks[i]===false?'×':'·';
  return pip;
 }));
 bar.setAttribute('aria-label',`${marks.length}問回答、${marks.filter(Boolean).length}問正解`);
}

async function chooseLevel(initial){
 const panel=$('#rank'),list=$('#rank-menu');
 const labels=QUIZ_LEVELS.map(level=>{
  const best=progress.best[level.id];
  return `${level.name}　${level.description}${best==null?'':`　最高 ${best}/10`}`;
 });
 menuItems(list,[...labels,'タイトルにもどる']);
 panel.hidden=false;
 const pick=await choose(list,initial,true);
 panel.hidden=true;
 return pick<0||pick===QUIZ_LEVELS.length?-1:pick;
}

async function trial(){
 await fade(()=>{
  setScene('trial','meadow',2,'battle');
  $('#progress').textContent='10問中7問で合格';
  showMarks([],10);
 });
 await say('','AIフクロウが あらわれた！');
 await say('AIフクロウ','おれのこと、どこまで知ってる？\n十問勝負だ。まずは難易度を選んでくれ。');
 let selected=0;
 for(;;){
  const index=await chooseLevel(selected);
  if(index<0)return false;
  selected=index;
  const level=QUIZ_LEVELS[index],marks=[];
  showMarks(marks,level.questions.length);
  for(const [i,question] of level.questions.entries()){
   $('#progress').textContent=`${level.name}　${marks.filter(Boolean).length}問正解`;
   await askQuestion(question,level,i+1,correct=>{
    marks.push(correct);
    showMarks(marks,level.questions.length);
    $('#progress').textContent=`${level.name}　${marks.filter(Boolean).length}問正解`;
    score.beep(correct?960:170,.17,'triangle',.07);
    const owl=$('#companion');
    if(correct&&!reducedMotion&&owl.animate)owl.animate([
     {transform:'rotate(0deg)'},
     {transform:'rotate(9deg) translateX(12px)'},
     {transform:'rotate(0deg)'}
    ],{duration:245});
   });
  }
  const correct=marks.filter(Boolean).length;
  progress.best[level.id]=Math.max(correct,progress.best[level.id]||0);
  progress.last={edition:2,level:level.id,correct,wrong:marks.flatMap((pass,i)=>pass?[]:[i])};
  if(correct>=PASS_MARK){
   progress.pass={level:level.id,correct};save();
   score.scene('road');fan();
   await say('AIフクロウ','おれのこと、知ってるじゃん！\n合格。おれも旅に入れてくれよ。');
   return true;
  }
  save();
  const panel=$('#battleResult');
  panel.querySelector('h2').textContent='あと一歩！';
  panel.querySelector('.tally').textContent=`${level.name}　10問中${correct}問正解　合格は7問`;
  const menu=panel.querySelector('.menu');
  menuItems(menu,['難易度を選び直す','タイトルにもどる','答え合わせをする']);
  for(;;){
   panel.hidden=false;
   const again=await choose(menu);
   panel.hidden=true;
   if(again===1)return false;
   if(again===0)break;
   await reviewMistakes(progress.last);
  }
 }
}

function notebook(){
 const pane=$('#notebook'),seen=$('#note-observed'),next=$('#note-next'),status=$('#notebook-status');
 const list=$('#note-list'),saveButton=$('#notebook-save'),close=$('#notebook-close');
 const example=$('#notebook-example'),copy=$('#notebook-copy'),download=$('#notebook-export');
 const key='design-quest-field-notes-v2';
 let entries=[];
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(saved))entries=saved.filter(item=>typeof item?.observed==='string'&&typeof item?.next==='string');
  else{
   const previous=JSON.parse(localStorage.getItem('design-quest-field-notes-v1'));
   if(previous?.observed||previous?.next)entries=[previous];
  }
 }catch{}
 let selection=-1;
 const buttons=[saveButton,close,example,copy,download];
 function showList(){
  const labels=['新しい知見を書く',...entries.map((entry,index)=>
   (index+1)+'　'+(entry.observed||entry.next).slice(0,27))];
  list.replaceChildren(...labels.map((text,index)=>{
   const item=document.createElement('option');
   item.value=String(index-1);item.textContent=text;return item;
  }));
  list.value=String(selection);
  download.disabled=!entries.length;
 }
 function fill(){
  seen.value=entries[selection]?.observed||'';
  next.value=entries[selection]?.next||'';
  status.textContent='保存した知見は '+entries.length+' 件。このブラウザに保存します。';
 }
 const draft=()=>({observed:seen.value.trim(),next:next.value.trim()});
 function format(entry){
  return '### 起きたこと\n\n'+entry.observed+'\n\n### 次の仕事に残すこと\n\n'+entry.next;
 }
 showList();fill();pane.hidden=false;
 return new Promise(resolve=>{
  const done=()=>{
   for(const button of buttons)button.onclick=null;
   list.onchange=null;pane.hidden=true;onKey=null;resolve();
  };
  onKey=key=>{if(key==='back')done()};
  close.onclick=done;
  list.onchange=()=>{
   selection=Number(list.value);fill();
  };
  example.onclick=()=>{
   if(seen.value||next.value){
    status.textContent='例　入力エラーを見落とした → 手本にエラー状態を追加し、スマホ幅で再検査する。';
    return;
   }
   seen.value='入力を間違えたとき、直す場所が分かりにくかった。';
   next.value='エラーが起きた状態の手本を渡し、スマホで原因と直す箇所が分かるか確かめる。';
   status.textContent='例を入れました。自分の仕事に合わせて書き換えられます。';
  };
  saveButton.onclick=()=>{
   const entry=draft();
   if(!entry.observed||!entry.next){status.textContent='起きたことと、次回に残すことを両方書いてください。';return}
   const position=selection===-1?entries.length:selection;
   const updated=entries.slice();updated[position]=entry;
   try{
    localStorage.setItem(key,JSON.stringify(updated));entries=updated;selection=position;showList();
    status.textContent='知見帳に保存しました。'+entries.length+' 件。';score.beep(930,.16,'triangle',.06);
   }catch{status.textContent='このブラウザでは保存できません。コピーで持ち帰れます。'}
  };
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(format(draft()));status.textContent='表示中のメモをコピーしました。'}
   catch{status.textContent='コピーできませんでした。各欄の文字を選択して持ち帰れます。'}
  };
  download.onclick=()=>{
   const memo='# 育つハーネスの知見帳\n\n'+entries.map((entry,index)=>
    '## 知見 '+(index+1)+'\n\n'+format(entry)).join('\n\n');
   const url=URL.createObjectURL(new Blob([memo],{type:'text/markdown;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;link.download='育つハーネスの知見帳.md';
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  seen.focus();
 });
}

async function ending(){
 const pass=progress.pass;
 const level=QUIZ_LEVELS.find(item=>item.id===pass?.level);
 if(!level)return;
 $('#end-score').textContent=`${level.name} 合格　10問中${pass.correct}問正解`;
 await fade(()=>show('end','end'));
 fan();
 const button=$('#end-review'),notes=$('#end-notebook');
 button.hidden=progress.last?.level!==pass.level||progress.last.correct!==pass.correct;
 for(;;){
  const action=await new Promise(resolve=>{
   button.onclick=()=>{onKey=null;button.blur();resolve('review')};
   notes.onclick=()=>{onKey=null;notes.blur();resolve('notes')};
   onKey=key=>{if(key==='ok'||key==='back'){onKey=null;resolve('next')}};
  });
  button.onclick=notes.onclick=null;
  if(action==='next')break;
  if(action==='notes')await notebook();else await reviewMistakes(progress.last);
 }
 await sheets(['refs']);
}
const chapters=[classScene,journey,trial,ending];

async function play(start){
 for(let i=start;i<chapters.length;i++){
  progress.chapter=i;save();
  if(await chapters[i]()===false)return;
 }
}

function toggleSound(){
 const button=$('#bs');
 try{
  const enabled=score.toggle();
  button.textContent=enabled?'♪ 音あり [M]':'音なし [M]';
  button.setAttribute('aria-pressed',String(enabled));
 }catch{button.textContent='音声を再生できません'}
}

async function selectChapter(){
 const box=$('#places'),list=box.querySelector('ul');
 const accessible=progress.pass?CHAPTERS:CHAPTERS.slice(0,3);
 menuItems(list,[...accessible,'もどる']);box.hidden=false;
 const selected=await choose(list,0,true);
 box.hidden=true;
 return selected<accessible.length?selected:-1;
}

async function title(){
 show('title','title');
 const opening=$('#opening'),menu=$('#tmenu'),sound=$('#bs');
 sound.hidden=true;
 if(await choose(opening)===0)toggleSound();
 opening.hidden=true;sound.hidden=false;menu.hidden=false;
 for(;;){
  if(screen!=='title')await fade(()=>show('title','title'));
  const selection=await choose(menu);
  const checkpoint=load();
  if(checkpoint){Object.assign(progress,checkpoint)}
  const start=selection===0?0:selection===1&&checkpoint?checkpoint.chapter:await selectChapter();
  if(start<0)continue;
  await play(start);
 }
}

const bindings={Enter:'ok',' ':'ok',PageDown:'ok',ArrowLeft:'left',ArrowRight:'right',
 ArrowUp:'up',ArrowDown:'down',Backspace:'back',PageUp:'back',Escape:'back'};
addEventListener('keydown',event=>{
 if(event.metaKey||event.ctrlKey||event.altKey)return;
 if(event.target.closest?.('input,textarea,select,[contenteditable]')){
  if(event.key==='Escape'){event.preventDefault();onKey?.('back')}
  return;
 }
 if(event.repeat&&!(mapActive&&['ArrowLeft','ArrowRight'].includes(event.key)))return;
 const key=event.key.toLowerCase();
 if(key==='h'&&!$('#quiz').hidden&&!$('#quiz-hint').hidden){$('#quiz-hint').click();return;}
 if(key==='m'){
  if(!$('#opening').hidden)$('#opening li').click();else toggleSound();
  return;
 }
 if(key==='f'){
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch{}
  return;
 }
 const binding=bindings[event.key]||(/^[1-4]$/.test(key)?key:null);
 if(!binding||event.target.closest?.('a,button')&&binding==='ok')return;
 event.preventDefault();onKey?.(binding);
});
$('#bs').onclick=event=>{event.stopPropagation();toggleSound();event.currentTarget.blur()};
stage.onclick=event=>{if(!event.target.closest('a,button,.menu,textarea,input,select,#notebook'))onKey?.('ok')};

$('#tlogo').src=IMG.logo;
$('#teacher').src=$('#sheet-guide img').src=IMG.professor;
$('#companion').src=$('#end-ai').src=IMG.owl;
$('#title-landscape').src=$('#end-landscape').src=IMG.meadow;
$('#title-owl').src=IMG.owl;
$('#orimo').src=$('#end-orimo').src=$('#title-hero').src=IMG.adventurer;
const review=$('#review');
for(const [heading,copy] of REVIEW){
 const item=document.createElement('li'),title=document.createElement('strong'),note=document.createElement('p');
 title.textContent=heading;note.textContent=copy;item.append(title,note);review.append(item);
}
window.DQ={get screen(){return screen},progress,score};
title();
})();
