import test from 'node:test';
import assert from 'node:assert/strict';
import {active,normalized,valid,prune,placementConflict} from '../dist/assets/questionnaire.mjs';
import {setAnswer,pages} from '../dist/assets/checker-app.mjs';
import {evaluate} from '../dist/assets/assessment.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';
import {resultContent,renderResult} from '../dist/assets/result-view.mjs';

const pack={Q1:'planned',Q2:['sales'],Q5:['production'],B2:'self',Q4:'DE',Q1dest:'DE',Q3:'month',whenMonth:'2030-05',Q7:['paper'],Q8:['none'],Q9:'once',Q10:['none']};
const field=(a,id)=>active(a).find(f=>f.id===id);
const docs=a=>field(a,'documentProgress')?.records.map(r=>r.id)||[];
const refs=a=>evaluate(a).map(r=>r.ref);
const tasks=a=>buildAgenda(evaluate(a),normalized(a)).flatMap(g=>g.items);

test('one optional page distinguishes making, supplying, importing and distributing documents',()=>{
 assert.deepEqual(docs(pack),['spec','evidence','technical','declaration']);
 assert.deepEqual(docs({...pack,Q2:['unfinished']}),['spec','evidence']);
 assert.deepEqual(docs({...pack,Q5:['import']}),['access','copy']);
 assert.deepEqual(docs({...pack,Q5:['distribute']}),['distribution']);
 assert.deepEqual(docs({...pack,Q5:['import','distribute']}),['access','copy']);
 assert.deepEqual(docs({...pack,Q5:['production'],B2:'own',B4:'micro',B5:'same'}),['spec','evidence']);
 assert.deepEqual(docs({...pack,Q1:'outside'}),[]);
 assert.deepEqual(docs({...pack,Q2:['nonpack']}),[]);
 assert.deepEqual(docs({...pack,Q5:['logisticsSvc'],B8services:['carrier']}),[]);
 assert.equal(pages(pack).at(-1).id,'documentProgress');
 assert.equal(field(pack,'documentProgress').optional,true);
});

test('status changes the bilingual next step while preserving findings, counts and export boundary',()=>{
 for(const lang of ['zh','en']){
  const actions=new Set();
  for(const selection of [undefined,'ready','started','missing','unknown']){
   const a={...pack,documentProgress:{technical:selection,declaration:'missing'}};
   const plan=buildAgenda(evaluate(a),normalized(a)),work=plan.find(s=>s.id==='transaction');
   const result=resultContent({lang,plan});
   assert.deepEqual(refs(a),refs(pack));
   assert.deepEqual(result.metrics,resultContent({lang,plan:buildAgenda(evaluate(pack),normalized(pack))}).metrics);
   const item=work.items.find(t=>t.id==='manufacture');
   assert.ok(item&&item.citations.length);
   assert.equal(plan.flatMap(s=>s.items).filter(t=>t.id==='manufacture').length,1);
   const index=lang==='en'?1:0;
   const html=renderResult({lang,content:result});
   assert.ok(html.indexOf(item.title[index])<html.indexOf('id="track-dates"'));
   assert.doesNotMatch(html,/下一步文件工作|Your next document steps|br-document-steps/);
   assert.ok(!JSON.stringify(result).includes('data-record'));
   actions.add(item.action[index]);
  }
  assert.equal(actions.size,5);
 }
 const saved={...pack,documentProgress:{spec:'ready',technical:'started',other:'ready',evidence:'bad'}};
 prune(saved);assert.deepEqual(saved.documentProgress,{spec:'ready',technical:'started'});
 setAnswer(saved,'Q5',['distribute']);assert.equal(saved.documentProgress,undefined);
});

test('EU importer capacity, resale of the same unit, warehouses and pure carriage stay distinct',()=>{
 const a={...pack,Q5:['import','alter'],B3:['brand'],Q4:'outside',B4:'regular'};
 assert.ok(!docs(a).includes('declaration'));
 assert.ok(!refs(a).some(r=>r.includes('Annex VII–VIII')));
 assert.ok(refs(a).includes('Art. 3(1)(17), 18'));
 assert.ok(!refs({...pack,Q5:['import','distribute']}).includes('Art. 19, 44'));
 const carrier={...pack,Q5:['logisticsSvc'],B8services:['carrier']};
 assert.ok(evaluate(carrier).some(r=>r.group==='scope'));assert.equal(tasks(carrier).length,0);
 assert.ok(tasks({...carrier,B8services:['warehouse','pack'],B8owner:'other'}).some(t=>t.id==='provider'));
});

test('plastic share, component scope, format and contact answers reconcile across pages',()=>{
 const a={...pack,Q7:['plastic'],B9:[{share:'high'}],B11:['none'],Q8:['food']};
 const b=field(a,'B9');
 assert.ok(!valid(b,{B9:[{share:'low'}]}));assert.ok(valid(b,{B9:[{share:'high'}]}));
 assert.ok(!valid(b,{B9:Array.from({length:21},()=>({share:'high'}))}));
 assert.ok(!field(a,'B10poly').options.some(o=>o.id==='nonPlastic'));
 assert.ok(!field({...a,Q6:'first'},'B6shape').options.some(o=>o.id==='material'));
 const bottle={...a,Q8:['none'],Q10:['beverage'],B21container:'bottle'};
 assert.ok(normalized(bottle).Q8.includes('food'));assert.ok(refs(bottle).some(r=>r.startsWith('Art. 5(5)')));
 assert.ok(!normalized({...a,Q8:['none'],Q10:['tea'],B14:'outer'}).Q8.includes('food'));
 assert.ok(normalized({...a,Q8:['none'],Q10:['tea'],B14:'permeable'}).Q8.includes('food'));
});

test('medical transport exceptions and EPS and XPS lead to separate actions',()=>{
 const medical={...pack,Q2:['transport'],Q8:['device'],customMedical:'yes'};
 assert.deepEqual(docs(medical),['spec','evidence']);
 assert.match(tasks(medical).find(t=>t.id==='manufacture').action[0],/15\(11\)/);
 assert.ok(docs({...medical,customMedical:'no'}).includes('declaration'));
 const foam={...pack,Q7:['plastic'],B9:[{share:'high'}],Q10:['sup'],B12:['foamDrink'],foamMaterial:'eps'};
 assert.ok(tasks(foam).some(t=>t.id==='existing-foam'));assert.ok(!tasks(foam).some(t=>t.id==='single-use'));
 const xps={...foam,foamMaterial:'xps'};
 assert.ok(tasks(xps).some(t=>t.id==='single-use'&&t.date==='2029-02-12'));assert.ok(!tasks(xps).some(t=>t.id==='existing-foam'));
 assert.equal(field({...foam,Q9:'system'},'foamMaterial'),undefined);
});

test('planned, actual and legacy supply states and dated bounds survive round trips',()=>{
 assert.equal(normalized(pack).marketStage,'planned');
 assert.equal(normalized({...pack,Q1:'supplied',whenMonth:'2025-01'}).marketStage,'supplied');
 assert.equal(normalized({...pack,Q1:'yes'}).marketStage,undefined);
 assert.ok(placementConflict({marketStage:'supplied',type:'month'},'2099-12'));
 assert.ok(placementConflict({marketStage:'planned',type:'range'},{start:'2000-01-01',end:'2001-01-01'}));
 assert.equal(normalized({...pack,Q1:'supplied',whenMonth:'2099-01'}).whenMonth,undefined);
});

test('the mounted optional form saves one status and opens the actionable report',async()=>{
 const draft={Q1:'planned',Q2:['unfinished']};
 const stored=new Map([['bluetrace-checker-2026-12-01',JSON.stringify({schema:30,a:draft,where:'documentProgress',done:false})]]);
 globalThis.sessionStorage={getItem:k=>stored.get(k)||null,setItem:(k,v)=>stored.set(k,v)};
 globalThis.window={scrollTo(){}};
 const next={disabled:false},btn={addEventListener(){},focus(){}};
 const form={querySelector:s=>s==='#next'?next:null};
 const main={innerHTML:'',focus(){},querySelector:s=>s==='form'?form:s==='.btb'?null:btn};
 const {mountChecker}=await import('../dist/assets/checker-app.mjs?test-documents');
 mountChecker(main,'zh');assert.match(main.innerHTML,/针对这款包装，以下资料目前准备到哪一步了/);
 assert.equal((main.innerHTML.match(/data-record=/g)||[]).length,2);
 form.onchange({target:{dataset:{f:'documentProgress',record:'spec'},type:'select-one',value:'ready',hasAttribute:()=>false}});
 form.onsubmit({preventDefault(){}});
 assert.match(main.innerHTML,/<dt>你的角色<\/dt><dd>包装材料或部件供货方<\/dd>/);assert.doesNotMatch(main.innerHTML,/下一步文件工作/);assert.match(main.innerHTML,/核对已有规格和部件清单/);
 assert.ok(main.innerHTML.indexOf('按业务环节办理')<main.innerHTML.indexOf('核对已有规格'));
 assert.ok(main.innerHTML.indexOf('核对已有规格')<main.innerHTML.indexOf('查看问卷记录'));
 assert.equal(JSON.parse(stored.get('bluetrace-checker-2026-12-01')).a.documentProgress.spec,'ready');
 delete globalThis.sessionStorage;delete globalThis.window;
});

test('document work is assigned once per role, with the original findings, dates and sources',()=>{
 const examples=[
  [pack,{technical:'ready',declaration:'missing',spec:'started'},['manufacture','materials']],
  [{...pack,Q2:['unfinished']},{spec:'ready',evidence:'unknown'},['supplier']],
  [{...pack,Q5:['import']},{access:'started',copy:'ready'},['imports']],
  [{...pack,Q5:['distribute']},{distribution:'ready'},['resale']],
  [{...pack,Q5:['repSvc'],B26:'both'},{mandate:'ready'},['mandate']]
 ];
 for(const [sample,progress,owners] of examples){
  const a={...sample,documentProgress:progress};
  const plan=buildAgenda(evaluate(a),normalized(a));
  for(const id of owners){
   const work=plan.find(s=>s.id==='transaction').items.find(t=>t.id===id);
   assert.ok(work&&work.citations.length);
   if(work.date){assert.match(work.when[0],/2026年8月12日/);assert.match(work.when[1],/12 August 2026/);}
   assert.equal(plan.flatMap(s=>s.items).filter(t=>t.id===id).length,1);
   const original=tasks(sample).find(t=>t.id===id);
   assert.equal(original.group,work.group);
   assert.deepEqual(original.citations,work.citations);
  }
  for(const lang of ['zh','en']){
   const content=resultContent({lang,plan});
   assert.ok(!('documents' in content));
   assert.ok(content.sections.every(s=>['work','dates'].includes(s.kind)));
  }
 }
 const item=tasks({...pack,documentProgress:{technical:'ready',declaration:'missing'}}).find(t=>t.id==='manufacture');
 assert.match(item.title[0],/核对技术文件并完成符合性声明/);
 assert.match(item.action[0],/已有技术文件.*符合适用要求后.*签发声明/);
 assert.doesNotMatch(item.action[0],/编制技术文件/);
});
