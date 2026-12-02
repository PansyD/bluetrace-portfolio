import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {test as nodeTest} from 'node:test';
import {questions, assess, valid, answerText} from '../dist/assets/screening.mjs';
const base={market:'yes',item:'yes',country:'DE',placement:'recent',type:'sales',site:'nonEU',activities:['supply'],route:'buyer',materials:['glass'],special:['none'],use:'once',formats:['none'],fill:'no',operationWhen:'same',reuseSize:'regular',transportException:'none',evidence:['none']};
const pallet={type:'transport',materials:['wood'],site:'local',activities:['resell'],route:'local',transport:'eu',transportFormat:'listed',placement:'future',date:'2030-01-01'};
const status={scope:'范围与角色',action:'优先核对',check:'还需确认',future:'后续准备'};
const F=(rows,k)=>rows.find(x=>x.title[0].includes(k));
const M=(rows,k)=>F(rows,k)?.group;
const complete=(raw)=>{const a={...raw};for(const f of questions)if(!f.when(a))delete a[f.id];for(const f of questions.filter(f=>f.when(a)))assert(valid(f,a),'INVALID '+f.id);return a};
const cases=[],answers=[],outputs=[];
function test(name,preset,key,va,vb,want,seen,check,verdict,ref,page,fix){
 const idx='T'+String(cases.length+1).padStart(2,'0');
 const raw=[va,vb].map(k=>complete({...base,...preset,[key]:k}));const [a,b]=raw.map(assess);
 nodeTest(idx+' '+name,()=>assert(check(a,b),'The screening output changed'));
 const q=questions.find(x=>x.id===key); const options=raw.map(v=>answerText(q,v,'zh'));
 cases.push([idx,name,options[0]+' → '+options[1],want,seen,verdict,ref,page,fix]);
 for(const [index,x] of raw.entries()){
 const side=index?'B':'A';
 for(const f of questions.filter(f=>f.when(x)))answers.push([idx,side,name,f.title[0],answerText(f,x,'zh')]);
 for(const r of index?b:a)outputs.push([idx,side,name,status[r.group],r.title[0],r.action[0],r.ref,r.link]);}}
test('欧盟市场范围',{},'market','yes','outside','仅在欧盟以外提供时应提前结束。','B 仅返回范围说明，A 继续判断包装和企业。',(a,b)=>a.length>1&&b.length===1&&!!F(b,'未识别到'),'通过','第2–3条',31,'');
test('食品接触与 PFAS',{},'special',['none'],['food'],'B 新增 PFAS 核查，A、B 都保留四种重金属核查。','仅 B 命中食品接触 PFAS，两组均有重金属核查。',(a,b)=>!F(a,'PFAS')&&F(b,'PFAS')&&F(a,'四种重金属')&&F(b,'四种重金属'),'通过','第5(4)–(5)条',38,'');
test('直接销售与买方转售',{activities:['brand'],micro:'no'},'route','buyer','direct','报告应从核实目的国买方角色，变为提示自身可能承担目的国 EPR。','A 提示核实买方，B 提示核对本企业的生产者登记。',(a,b)=>F(a,'买方')&&F(b,'EPR 生产者登记')&&!F(b,'买方'),'通过','第3(1)(15)、44–45条',31,'');
test('进口商的设立地',{activities:['import'],route:'unknown'},'site','local','nonEU','自报从第三国首次投放，但主体设在欧盟以外时，须查明实际欧盟进口商。','A 要核验制造商资料，B 提示查找欧盟设立的进口商实体。',(a,b)=>F(a,'进口前核验')&&F(b,'欧盟进口商实体'),'通过','第3(1)(17)、18条',53,'');
test('重金属核查的稳定性',{},'materials',['glass'],['paper'],'材料由玻璃换纸，均应出现一般重金属核查。','A、B 均保留相同的重金属核查。该项无需随材质改写。',(a,b)=>JSON.stringify(F(a,'四种重金属'))===JSON.stringify(F(b,'四种重金属'))&&!!F(a,'四种重金属'),'通过','第5(4)、(6)、(8)条',38,'');
test('已有材料资料',{},'evidence',['none'],['bom','supplier'],'补齐已勾选资料后，通用资料缺口应消失，法律要求保留。','B 移除了资料缺口，并保留上游供材和重金属核查。',(a,b)=>F(a,'补齐这件包装的资料')&&!F(b,'补齐这件包装的资料')&&F(b,'四种重金属')&&F(b,'向制造商提供'),'通过','第5、16条及附件VII；资料清单为工具逻辑',52,'');
test('材料最低用量适用日',{placement:'future',activities:['brand'],micro:'no'},'date','2029-12-31','2030-01-01','第10条要求应在适用日前归入后续准备，到日后归入优先核对。','同一事项由后续准备变为优先核对。',(a,b)=>M(a,'重量与体积')==='future'&&M(b,'重量与体积')==='action','通过','第10(1)条及附件IV',47,'');
test('微量塑料部件',{materials:['plastic'],special:['none']},'plastic',['other'],['tiny'],'低于5%的特定部件触发第7条例外，同时保留其他适用要求。','B 提示低于5%的部件例外，未套用 A 的该项目标，仍有重金属核查。',(a,b)=>F(a,'消费后再生')&&F(b,'低于5%')&&!F(b,'消费后再生')&&F(b,'四种重金属'),'通过','第7(5)(b)条',43,'问卷依赖用户已算出的比例。恰好5%及多个部件应另测。');
test('市场信息不确定',{},'market','yes','unknown','市场未明时保留补查项，并降低以欧盟市场范围为前提的肯定行动。','B 显示先确认市场及物品边界，原先的优先核对降为还需确认。',(a,b)=>a.some(r=>r.group==='action')&&!b.some(r=>r.group==='action')&&F(b,'确认市场'),'通过','第2–3条；提示状态为工具逻辑',31,'');
test('同一托盘的运输路线',pallet,'transport','eu','sites','非豁免托盘应区分普通欧盟运输的总体40%目标，与本企业或关联、伙伴企业场址间路线的要求。未核实的例外仍应列出。','两组分别提示总体40%目标和企业场址间全部再用要求，并保留例外核查。',(a,b)=>F(a,'40%再用目标')&&F(b,'企业场址间运输')&&!F(b,'40%再用目标'),'通过','第29(1)–(4)、(13)条',58,'拆成一般运输、关联场址、同国经营者三条规则，再判断包装形式和例外。');
test('自有品牌微企的包装供应者',{activities:['brand'],site:'local',route:'local'},'micro','same','eu','应分别说明第3条定义的同成员国条件和第15条义务的欧盟供应者条件，指出本次各适用哪一项。','A 明确同国供应者是制造商；B 区分委托方在定义中的身份，以及欧盟供应者承担的第15条义务。',(a,b)=>F(a,'同一成员国的包装供应者是制造商')&&F(b,'自有名义委托方与第15条义务承担者不同')&&!F(b,'同一成员国的包装供应者是制造商'),'通过','第3(1)(13)(b)、15(12)条',31,'分开输出制造商定义和第15条义务承担者。');
test('外带餐饮两项义务的日期',{placement:'future',site:'local',activities:['resell'],route:'local',type:'service',formats:['takeaway'],special:['food'],outlet:'regular'},'date','2027-02-11','2027-02-12','接受顾客自带容器、提供再用包装选项须分列。假设适用且无豁免，2027-02-12 只有前一项进入当期。','B 将第32条列入优先核对，第33条保留在后续准备；A 两项均列在后续准备。',(a,b)=>M(a,'接受顾客自带容器')==='future'&&M(b,'接受顾客自带容器')==='action'&&M(a,'再用系统内的外带')==='future'&&M(b,'再用系统内的外带')==='future','通过','第32–33条',63,'将两项义务分别计算状态，仅对有相应豁免的一项核实例外。');
test('目的国 EPR 覆盖范围',{route:'direct',activities:['brand'],micro:'no'},'country','DE','FR','共同规则可共用，目的国具体登记渠道应给核验来源，或明确说明暂未覆盖本地办理步骤。','两组均说明仅覆盖欧盟层初筛，目的国登记渠道、周期及费用待当地核实，并提供欧委会入口。',(a,b)=>JSON.stringify(a).replaceAll('德国','法国').replaceAll('Germany','France')===JSON.stringify(b)&&F(a,'EPR 生产者登记')&&F(b,'目的国办理细则需另行核实'),'边界已标明','第44–45条；成员国实施',69,'需要本地办理说明的国家须逐一校核。其余显示欧盟层初筛与目的国待核实。');
// These additional regressions cover exceptions and legacy answers without changing the A/B sample size.
nodeTest('运输豁免与路线待定',()=>{
 const forPack=x=>assess({...base,...pallet,...x});
 assert(F(forPack({transport:'b2b'}),'同国经营者间'));
 assert(F(forPack({transportFormat:'cardboard'}),'纸板箱适用'));
 assert(F(forPack({transport:'b2b',transportFormat:'wrap'}),'捆带适用路线例外'));
 assert(F(forPack({transport:'b2b',transportFormat:'wrap'}),'40%再用目标'));
 assert(F(forPack({transport:'unknown'}),'查明第29条'));
 assert(F(forPack({special:['danger']}),'危险货物运输例外'));
 assert(questions.find(q=>q.id==='transport').when({...base,type:'salesTransport'}));
});
nodeTest('外带业务的第二个日期、门店规模和纯供货',()=>{
 const seat=x=>assess({...base,placement:'future',formats:['takeaway'],date:'2028-02-12',...x});
 assert.equal(M(seat({outlet:'regular'}),'再用系统内的外带'),'action');
 assert.equal(M(seat({outlet:'sizeUnknown'}),'再用系统内的外带'),'check');
 assert(F(seat({outlet:'micro'}),'微型最终分销商'));
 assert(!F(seat({outlet:'micro'}),'再用系统内的外带'));
 assert(!F(seat({outlet:'supplier'}),'接受顾客自带容器'));
 const outletField=questions.find(q=>q.id==='outlet');
 assert(!outletField.when(base));
 assert(outletField.when({...base,formats:['takeaway']}));
 assert(!valid(outletField,{}));
});
nodeTest('微企的未知条件与独立进口责任',()=>{
 assert(F(assess({...base,activities:['brand'],micro:'same',site:'nonEU'}),'核实微型资格'));
 assert(!F(assess({...base,activities:['brand'],micro:'same',site:'nonEU'}),'同一成员国的包装供应者是制造商'));
 const res=assess({...base,activities:['alter','import'],micro:'eu',site:'local'});
 assert(F(res,'改贴自有品牌')&&F(res,'进口前核验'));
});
if(process.env.BLUETRACE_QA_EXPORT){
 await fs.writeFile(process.env.BLUETRACE_QA_EXPORT,JSON.stringify({cases,answers,outputs}));
}
