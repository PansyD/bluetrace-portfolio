import test from 'node:test';
import assert from 'node:assert/strict';
import {applicationChannel,betaPayload} from '../dist/assets/beta-application.mjs';
import {renderResult} from '../dist/assets/result-view.mjs';

test('a single manual beta entry follows the full report in each language',()=>{
  for(const lang of ['zh','en'])for(const scopeOnly of [false,true]){
    const html=renderResult({lang,scopeOnly});
    assert.equal(html.match(/data-beta-open/g)?.length,1);
    assert.ok(html.indexOf('data-beta-open')>html.indexOf('id="edit"'));
    assert.doesNotMatch(html,/data-evidence-panel|补充包装与资料记录|Add packaging and evidence records|<dialog[^>]+ open/);
    assert.match(html,/name="contact" type="text" required/);
    assert.equal(html.match(/type="checkbox" name="interest"/g)?.length,6);
    assert.equal(html.match(/ required(?: |\>)/g)?.length,1);
    const submitLabel = lang === 'en' ? 'Submit application' : '提交申请';
    assert.ok(html.includes('type="submit" class="btb-primary">' + submitLabel + '</button>'));
    assert.doesNotMatch(html,/原型演示|此处为交互原型|已标注的访问渠道|prototype|known referral channel/i);
  }
});

test('clipboard data contains only explicitly supplied application details and limited source metadata',()=>{
  const data = new FormData();
  data.set('contact','  demo@example.invalid  ');
  data.set('other','must disappear unless selected');
  data.set('image','sensitive');
  data.set('questionnaire','sensitive');
  data.set('follow_up_status','contacted');
  const meta={time:'2026-12-01T04:05:06.000Z',channel:null};
  const empty=betaPayload(data,meta);
  assert.deepEqual(empty,{contact:'demo@example.invalid',feature_interests:[],other_needs:'',submitted_at:meta.time,source:{entry:'checker_results',channel:null}});
  data.append('interest','evidence'); data.append('interest','other');data.append('interest','unrecognised');
  assert.deepEqual(betaPayload(data,meta).feature_interests,['evidence','other']);
  assert.equal(betaPayload(data,meta).other_needs,data.get('other'));
});

test('channel attribution accepts only known labels from the checker or its same-origin landing page',()=>{
  const origin='https://example.test';
  const landing=origin+'/?utm_source=xhs&email=private';
  assert.equal(applicationChannel(origin+'/checker/',landing),'Xiaohongshu');
  assert.equal(applicationChannel(origin+'/checker/?utm_source=wechat',landing),'WeChat');
  assert.equal(applicationChannel(origin+'/checker/?utm_source=someone%40example.org',''),null);
  assert.equal(applicationChannel(origin+'/checker/','https://outside.test/?utm_source=xhs'),null);
});
