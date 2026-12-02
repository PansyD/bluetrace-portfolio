import test from 'node:test';
import assert from 'node:assert/strict';
import {pages,questionProgress,needsPlacementDay,setAnswer} from '../dist/assets/checker-app.mjs';
import {normalized,fields,toggle} from '../dist/assets/questionnaire.mjs';
import {evaluate,ranges} from '../dist/assets/assessment.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';
import {resultContent} from '../dist/assets/result-view.mjs';

const draft={Q1:'yes',Q2:['sales']};
const progress=(a,id)=>{
 const route=pages(a);
 return questionProgress(route,route.findIndex(p=>p.id===id));
};
test('conditional follow-ups do not change the current progress on selection, back or restored answers',()=>{
 const a={...draft};
 const initial=progress(a,'Q5');
 for(const kinds of [['distribute'],['production','supply'],['logisticsSvc','repSvc'],['pending']]){
  setAnswer(a,'Q5',kinds);
  assert.equal(progress(a,'Q5'),initial);
  const route=pages(a);
  const values=route.map((_,i)=>questionProgress(route,i));
  assert.equal(values[0],0);
  assert.ok(values.every((v,i)=>v<100&&(!i||v>=values[i-1])));
  assert.equal(progress(JSON.parse(JSON.stringify(a)),'Q5'),initial);
 }
 assert.equal(progress({Q1:'outside'},'Q1'),0);
 assert.ok(progress({Q1:'yes',Q2:['unfinished']},'Q2')>0);
});
test('date entry can stay at month precision, accepts a known date or range, and never invents an unknown date',()=>{
 const a={...draft,Q5:['distribute'],activityChecklist:true,Q3:'month',Q7:['paper'],Q8:['food']};
 assert.equal(needsPlacementDay({...a,whenMonth:'2026-08'}),true);
 assert.equal(needsPlacementDay({...a,whenMonth:'2027-05'}),false);
 assert.equal(needsPlacementDay({...a,whenMonth:''}),false);
 for(const [kind,value,key] of [['month','2026-08','whenMonth'],['date','2026-08-12','whenDate'],['period',{start:'2026-08-11',end:'2026-08-13'},'whenRange']]){
  setAnswer(a,'Q3',kind);setAnswer(a,key,value);
  assert.ok(ranges(normalized(a)).p);
 }
 setAnswer(a,'Q3','unknown');assert.equal(ranges(normalized(a)).p,null);
 assert.equal(a.whenRange,undefined);
});
test('the activity checklist preserves both own filling and contracted steps and identifies them in the plan',()=>{
 const a={...draft,Q3:'month',whenMonth:'2030-02',Q7:['paper'],Q8:['none'],Q9:'once',Q10:['none']};
 const selected=toggle(fields.Q5,['fillOwn'],'fillThird',true);
 setAnswer(a,'Q5',selected);
 assert.ok(a.Q5.includes('fillOwn')&&a.Q5.includes('fillThird'));
 const n=normalized(a);
 assert.equal(n.sharedFilling,true);assert.equal(n.B16,'yes');
 const result=resultContent({lang:'en',plan:buildAgenda(evaluate(a),n)});
 assert.ok(result.sections.some(s=>s.stages.some(t=>t.items.some(i=>i.action.includes('by the contractor')))));
 setAnswer(a,'Q5',['fillThird']);
 assert.equal(normalized(a).B16,'contractor');assert.equal(normalized(a).sharedFilling,undefined);
});
