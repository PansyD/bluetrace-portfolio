import test from 'node:test';
import assert from 'node:assert/strict';
import {active, fields, migrateV28Answers, normalized, prune, toggle, valid} from '../dist/assets/questionnaire.mjs';
import {evaluate, project} from '../dist/assets/assessment.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';

const base = {Q1:'yes',Q2:['sales'],Q5:['resell'],resellHandling:'unchanged',Q4:'DE',Q1dest:'DE',
  Q6:'later',Q3:'date',whenDate:'2031-03-02',Q7:['paper'],Q8:['none'],Q9:'once',Q10:['none']};
const options = (a, field) => active(a).find(f => f.id === field)?.options.map(o => o.id) ?? [];
const hasField = (a, field) => active(a).some(f => f.id === field);
const refs = a => evaluate(a).map(row => row.ref);
const tasks = a => buildAgenda(evaluate(a),normalized(a)).flatMap(stage => stage.items);

test('every ordered pair of multi-select values either coexists or replaces the contradictory value', () => {
  for (const field of Object.values(fields).filter(f => f.type === 'multi')) {
    for (const first of field.options) for (const second of field.options) {
      if (first.id === second.id) continue;
      const pair = [first.id, second.id];
      const selected = toggle(field,[first.id],second.id,true);
      assert.ok(valid(field,{[field.id]:selected}), field.id);
      assert.deepEqual(new Set(selected),new Set(valid(field,{[field.id]:pair}) ? pair : [second.id]),field.id);
    }
  }
  const stale = {...base,Q8:['none','food']};
  prune(stale);
  assert.equal(stale.Q8,undefined);
});

test('screening distinguishes upstream supply, production, resale and an unidentified service', () => {
  assert.ok(options({},'Q5').includes('strip'));
  assert.ok(!options({},'Q5').includes('operate'));
  assert.deepEqual(options(base,'Q6'),['first','later','unknown']);
  assert.deepEqual(options({...base,Q4:'outside'},'Q6'),['direct','buyer','later','unknown']);
  for (const [answer,role] of [['own','brand'],['self','selfMake'],['customer','oemCustomer']])
    assert.deepEqual(normalized({...base,Q5:['production'],B2:answer}).Q5,[role]);
  const service = {...base,Q5:['service'],serviceKinds:['unknown']};
  assert.deepEqual(active(service).map(f=>f.id),['Q1','Q2','Q5','serviceKinds']);
  assert.deepEqual(normalized(service).Q5,['serviceUnknown']);
  assert.equal(tasks(service).length,1);
  assert.equal(tasks(service)[0].group,'check');
  const transport = {...base,Q2:['transport'],Q5:['resell','operate'],transportUser:'yes',B16:'yes',unpack:'yes'};
  assert.ok(!hasField(transport,'B16')&&!hasField(transport,'unpack')&&hasField(transport,'transportUser'));
  assert.equal(normalized(transport).unpack,'no');
});

test('material, contact and physical use limit follow-up questions and actions', () => {
  assert.ok(!options({...base,Q10:['retail']},'B12').includes('bag'));
  assert.ok(options({...base,Q7:['paper','unknown'],Q10:['retail']},'B12').includes('bag'));
  const group = {...base,Q2:['group','transport'],transportUser:'yes',B18:'groupBox',B19:'sites',B20:['none']};
  assert.ok(hasField(group,'B19'));
  assert.equal(project(normalized(group)).transportFormat,'listed');
  assert.ok(project(normalized(group)).formats.includes('groupBox'));
  const infant = {...base,Q7:['plastic'],Q8:['infant'],B9:[{share:'high'},{share:'high'}],B11:['infant'],B11scope:'some'};
  assert.ok(refs({...infant,infantContact:'yes'}).some(ref=>ref.startsWith('Art. 5(5)')));
  assert.ok(!normalized({...infant,infantContact:'no'}).Q8.includes('food'));
  assert.ok(!options({...infant,infantContact:'no'},'B11').includes('infant'));
  const composite = {...base,Q7:['paper','plastic'],Q10:['retail'],B12:['bundle'],B13build:'composite'};
  assert.ok(!hasField({...composite,B13value:'4.99'},'B13purpose'));
  assert.ok(hasField({...composite,B13value:'5'},'B13purpose'));
  for (const value of ['0','100']) {
    const conflict = {...composite,B13value:value};
    assert.equal(normalized(conflict).compositeWeightConflict,true);
    assert.equal(normalized(conflict).B13pct,'unknown');
    assert.match(tasks(conflict).find(t=>t.id==='composite').action[0],/称重结果/);
  }
});

test('a beverage use does not determine perishability and old ambiguous answers need confirmation', () => {
  const drinks = {...base,Q7:['plastic'],Q10:['beverage'],B21container:'bottle',B21size:'standard',finalDrink:'yes',B21beverage:'milk',B21perishable:'yes'};
  assert.equal(normalized(drinks).B21beverage,'milk');
  assert.equal(normalized(drinks).B21perishable,'yes');
  assert.ok(!hasField(drinks,'B22'));
  assert.equal(normalized({...drinks,B21beverage:'spirits',B21code:'yes'}).B21beverage,'spirits2208');
  assert.equal(normalized({...drinks,B21beverage:'spirits',B21code:'no'}).B21beverage,'spirits');
  assert.equal(migrateV28Answers({...drinks,B21beverage:'milk'}).B21beverage,undefined);
  assert.deepEqual(migrateV28Answers({...base,Q5:['resellOnly']}).Q5,['resell']);
  assert.equal(migrateV28Answers({...base,Q3:'actual',precision:'month'}).Q3,'month');
});
