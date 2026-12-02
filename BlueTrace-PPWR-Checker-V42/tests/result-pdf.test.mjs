import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resultContent, renderResult} from '../dist/assets/result-view.mjs';
import {createResultPdf} from '../dist/assets/result-pdf.mjs';
import {PDFDocument} from '../dist/assets/pdf/pdf-lib.mjs';
import {buildAgenda} from '../dist/assets/business-agenda.mjs';
import {evaluate} from '../dist/assets/assessment.mjs';
import {normalized} from '../dist/assets/questionnaire.mjs';

const sample = {Q1:'yes',Q2:['sales'],Q5:['resell'],resellHandling:'unchanged',Q3:'date',
  whenDate:'2026-12-01',Q4:'DE',Q1dest:'DE',Q6:'later',Q7:['plastic'],Q8:['food'],
  B9:[{share:'high'}],B10bottle:'no',B10poly:'pet',B11:['none'],Q9:'once',Q10:['none']};
const plan = buildAgenda(evaluate(sample),normalized(sample));
const assets = new URL('../dist/assets/pdf/',import.meta.url);
const template = await readFile(new URL('font-template.pdf',assets));
const metrics = JSON.parse(await readFile(new URL('font-metrics.json',assets)));

for (const lang of ['zh','en']) {
  test(lang+' report exports each action once in the right section, without questionnaire or form data',async()=>{
    const input={lang,plan,record:[{label:'private question',value:'PRIVATE ANSWER'}]};
    const report=resultContent(input);
    const rendered=renderResult(input);
    assert.match(rendered,/data-result-pdf>/);
    assert.equal(rendered.match(/class="br-track br-track-/g).length,2);
    assert.ok(rendered.includes('PRIVATE ANSWER'));
    assert.ok(!JSON.stringify(report).includes('PRIVATE ANSWER'));
    assert.deepEqual(report.sections.map(s=>s.kind),['work','dates']);
    assert.deepEqual(report.sections.flatMap(s=>s.stages.map(st=>st.id)),plan.map(st=>st.id));
    const tasks=report.sections.flatMap(s=>s.stages.flatMap(st=>st.items));
    assert.equal(tasks.length, plan.flatMap(st=>st.items).length);
    const bytes=await createResultPdf(report,template,metrics);
    const pdf=await PDFDocument.load(bytes);
    assert.equal(pdf.getTitle(),report.title);
    assert.ok(pdf.getPageCount()>1);
    assert.ok(pdf.getPages().some(p=>p.node.Annots()?.size()>0));

    for (const stage of plan) {
      if (!['transaction','2026'].includes(stage.id)) continue;
      const only=resultContent({lang,plan:[stage]});
      assert.equal(only.sections.length,1);
      assert.equal(only.sections[0].kind,stage.id==='transaction'?'work':'dates');
    }
    const scope=resultContent({lang,scopeOnly:true,scopeMessage:lang==='zh'?'这批包装仅在欧盟以外供货。':'This batch is supplied only outside the EU.'});
    assert.equal(scope.metrics.length,0);
    assert.equal((await PDFDocument.load(await createResultPdf(scope,template,metrics))).getPageCount(),1);
  });
}
