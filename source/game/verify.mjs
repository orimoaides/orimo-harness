import assert from 'node:assert/strict';

export default async function verify({sl,key,ev,shot,errs}){
 const failFirst=process.env.TEST_FAIL==='1';
 const check=await ev(`QUIZ_LEVELS.map(level=>[level.questions.length,...level.questions.map(q=>q.options.length)])`);
 assert.deepEqual(check,Array.from({length:3},()=>[10,...Array(10).fill(4)]));
 assert.equal(await ev('[...QUIZ_LEVELS,CASE_TRIAL].every(l=>l.questions.length===QUIZ_HINTS[l.id].length&&l.questions.every(q=>q.options.length===4&&q.options[q.answer]&&QUIZ_SOURCES[q.source]))'),true);
 const current=()=>ev(`(()=>{
  const visible=id=>!document.getElementById(id).hidden;
  const quiz=document.getElementById('quiz'),note=document.getElementById('answer-note');
  const rect=quiz.getBoundingClientRect(),stage=document.getElementById('stage').getBoundingClientRect();
  return {
   screen:DQ.screen,chapter:DQ.progress.chapter,ready:typeof document.querySelector('#tmenu li').onclick==='function',notebook:visible('notebook'),
   board:visible('scene')&&visible('blackboard')&&document.querySelector('#blackboard h1').textContent,
   lesson:visible('sheet')&&document.querySelector('.lesson-page')?.dataset.lesson,
   lessonOverflow:visible('sheet')&&(()=>{const p=document.querySelector('.lesson-page');if(!p)return false; const foot=p.querySelector('.lesson-source');return [...p.children].some(x=>x!==foot&&x.getBoundingClientRect().bottom>foot.getBoundingClientRect().top)})(),
   journal:visible('journal')&&document.getElementById('journal-title').textContent,
   hint:visible('quiz')&&visible('hint-copy'),
   rank:visible('rank'),quiz:visible('quiz'),feedback:!note.hidden&&visible('quiz'),result:visible('battleResult'),
   sheet:visible('sheet'),depart:visible('scene')&&visible('encounter'),
   source:document.getElementById('answer-source').getAttribute('href'),
   tag:document.getElementById('quizTitle').textContent,
   tally:document.querySelector('#battleResult .tally').textContent,
   overflow:visible('quiz')&&(rect.top<stage.top||rect.bottom>stage.bottom
    ||[...document.querySelectorAll('#cmd li')].some(item=>item.scrollWidth>item.clientWidth+1))
  };
 })()`);
 const enter=()=>key('Enter',17);
 const click=(selector,index)=>ev(`document.querySelector(${JSON.stringify(selector)}).children[${index}].click();true`);
 const until=async (predicate,advance)=>{
  for(let n=0;n<180;n++){
   const state=await current();
   assert.ok(!state.overflow,state.tag);
   assert.ok(!state.lessonOverflow,'Slide overflow: '+state.lesson);
   if(predicate(state))return state;
   if(advance)await advance(state);
   await sl(75);
  }
  throw Error('Timed out '+JSON.stringify(await current()));
 };
 const lessons=new Set();
 await key('ArrowDown');await enter();await sl(80);
 if(failFirst){
  await click('#tmenu',2);await sl(100);await click('#places .menu',2);
 }else await click('#tmenu',0);
 let classroomShot=false,departed=false,hintChecked=false;
 await until(s=>s.rank,async state=>{
  if(state.lesson&&!lessons.has(state.lesson)){
   lessons.add(state.lesson);
   await shot('s/lesson-'+state.lesson+'.png');
   if(state.lesson==='timeline'){
    await ev("document.querySelectorAll('#lesson-toc button')[2].click();true");
    await sl(120);
    const target=await current();assert.equal(target.lesson,'harness');
    await shot('s/lesson-harness.png');
    await ev("document.getElementById('sheet-prev').click();true");
    return;
   }
  }
  if(state.board&&!state.lesson&&!classroomShot){
   await enter();await sl(130);await shot('s/quest-class.png');classroomShot=true;return;
  }
  if(state.depart&&!departed){
   departed=true;await shot('s/quest-map.png');
   await key('ArrowLeft');await sl(100);
   assert.match(await ev("document.querySelector('#orimo').style.getPropertyValue('--map-x')"),/^336px$/);
   await click('#map-stations',0);
   await until(s=>s.journal==='他社の冒険記録');
   await click('#journal-menu',0);
   await until(s=>s.journal&&s.journal.startsWith('クラシル'));
   await shot('s/quest-case-note.png');await click('#journal-menu',0);
   await until(s=>s.journal==='他社の冒険記録');
   await click('#journal-menu',5);
   const bonus=await ev('CASE_TRIAL.questions.map(q=>q.answer)');
   for(const answer of bonus){
    await until(s=>s.quiz&&!s.feedback);
    await ev("document.getElementById('quiz-hint').click();true");
    assert.equal((await current()).hint,true);
    await click('#cmd',answer);await until(s=>s.feedback);await enter();
   }
   await until(s=>s.journal&&s.journal.includes('しるし'));await click('#journal-menu',0);
   await until(s=>s.journal==='他社の冒険記録');
   await click('#journal-menu',6);await until(s=>s.depart&&!s.journal);
   await click('#map-stations',1);
   await until(s=>s.journal==='これまでの戦績');await ev("document.querySelector('#journal-menu li:last-child').click();true");
   await until(s=>s.depart&&!s.journal);
   await click('#map-stations',2);return;
  }
  await enter();
 });
 if(!failFirst){assert.equal(lessons.size,7);assert.ok(departed);await shot('s/quest-ranks.png')}
 const levelAnswers=await ev('QUIZ_LEVELS.map(level=>level.questions.map(q=>q.answer))');
 async function round(level,correctCount,preview){
  await click('#rank-menu',level);
  for(const [i,answer] of levelAnswers[level].entries()){
   const question=await until(s=>s.quiz&&!s.feedback);
   assert.match(question.tag,new RegExp('第'+(i+1)+'問'));
   if(preview&&i===0){
    await shot('s/quest-level-'+level+'.png');
    await ev("document.getElementById('quiz-hint').click();true");
    assert.equal((await current()).hint,true);hintChecked=true;
    await shot('s/quest-hint-'+level+'.png');
   }
   await click('#cmd',i<correctCount?answer:(answer+1)%4);
   await until(s=>s.feedback);
   const state=await ev(`[...document.querySelectorAll('#cmd li')].map(li=>li.className)`);
   assert.ok(state[answer].includes('correct'));
   assert.equal(state.some(v=>v.includes('incorrect')),i>=correctCount);
   if(preview&&i===6)await shot('s/quest-feedback-'+level+'.png');
   await enter();
  }
 }
 if(failFirst){
  await round(2,6,false);
  const result=await until(s=>s.result);
  assert.match(result.tally,/6問正解/);
  assert.equal(await ev('DQ.progress.pass'),null);
  await click('#battleResult .menu',2);
  await until(s=>s.journal&&s.journal.endsWith('答え合わせ'));
  await click('#journal-menu',0);await until(s=>s.journal&&s.journal.includes('クラシル'));
  await key('Escape');await until(s=>s.journal&&s.journal.endsWith('答え合わせ'));
  await key('Escape');await until(s=>s.result);
  await click('#battleResult .menu',0);await until(s=>s.rank);
  assert.match(await ev("document.querySelector('#rank-menu').children[2].textContent"),/6\/10/);
 }
 for(const level of failFirst?[2]:[0,1,2]){
  await round(level,7,true);
  await until(s=>s.screen==='end',()=>enter());
  assert.match(await ev("document.getElementById('end-score').textContent"),/合格.*7問正解/);
  if(level===2){
   await sl(240);await shot('s/quest-passed.png');
   await ev("document.getElementById('end-review').click();true");
   await until(s=>s.journal&&s.journal.endsWith('答え合わせ'));
   await key('Escape');await until(s=>!s.journal);
   await ev("document.getElementById('end-notebook').click();true");
   await until(s=>s.notebook);
   await ev("document.getElementById('notebook-example').click();document.getElementById('notebook-save').click();true");
   assert.match(await ev("document.getElementById('notebook-status').textContent"),/保存しました/);
   await ev("const noteList=document.getElementById('note-list');noteList.value='-1';noteList.dispatchEvent(new Event('change'));document.getElementById('note-observed').value='追加の気づき';document.getElementById('note-next').value='次の検査';document.getElementById('notebook-save').click();true");
   assert.match(await ev("document.getElementById('notebook-status').textContent"),/2 件/);
   await shot('s/quest-notebook.png');
   await ev("document.getElementById('notebook-close').click();true");
   await until(s=>!s.notebook);
  }
  await until(s=>s.sheet,()=>enter());
  await until(s=>s.screen==='title'&&s.ready,()=>enter());
  if(!failFirst&&level<2){
   await click('#tmenu',2);await sl(140);await click('#places .menu',2);
   await until(s=>s.rank,()=>enter());
  }
 }
 assert.ok(hintChecked);
 if(!failFirst)assert.equal(await ev('DQ.progress.bonusBest'),3);
 assert.equal(errs.length,0);
 console.log({failFirst,lessons:[...lessons],best:await ev('DQ.progress.best'),finished:true});
}
