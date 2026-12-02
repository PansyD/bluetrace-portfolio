import test from 'node:test';
import assert from 'node:assert/strict';
import {roleSummary} from '../dist/assets/role-summary.mjs';
import {normalized} from '../dist/assets/questionnaire.mjs';
import {evaluate} from '../dist/assets/assessment.mjs';

const base={Q1:'planned',Q2:['sales'],Q5:['production'],B2:'self',Q4:'DE',Q1dest:'DE',Q6:'later',Q3:'month',whenMonth:'2030-01',Q7:['paper'],Q8:['none'],Q9:'once',Q10:['none']};
const role=(x,lang='zh')=>roleSummary(normalized(x),evaluate(x),lang);

test('scope overview separates commercial activity, statutory identity and Article 15 responsibility',()=>{
 assert.match(role(base),/^制造商$/);
 const oem={...base,B2:'customer',clientScope:'pack',clientMicro:'micro'};
 assert.match(role({...oem,clientPlace:'same'}),/制造商/);
 assert.match(role({...oem,clientPlace:'different'}),/包装供应商（承担第 15 条制造商义务）/);
 assert.match(role({...oem,clientMicro:'unknown'}),/制造商身份待确认/);
 assert.match(role({...base,B2:'own',B4:'micro',B5:'same'}),/委托方（包装供应商是制造商）/);
 assert.match(role({...base,B2:'own',B4:'micro',B5:'eu'}),/制造商（第 15 条义务由欧盟包装供应商承担）/);
 const trading={...base,Q5:['import','distribute']};
 assert.match(role(trading),/欧盟进口商/);assert.doesNotMatch(role(trading),/分销商/);
 assert.match(role({...trading,Q5:['distribute']},'en'),/Distributor/);
 assert.match(role({...trading,Q5:['import'],Q4:'outside'}),/进口主体待确认/);
 assert.match(role({...trading,Q6:'first',B6shape:'filled'}),/可能为目的国包装生产者/);
});

test('service, material and out-of-scope summaries reflect the actual branch',()=>{
 assert.match(role({...base,Q2:['unfinished']}),/材料或部件供货方/);
 const provider={...base,Q5:['logisticsSvc'],B8services:['carrier']};
 assert.match(role(provider),/承运/);assert.doesNotMatch(role(provider),/履约服务商/);
 assert.match(role({...provider,B8services:['warehouse','pack'],B8owner:'other'}),/履约服务商/);
 assert.match(role({...base,Q5:['repSvc'],B26:'both'}),/制造商授权代表 · 目的国 EPR 授权代表/);
 assert.match(role({...base,Q1:'unknown',Q5:['distribute']}),/若本次属于欧盟市场包装/);
 assert.match(role({...base,Q1:'outside'}),/未识别/);assert.doesNotMatch(role({...base,Q2:['nonpack']}),/制造商/);
});
