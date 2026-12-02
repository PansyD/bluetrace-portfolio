import test from 'node:test';
import assert from 'node:assert/strict';
import {active, normalized, migrateReviewedAnswers, migrateV28Answers, valid, fields} from '../dist/assets/questionnaire.mjs';
import {evaluate, ranges} from '../dist/assets/assessment.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';
import {renderResult} from '../dist/assets/result-view.mjs';

const transaction = {
  Q1:'yes', Q2:['sales'], Q5:['resell'], resellHandling:'unchanged', Q3:'date', whenDate:'2026-12-01',
  Q4:'DE', Q1dest:'DE', Q6:'later', Q7:['paper'], Q8:['none'], Q9:'once', Q10:['none']
};
const supply = {Q1:'yes',Q2:['material'],B1:'material'};
const resolvePlan = a => buildAgenda(evaluate(a), normalized(a));
const hasField = (a,id) => active(a).some(f=>f.id===id);
const ref = (a,re) => evaluate(a).find(row=>re.test(row.ref));

test('single staged report preserves the action order and provides one way to edit the answers',()=>{
  for(const a of [transaction,supply,{Q1:'outside'},{...transaction,Q1:'unknown'}]){
    const rows=evaluate(a), plan=resolvePlan(a),items=plan.flatMap(stage=>stage.items);
    const matched=items.flatMap(t=>t.rows);
    assert.deepEqual(matched.map(r=>r.ref+'|'+r.title[1]).sort(),rows.map(r=>r.ref+'|'+r.title[1]).sort());
    assert.equal(new Set(items.map(r=>r.id)).size,items.length);
    for(const lang of ['zh','en']){
      const n=Number(lang==='en'),html=renderResult({lang,rows,plan,scopeOnly:a.Q1==='outside'});
      assert.equal((html.match(/id="edit"/g)||[]).length,1);
      assert.ok(html.includes(lang==='en'?'Edit answers':'修改答案'));
      assert.doesNotMatch(html,/id="(?:csv|print|reset|other-country|other-pack)"|request=quote|CSV|Save PDF|交付范围与报价/);
      assert.equal((html.match(/class="br-plan"/g)||[]).length,1);
      assert.doesNotMatch(html, /br-disclosure|查看依据、时间与资料|怎么做|适用时间|What to prepare|<h5>/);
      let prev=-1;
      for(const item of items){
        assert.ok(item.action[n]&&item.when[n]&&item.sources.length);
        assert.ok(item.sources.every(source=>source.ref&&source.link));
        const encoded=item.action[n].replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
        const idx=html.indexOf('<p>'+encoded+'</p>',prev+1);
        assert.ok(idx>prev);prev=idx;
      }
      if(a.Q1!=='outside')for(const group of ['action','check','future']){
        const count=items.filter(r=>r.group===group).length;
        assert.equal(html.includes('href="#tasks-'+group+'"'),!!count);
        if(count)assert.ok(html.includes('id="tasks-'+group+'"'));
      }
    }
  }
});
test('e-commerce and transport labels do not depend on the order of multiple answers',()=>{
  const a={...transaction,Q2:['transport','ecom'],transportUser:'no'};
  const b={...a,Q2:['ecom','transport']};
  assert.deepEqual(evaluate(a), evaluate(b));
  assert.ok(ref(a,/12\(1\)–\(3\)/));
  assert.ok(!ref({...a,Q2:['transport']},/12\(1\)–\(3\)/));
});
test('upstream and use after unpacking change the task and stage instructions',()=>{
  const a={...transaction,Q5:['resell'],resellHandling:'handled',unpack:'yes',B7prior:'local',B7use:'own'};
  const find=v=>resolvePlan(v).flatMap(s=>s.items).find(item=>item.sources.some(r=>r.ref.includes('Recital 123')));
  const disposition=v=>evaluate(v).find(r=>r.ref.includes('Recital 123')).group;
  for(const id of ['B7use','B7prior']) assert.ok(active(a).find(f=>f.id===id).options.length>1);
  assert.equal(disposition(a),'scope');
  const resale=find({...a,B7use:'resell'}),repack=find({...a,B7use:'repack'}),buyer=find({...a,B7use:'resell',B7prior:'intermediary'});
  assert.equal(disposition({...a,B7use:'resell'}),'check');
  assert.notDeepEqual(resale.action,repack.action);assert.notDeepEqual(resale.action,buyer.action);
  assert.ok(!find({...a,unpack:'no'}));assert.equal(disposition({...a,Q4:'outside'}),'check');
});
test('old roles and year boundaries stay explicit, optional answers do not change legal findings',()=>{
  const m=migrateReviewedAnswers({...transaction,Q5:['oem'],B2:'unknown'});
  assert.deepEqual(m.Q5,['oem']);assert.ok(hasField(migrateV28Answers(m),'B2'));
  assert.deepEqual(migrateReviewedAnswers({...transaction,Q5:['resell']}).Q5,['resell']);
  assert.ok(!hasField(transaction,'B16'));assert.ok(!hasField(transaction,'unpack'));
  assert.ok(!active(transaction).find(f=>f.id==='Q6').options.some(o=>o.id==='only'));
  assert.deepEqual(evaluate(supply),evaluate({...supply,Q7:['plastic']}));
  const c={...transaction,Q10:['claims'],B25claims:['recycle'],B25scope:'unit'};
  assert.deepEqual(evaluate(c),evaluate({...c,B25media:['unknown']}));
  for(const pct of ['0','5','100','unknown']) assert.ok(valid(fields.B13value,{B13value:pct}));
  for(const pct of ['',-0.1,100.1]) assert.ok(!valid(fields.B13value,{B13value:pct}));
  assert.deepEqual(ranges({B24:'multiple',opRange:{start:'2028-01-01',end:'2029-03-01'}}).op,['2028-01-01','2029-03-01']);
  assert.equal(ranges({precision:'month',whenMonth:'2026-'}).p,null);
});
test('service-only paths keep the obligations arising from hands-on work',()=>{
  const a={...transaction,Q5:['service'],serviceKinds:['fulfil'],B8services:['warehouse','pack'],B8owner:'other',unpack:'yes',B7use:'repack',B7prior:'unknown',B16:'yes',B24:'date',opDate:'2031-01-01'};
  assert.ok(hasField(a,'Q4')&&hasField(a,'B16')&&hasField(a,'B8owner'));
  const rows=evaluate(a);assert.ok(rows.some(r=>r.article===24));assert.ok(rows.some(r=>r.article===20));
  assert.ok(rows.some(r=>r.ref.includes('Recital 123')));assert.ok(!rows.some(r=>r.article===15));
  const carrier={...a,B8services:['carrier']};assert.ok(!hasField(carrier,'B8owner')&&!hasField(carrier,'Q7'));
});

test('every action is cited on the page, with one ordered entry per milestone',()=>{
  const food={...transaction,Q7:['plastic'],Q8:['food'],B9:[{share:'high'}],B10bottle:'no',B10poly:'pet',B11:['none']};
  const stages=resolvePlan(food);
  const items=stages.flatMap(stage=>stage.items);
  const ids=items.map(item=>item.id);
  const get=id=>items.find(item=>item.id===id);
  const years=stages.map(stage=>stage.id).filter(id=>id!=='transaction');
  assert.deepEqual(years,[...years].sort());
  for(const id of ['materials','pfas','general-recycle','first-grade','scale-recycling','grade-ab','plastic-content','plastic-2040'])assert.ok(ids.includes(id),id);
  assert.equal(get('general-recycle').date,'2026-08-12');
  assert.equal(get('first-grade').date,'2030-01-01');
  assert.equal(get('scale-recycling').date,'2035-01-01');
  assert.equal(get('grade-ab').date,'2038-01-01');
  assert.match(get('plastic-content').action[0],/≥ 30%/);
  assert.match(get('plastic-2040').action[0],/≥ 50%/);
  assert.match(get('pfas').action[0],/总氟超过 50 mg\/kg/);
  for(const lang of ['zh','en']){
    const html=renderResult({lang,plan:stages});
    assert.doesNotMatch(html, /br-columns/);
    const stackedActions = html.match(/<div class="br-duty"><h4>[^<]+<\/h4>\s*<div class="br-refs"[^>]*>[\s\S]*?<\/div>\s*<div class="br-instruction">\s*<strong>(?:企业要做什么|Your action)<\/strong>\s*<p>[^<]+<\/p>\s*<\/div>\s*<\/div>\s*<\/li>/g);
    assert.equal(stackedActions?.length,items.length);
    for(const item of items){
      assert.ok(item.citations.some(c=>c.ref.startsWith('PPWR Art. ')&&c.link.includes('/2025/40/')));
      assert.ok(html.includes(item.title[Number(lang==='en')]));
      assert.ok(item.citations.every(c=>html.includes('href="'+c.link+'"')));
    }
    assert.doesNotMatch(html,/接单前先确认|接单到交货|按日期安排|Calendar actions/);
  }
});
test('scope and specific exceptions control which recycling and food-contact actions appear',()=>{
  const ids=a=>resolvePlan(a).flatMap(s=>s.items).map(i=>i.id);
  for(const id of ['pfas','plastic-content','plastic-2040','compost'])assert.ok(!ids(transaction).includes(id));
  assert.deepEqual(ids(supply),['supplier']);
  const permeable=ids({...transaction,Q10:['tea'],B14:'permeable'}),carton=ids({...transaction,Q10:['tea'],B14:'outer'});
  assert.ok(permeable.includes('compost')&&!permeable.includes('general-recycle'));
  assert.ok(carton.includes('general-recycle')&&!carton.includes('compost'));
  const cork=ids({...transaction,Q7:['cork']});
  assert.ok(cork.includes('special-use')&&!cork.includes('grade-ab'));
  assert.ok(!ids({...transaction,whenDate:'2026-08-11'}).includes('general-recycle'));
});
