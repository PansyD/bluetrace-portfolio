import test from 'node:test';
import assert from 'node:assert/strict';
import {active,normalized,migrateV35Answers,valid} from '../dist/assets/questionnaire.mjs';
import {pages,setAnswer} from '../dist/assets/checker-app.mjs';
import {evaluate} from '../dist/assets/assessment.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';
import {resultContent} from '../dist/assets/result-view.mjs';

const standard={Q1:'yes',Q2:['sales'],Q5:['distribute'],activityChecklist:true,Q4:'DE',Q1dest:'DE',Q6:'later',Q3:'month',whenMonth:'2027-05',Q7:['paper'],Q8:['none'],Q9:'once',Q10:['none']};
const has=(a,id)=>active(a).some(f=>f.id===id);
const output=(a,lang='zh')=>resultContent({lang,plan:buildAgenda(evaluate(a),normalized(a))}).sections;
const tasks=(a,lang='zh')=>output(a,lang).flatMap(s=>s.stages.flatMap(t=>t.items));
const oem={...standard,Q5:['production'],B2:'customer',clientScope:'pack',clientMicro:'micro',clientPlace:'same'};
test('client commissioning handles all supplier locations and keeps the client separate from the reporting company',()=>{
 for(const [place,expected] of [['same','同一成员国'],['different','双方所在地不同'],['unknown','核实双方']]){
  const a={...oem,clientPlace:place};
  assert.ok(has(a,'clientMicro'));assert.equal(normalized(a).opMicro,undefined);
  assert.ok(tasks(a).some(t=>t.action.includes(expected)&&t.citations.some(c=>c.ref.includes('15(12)'))));
  assert.ok(tasks(a,'en').some(t=>t.title==='Check the technical file and declaration'));
  assert.ok(!tasks(a,'en').some(t=>t.title==='Deliver packaging specifications and evidence'));
 }
 for(const a of [{...oem,clientMicro:'unknown'},{...oem,clientScope:'goods'},{...oem,Q4:'unknown'}]){
  assert.ok(tasks(a,'en').some(t=>t.action.includes('before assigning')));
  assert.ok(!tasks(a,'en').some(t=>t.title==='Check the technical file and declaration'));
 }
 assert.ok(!has({...oem,Q4:'outside'},'clientMicro'));
 assert.ok(!has({...oem,clientMicro:'regular'},'clientPlace'));
 assert.ok(tasks({...oem,clientMicro:'regular'},'en').some(t=>t.title==='Deliver packaging specifications and evidence'));
});
test('the explicit activity checklist routes known handling once, with a shorter unchanged resale route',()=>{
 const raw={...standard,Q2:['transport']};
 setAnswer(raw,'Q5',['distribute','strip','carry','fillThird']);
 const n=normalized(raw);assert.equal(n.unpack,'yes');assert.equal(n.B16,'contractor');assert.equal(n.transportUser,'yes');
 for(const id of ['unpack','B16','resellHandling','transportUser'])assert.ok(!has(raw,id),id);
 assert.ok(has(raw,'B7use')&&has(raw,'B18'));
 setAnswer(raw,'Q5',['distribute']);
 assert.ok(!has(raw,'B7use')&&!has(raw,'B18'));
 assert.equal(normalized(raw).unpack,'no');
 assert.equal(pages({...raw,Q2:['unfinished']}).filter(p=>p.items.some(f=>!f.optional)).length,2);
 const carrier={...standard,Q5:['logisticsSvc'],B8services:['carrier']};
 assert.ok(!has(carrier,'serviceKinds')&&!has(carrier,'Q7'));
});
test('sales area and exemptions follow the operating year and declared product, separately from deposits',()=>{
 const a={...standard,Q8:['food'],Q10:['beverage'],finalDrink:'yes',Q7:['glass'],B21beverage:'ordinary',B21perishable:'no',B24:'same'};
 assert.ok(!has(a,'B22')&&!has(a,'B21perishable'));
 assert.deepEqual(output({...a,B22:'large'}),output({...a,B22:'small'}));
 const in2030={...a,B24:'date',opDate:'2030-01-01'};
 assert.ok(has(in2030,'B22')&&has(in2030,'B21perishable'));
 assert.notDeepEqual(output({...in2030,B22:'large'}),output({...in2030,B22:'small'}));
 const milk={...in2030,Q7:['aluminium'],B21container:'metal',B21size:'standard',B21beverage:'milk',drinkSubtype:'listedAnalogue'};
 assert.ok(!has(milk,'B22')&&!has(milk,'B21perishable'));
 assert.ok(tasks(milk,'en').some(t=>t.action.includes('does not establish a deposit exemption')));
 const cross={...in2030,B24:'period',opRange:{start:'2029-12-20',end:'2030-01-10'}};
 assert.ok(!has(cross,'B22'));
});
test('fully covered medical plastic stops resin questions; mixed coverage and exact 5% keep the checks',()=>{
 const a={...standard,Q7:['plastic'],Q8:['drug'],B9:[{name:'瓶身',share:'high'}],B11:['immediate']};
 assert.ok(!has(a,'B10poly')&&!has(a,'B10bottle'));
 assert.deepEqual(output({...a,B10poly:'pet'}),output({...a,B10poly:'other'}));
 const mixed={...a,B9:[{share:'high'},{share:'high'}],B11scope:'some'};
 assert.ok(has(mixed,'B10poly'));
 assert.ok(!has({...mixed,B11scope:'all'},'B10poly'));
 const threshold={...standard,Q7:['plastic','paper'],Q8:['food'],B11:['none']};
 assert.ok(!has({...threshold,B9:[{share:'low'}]},'B10poly'));
 assert.ok(has({...threshold,B9:[{share:'high'}]},'B10poly'));
});
test('claims scope affects action text in both languages and the optional property list can remain empty',()=>{
 const a={...standard,Q10:['claims'],claimObject:'clear'};
 assert.ok(active(a).every(f=>f.optional||valid(f,a)));
 for(const lang of ['zh','en']){
  assert.deepEqual(output(a,lang),output({...a,B25claims:['recycle']},lang));
  assert.notDeepEqual(output(a,lang),output({...a,claimObject:'unclear'},lang));
 }
});
test('composite share categories preserve the separate exact 5% interpretation without inventing a weight',()=>{
 const a={...standard,Q7:['paper','plastic'],Q10:['retail'],B12:['bundle'],B13build:'composite'};
 for(const band of ['below','equal','above','unknown']){
  assert.equal(has({...a,compositeShare:band},'B13purpose'),band!=='below');
  assert.equal(normalized({...a,compositeShare:band}).B13value,undefined);
 }
 assert.ok(tasks({...a,compositeShare:'equal'}).some(t=>t.action.includes('恰好5%')));
});
test('a saved V35 draft carries known answers and only reopens unresolved facts',()=>{
 const old={...standard,Q5:['resell'],activityChecklist:undefined,resellHandling:'unchanged',Q10:['claims'],B25scope:'unit',B25claims:['recycle']};
 const n=migrateV35Answers(old);
 assert.deepEqual(n.Q5,['distribute']);assert.equal(n.claimObject,'clear');assert.deepEqual(n.B25claims,['recycle']);
 assert.equal(n.whenMonth,'2027-05');
 assert.ok(migrateV35Answers({...old,resellHandling:'unknown'}).Q5.includes('pending'));
 assert.ok(has(migrateV35Answers({...old,Q5:['production'],B2:'customer'}),'clientScope'));
});

test('ask for the day only when the reported month spans a relevant placement requirement',()=>{
 const a={...standard,Q8:['food']};
 for(const [whenMonth,crosses] of [['2026-08',true],['2027-05',false],['2028-02',false]]){
  assert.equal(evaluate({...a,whenMonth}).some(r=>r.topic==='placementBoundary'),crosses);
  assert.equal(tasks({...a,whenMonth},'en').some(t=>t.title==='First placement day to confirm'),crosses);
 }
});
