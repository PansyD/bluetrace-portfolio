import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,questions,valid,migrateDraft,ruleVersion} from '../dist/assets/screening.mjs';

const basic={market:'yes',item:'yes',country:'DE',placement:'recent',type:'sales',site:'local',activities:['brand'],micro:'no',route:'local',materials:['paper'],special:['none'],use:'once',formats:['none'],fill:'no',evidence:['bom','supplier','epr']};
const evaluate=overrides=>assess({...basic,...overrides});
const row=(rows,term)=>rows.find(r=>r.title[1].includes(term));
const activity={formats:['takeaway'],type:'service',outlet:'regular',operationWhen:'date',operationDate:'2028-02-12'};
const target={type:'transport',transport:'eu',transportFormat:'listed',transportException:'none',reuseSize:'micro',reuseMass:'atMost1000',operationWhen:'date',operationDate:'2030-01-01'};

test('prior placement does not end screening of later conduct or destination EPR',()=>{
 const rows=evaluate({...activity,placement:'prior'});
 assert.equal(row(rows,'customer-owned').group,'action');
 assert.equal(row(rows,'Offer takeaway').group,'action');
 assert(row(rows,'EPR producer registration'));
 assert(!row(rows,'four metals'));
});
test('operating date crosses both takeaway deadlines independently of placement',()=>{
 for(const [date,byo,system] of [['2027-02-11','future','future'],['2027-02-12','action','future'],['2028-02-11','action','future'],['2028-02-12','action','action']]){
  const rows=evaluate({...activity,operationDate:date});
  assert.equal(row(rows,'customer-owned').group,byo);
  assert.equal(row(rows,'Offer takeaway').group,system);
 }
 assert.equal(row(evaluate({...activity,placement:'unknown'}),'customer-owned').group,'action');
 assert.equal(row(evaluate({...activity,operationWhen:'unknown'}),'customer-owned').group,'check');
});
test('both annual operator tests must hold in the specified country and year',()=>{
 const qualifies=x=>!!row(evaluate({...target,...x}),'Article 29 target exemption');
 assert(qualifies({}));
 for(const x of [{reuseMass:'over1000'},{reuseSize:'regular'},{reuseMass:'unknown'},{country:'unknown'},{operationWhen:'unknown'},{operationDate:'2029-12-31'},{market:'unknown'}])assert(!qualifies(x),JSON.stringify(x));
 assert(!row(evaluate(target),'40% transport'));
 assert(row(evaluate({...target,reuseMass:'over1000'}),'40% transport'));
 assert(row(evaluate(target),'EPR producer registration'));
});
test('sales area exemption is beverage-specific and includes the statutory boundary',()=>{
 const choices={...target,formats:['drinks','groupBox'],reuseMass:'over1000',drinkArea:'small'};
 assert(row(evaluate(choices),'Sales-area exemption'));
 assert(!row(evaluate(choices),'beverage final-distributor'));
 assert(row(evaluate(choices),'10% re-use target for grouped boxes'));
 assert(row(evaluate({...choices,drinkArea:'large'}),'beverage final-distributor'));
});
test('Article 29 transport-format exceptions do not suppress unrelated rules',()=>{
 for(const v of ['machine','foodFlex']){
  const rows=evaluate({...target,reuseSize:'regular',transportException:v});
  assert(row(rows,'Transport re-use exception'));
  assert(!row(rows,'40% transport'));
  assert(row(rows,'four metals'));
 }
});
test('mixed plastic parts retain each threshold and all remaining unknowns',()=>{
 const rows=evaluate({materials:['plastic'],plastic:['tiny','bottle','pet','otherContact','other','unclassified','compost']});
 assert(row(rows,'under-5%'));
 assert(row(rows,'remaining plastic parts'));
 const classified=rows.filter(r=>r.title[1].startsWith('Calculate post-consumer'));
 assert.equal(classified.length,4);
 const later=rows.filter(r=>r.ref==='Art. 7(2) · Annex II');
 assert.equal(later.length,4);
 assert.deepEqual(classified.map((r,i)=>[r.target[1].match(/\d+%/)[0],later[i].target[1].match(/\d+%/)[0]].join(' / ')).sort(),['10% / 25%','30% / 50%','30% / 65%','35% / 65%']);
 assert(row(rows,'compostable plastic'));
 assert(row(rows,'single-use beverage-bottle'));
});
test('tech file and DoC evidence are screened independently',()=>{
 for(const [present,missing] of [['techFile','EU declaration'],['declaration','Technical documentation']]){
  const gap=row(evaluate({evidence:[...basic.evidence,present]}),'outstanding evidence');
  assert(gap.action[1].includes(missing));
  assert(!gap.action[1].includes(present==='techFile'?'Technical documentation':'EU declaration'));
 }
 assert(!row(evaluate({evidence:[...basic.evidence,'techFile','declaration']}),'outstanding evidence'));
});
test('legacy combined answers must be reconfirmed without losing independent facts',()=>{
 const d={s:4,done:true,a:{...basic,plastic:'tiny',evidence:['doc','bom']}};
 const revised=migrateDraft(d);
 assert.equal(revised.rules,ruleVersion);
 assert(!('evidence' in revised.a));
 assert(!('plastic' in revised.a));
 assert.equal(revised.a.country,'DE');
 assert.deepEqual(migrateDraft(revised),revised);
});
test('food end-use and warehouse services alone do not establish legal status',()=>{
 assert(!row(evaluate({special:['infant']}),'PFAS'));
 assert(row(evaluate({special:['infant','food']}),'PFAS'));
 assert.equal(row(evaluate({activities:['warehouse']}),'fulfilment').group,'check');
});
test('Annex V composite, confirmed reusable, and very light carrier bags follow distinct paths',()=>{
 const spec={placement:'future',date:'2030-01-01',materials:['plastic'],plastic:['other'],formats:['dine']};
 assert(row(evaluate({...spec,composite:'mixed'}),'Verify plastic composition'));
 assert(row(evaluate({...spec,composite:'pure'}),'Check Annex V restriction 3'));
 assert(!row(evaluate({...spec,use:'system'}),'Annex V'));
 assert(row(evaluate({...spec,formats:['bag'],use:'system'}),'Check Annex V restriction 6'));
});
test('reusable transport packaging retains its own label duty; deposit eligibility is not DRS membership',()=>{
 const rows=evaluate({type:'transport',use:'system'});assert(row(rows,'reusable packaging labels'));
 assert(!row(rows,'sorting labels'));
 assert(row(evaluate({formats:['deposit']}),'sorting labels'));
 assert(row(evaluate({formats:['deposit']}),'deposit-return'));
});
test('2035 sorting is separated from recycling at scale and 2038 grade C is removed',()=>{
 const rs=evaluate({placement:'future',date:'2038-01-01'});
 assert(row(rs,'separate collection').action[1].includes('five years'));
 assert(row(rs,'A or B market-access'));
 assert(row(evaluate({placement:'future',date:'2029-12-31'}),'minimisation during the transition'));
 assert(!row(evaluate({placement:'future',date:'2030-01-01'}),'minimisation during the transition'));
});
test('activity date validation accepts earlier years and rejects impossible dates',()=>{
 const field=questions.find(q=>q.id==='operationDate');
 assert(valid(field,{operationDate:'2025-02-11'}));
 assert(!valid(field,{operationDate:'2027-02-29'}));
 assert(valid(field,{operationDate:'2028-02-29'}));
});
test('special formats, voluntary claims and crystal glass retain their own legal sources',()=>{
 const rs=evaluate({materials:['glass'],formats:['claims','sup']});
 assert(row(rs,'crystal')||row(rs,'glass derogation'));
 assert(row(rs,'environmental claims').ref.includes('14'));
 assert(row(rs,'single-use plastics').ref.includes('67(5)'));
});
