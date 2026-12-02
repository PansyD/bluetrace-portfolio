import {countries,countryName} from './screening.mjs';
import {buildAgenda} from './business-agenda.mjs';
import {placementConflict,partWeightConflict,active,groups,fields,valid,toggle,prune,valueText,scopeEnd,materialOnly,normalized,migrateReviewedAnswers,migrateV28Answers,migrateV35Answers} from './questionnaire.mjs';
import {evaluate,ranges} from './assessment.mjs';
import {microHelp} from './branch-copy.mjs';
import {bindBeta} from './beta-application.mjs';
import {renderResult,resultContent} from './result-view.mjs';
import {roleSummary} from './role-summary.mjs';
import {icon} from './icons.mjs';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const storageKey='bluetrace-checker-2026-12-01';
const blank=()=>({schema:31,a:{},where:'Q1',done:false});
function restore(fallback){
 const fresh=blank();
 try{
 const saved=JSON.parse(sessionStorage.getItem(storageKey));
 if(saved?.a&&typeof saved.a==='object'&&!Array.isArray(saved.a)){
  const draft={...fresh,...saved};
  if((saved.schema || 0)<28){
   draft.a=migrateReviewedAnswers(saved.a);
  }
  if((saved.schema || 0)<29){draft.a=migrateV28Answers(draft.a);draft.schema=29;}
  if((saved.schema || 0)<30){draft.a=migrateV35Answers(draft.a);draft.schema=30;}
  if((saved.schema||0)<31){
   // Older versions asked about plastic exceptions before the container established food contact.
   const a=draft.a;
   if(a.B11&&!a.B11.includes('foodRisk')&&normalized(a).foodFromFormat&&!a.Q8?.some(k=>['food','unknown'].includes(k))&&!(a.Q8?.includes('infant')&&a.infantContact!=='no')){
    delete a.B11;delete a.B11scope;
   }
   prune(a);
   const blocks=pages(a),first=blocks.findIndex(b=>b.items.some(f=>!answered(f,a)));
   const current=blocks.findIndex(b=>b.id===draft.where||b.items.some(f=>f.id===draft.where));
   if(first>=0&&(draft.done||current<0||first<current)){draft.done=false;draft.where=blocks[first].id;}
   draft.schema=31;
  }
  return draft;
 }
 const old=JSON.parse(sessionStorage.getItem('bluetrace-ppwr-2026-v2'))?.a;
 if(old){const a=fresh.a;a.Q1=old.market;a.Q1dest=old.country;
 if(old.item==='no')a.Q2=['nonpack'];else if(old.type&&old.type!=='unknown')a.Q2=old.type==='salesTransport'?['sales','transport']:[old.type];
 if(old.date&&old.placement==='future'){a.whenDate=old.date;}
 if(old.site==='local')a.Q4=old.country;if(old.site==='nonEU')a.Q4='outside';
 if(old.materials&&!old.materials.some(k=>['other','metal'].includes(k)))a.Q7=old.materials;
 a.Q9=old.use;prune(a);fresh.where=active(a).find(f=>!valid(f,a))?.id||'Q1';}
 }catch{return fallback||fresh;}
 return fresh;
}
let state;
export function checkerEntryStatus(){
 const draft=state||restore();
 return draft.done?'result':draft.a.Q1?'resume':'start';
}
function save(){try{sessionStorage.setItem(storageKey,JSON.stringify(state));}catch{}}
const parents={whenDate:'Q3',whenMonth:'Q3',whenRange:'Q3',opDate:'B24',opRange:'B24',B7prior:'B7use',B8owner:'B8services',infantContact:'Q8',B12:'Q10',B25claims:'claimObject',B21code:'B21beverage',drinkSubtype:'B21beverage',B21size:'B21container',clientMicro:'clientScope',clientPlace:'clientScope'};
const answered=(f,a)=>f.optional||valid(f,a);
const pageId=f=>parents[f.id]||f.id;
export function pages(a){const blocks=[];for(const f of active(a)){const id=pageId(f);if(blocks.at(-1)?.id===id)blocks.at(-1).items.push(f);else blocks.push({id,group:f.group,items:[f]});}return blocks;}
// A stage has a fixed share of the bar. Revealing follow-up pages must not
// change the progress of the page the user is already on.
const stagePageBudgets=[3,20,6,25];
export function questionProgress(blocks,index){
 const group=blocks[index].group;
 const previous=blocks.slice(0,index).filter(b=>b.group===group).length;
 const band=100/groups.length;
 return Math.min((group+1)*band-1,Math.floor(band*(group+previous/stagePageBudgets[group])));
}
export const needsPlacementDay=a=>valid(fields.whenMonth,a)&&evaluate(a).some(row=>row.topic==='placementBoundary');
const dependencies={B21beverage:['B21perishable','B21code','drinkSubtype'],B8services:['B8owner'],B11:['B11scope'],Q1dest:['Q6','unpack','B6shape','B6user','B7use','B7prior','B19','B23'],Q4:['Q6','B5','B6shape','B6user','B7use','B7prior','B19','B23'],Q6:['B6shape','B6user','B7use','B7prior'],Q2:['B1','B9','B13build','B17','B18','B19','B20'],B2:['B4','B5'],B4:['microBasis','opMicro','B23']};
Object.assign(dependencies,{clientScope:['clientMicro','clientPlace'],clientMicro:['clientPlace'],compositeShare:['B13value','B13pct','compositeWeightConflict']});
dependencies.Q4.push('clientPlace');
dependencies.B2.push('clientScope','clientMicro','clientPlace');
const dateAnswers=new Set(['Q3','whenMonth','whenDate','whenRange','B24','opDate','opRange']);
const exceptionInputs=new Set(['Q7','Q8','Q9','infantContact','Q10','B12','B14','B21container']);
const years=span=>span?.map(date=>date.slice(0,4)).join('/')||'';
function exceptionChoices(a){
 return active(a).find(f=>f.id==='B11')?.options.map(o=>o.id)||[];
}
export function setAnswer(a,id,value){
 if(JSON.stringify(a[id])===JSON.stringify(value))return;
 const previous=dateAnswers.has(id)?ranges(a):null;
 const options=a.B11&&exceptionInputs.has(id)?exceptionChoices(a):null;
 for(const k of dependencies[id]||[])delete a[k];
 if(id==='Q5')a.activityChecklist=true;
 a[id]=value;
 if(previous){
  const next=ranges(a);
  if(years(previous.p)!==years(next.p)){
   for(const k of ['B4','B5','clientMicro','clientPlace'])delete a[k];
  }
  if(years(previous.op)!==years(next.op)){
   for(const k of ['B22','opMicro','microBasis','B23'])delete a[k];
  }
 }
 if(options&&exceptionChoices(a).some(k=>!options.includes(k))){
  delete a.B11;delete a.B11scope;
 }
 prune(a);
}
let removeHistoryListener;
export function mountChecker(main,lang,restoreEntry=false){
 if(restoreEntry)state=restore(state);
 state??=restore();const a=state.a,n=lang==='en'?1:0,T=(z,e)=>n?e:z,w=v=>v[n];
 const history=window.history;
 const screen=()=>state.done?'result':state.where;
 function remember(mode,previous=null){
  if(!history)return;
  try{
   const entry={...history.state,checkerStep:{page:screen(),previous}};
   if(mode==='push'&&window.location.hash)history.pushState(entry,'',window.location.pathname+window.location.search);
   else history[mode+'State'](entry,'');
  }catch{ /* The form still navigates when embedding policies restrict browser history. */ }
 }
 const top=()=>{window.scrollTo({top:0,behavior:'instant'});(main.querySelector('h1')||main).focus({preventScroll:true});};
 const progress=p=>{
  const label=p===100?T('识别完成','Assessment complete'):T('预计答题进度','Estimated progress');
  return '<div class="checker-progress"><div class="progress-label"><span>'+label+'</span><span class="checker-progress-value" aria-hidden="true">'+p+'%</span></div><progress class="progressrail" aria-label="'+label+'" max="100" value="'+p+'">'+p+'%</progress></div>';
 };
 const textOf=(f)=>valueText(f,a,lang);
 const periodTag=(id)=>{
 const {p,op}=ranges(a);const span=['opMicro','B23','B22'].includes(id)?op:p;
 if(!span)return '';
 return span[0].slice(0,4)===span[1].slice(0,4)?span[0].slice(0,4):span[0].slice(0,4)+'–'+span[1].slice(0,4);
 };
 const help=()=>'<details class="micro-help"><summary>'+w(microHelp.title)+'</summary>'+microHelp.sections.map(s=>'<p><b>'+esc(w(s.title))+'</b><br>'+esc(w(s.body))+'</p>').join('')+'<a href="'+esc(microHelp.url)+'" target="_blank" rel="noopener">'+esc(microHelp.ref)+'</a></details>';
 const options=(opts,v,placeholder=true)=>(placeholder?'<option value="">'+T('请选择','Select an option')+'</option>':'')+opts.map(o=>'<option value="'+esc(o.id)+'" '+(o.id===v?'selected':'')+'>'+esc(w(o.label))+'</option>').join('');
 function dateInput(f){
  const id=f.id,value=a[id];
  if(f.type==='range')return '<div class="datepair">'+['start','end'].map((key,i)=>'<label>'+[T('开始日期','Start date'),T('结束日期','End date')][i]+'<input data-f="'+id+'" data-bound="'+key+'" type="date" min="1900-01-01" max="2100-12-31" value="'+esc(value?.[key])+'"></label>').join('')+'</div>';
  const suffix=f.type==='date'?'-01':'',endSuffix=f.type==='date'?'-31':'';
  return '<input data-f="'+id+'" aria-label="'+esc(w(f.title))+'" type="'+f.type+'" min="1900-01'+suffix+'" max="2100-12'+endSuffix+'" value="'+esc(value)+'">';
 }
 function placementField([mode,entry]){
  const selected=a.Q3||'month';
  const action=(value,label)=>'<button type="button" class="placement-link" data-placement-mode="'+value+'">'+label+'</button>';
  const labels={month:T('首次投放月份','Month of first placement'),date:T('首次投放日期','Day of first placement'),period:T('分批投放的时间段','First-placement range'),unknown:T('暂不确定','Not sure yet')};
  const dayPrompt=selected==='month'?'<div class="placement-boundary" data-placement-boundary '+(needsPlacementDay(a)?'':'hidden')+'>'+T('这个月跨过适用日期。','This month spans a relevant start date.')+' '+action('date',T('补充具体日','Add the exact day'))+'</div>':'';
  const conflictMessage=mode=>mode==='supplied'?T('已供货批次的首次投放时间不能晚于今天。请核对日期或返回修改业务状态。','An already supplied batch cannot have a future first-placement date. Check the date or revise the supply status.'):T('这批包装尚未首次供货，请填写当前预计的投放时间。若已供货，请返回修改业务状态。','Enter the current expected date for this unsupplied batch, or revise the supply status if it has already been supplied.');
  const conflict=entry&&['supplied','planned'].includes(entry.marketStage)?'<p class="qhelp" role="status" data-placement-conflict '+(placementConflict(entry,a[entry.id])?'':'hidden')+'>'+conflictMessage(entry.marketStage)+'</p>':'';
  const links=[];
  if(selected!=='month')links.push(action('month',T('按月份填写','Enter a month')));
  if(selected!=='period')links.push(action('period',T('分批投放，填写时间段','Different batches span a period')));
  if(selected!=='unknown')links.push(action('unknown',T('暂不确定','Not sure yet')));
  return '<fieldset class="question" aria-describedby="hint-Q3"><legend><h1 tabindex="-1">'+esc(w(mode.title))+'</h1></legend><p class="qhelp" id="hint-Q3">'+esc(w(mode.hint))+'</p><div class="placement-entry"><strong>'+labels[selected]+'</strong>'+(entry?dateInput(entry):'')+'</div>'+conflict+dayPrompt+'<div class="placement-modes">'+links.join('')+'</div></fieldset>';
 }
 function formField(f,secondary){
 const id=f.id,title=w(f.title),v=a[id];let body;
 if(f.type==='progress'){
 const skip='<option value="">'+T('未填写','Not entered')+'</option>';
 body='<div class="document-progress">'+f.records.map(r=>'<label><span>'+esc(w(r.label))+'</span><select data-f="'+id+'" data-record="'+r.id+'">'+skip+options(f.options,v?.[r.id],false)+'</select></label>').join('')+'</div>';
 }else if(['country','establishment'].includes(f.type)){
 const loc=countries.map(c=>({id:c,label:[countryName(c,'zh'),countryName(c,'en')]})).sort((x,y)=>w(x.label).localeCompare(w(y.label),lang));
 if(f.type==='establishment')loc.unshift({id:'outside',label:['欧盟以外','Outside the EU']});loc.push({id:'unknown',label:['暂不确定','Not sure yet']});
 body='<select data-f="'+id+'" aria-label="'+esc(title)+'">'+options(loc,v)+'</select>';
 }else if(secondary&&f.type==='single'&&id!=='precision'){
 body='<select data-f="'+id+'" aria-label="'+esc(title)+'">'+options(f.options,v)+'</select>';
 }else if(['range','date','month'].includes(f.type)){body=dateInput(f);
 }else if(f.type==='percentOrUnknown'){
 body='<div class="percent-field"><label>'+T('塑料占总重量的百分比（%）','Plastic share of total weight (%)')+'<input data-f="'+id+'" type="number" step="any" min="0" max="100" value="'+esc(v==='unknown'?'':v)+'" '+(v==='unknown'?'disabled':'')+'></label><label class="percent-unknown"><input data-f="'+id+'" data-unknown-value value="unknown" type="checkbox" '+(v==='unknown'?'checked':'')+'> '+T('暂不确定','Not sure yet')+'</label></div>';
 }else if(f.type==='percent'){body='<input data-f="'+id+'" aria-label="'+esc(title)+'" type="number" step="any" min="0" max="100" value="'+esc(v)+'">';
 }else if(f.type==='parts'){
 const parts=v?.length?v:[{}];body=parts.map((p,i)=>'<div class="part-pair"><label>'+T('部件 ','Part ')+(i+1)+' · '+T('名称（选填）','Name (optional)')+'<input type="text" maxlength="100" data-part="'+i+'" data-key="name" value="'+esc(p.name)+'"></label><label>'+T('占整件空包装的重量比例','Share of empty unit weight')+'<select data-part="'+i+'" data-key="share">'+options(f.options,p.share)+'</select></label>'+(parts.length>1?'<button type="button" data-remove="'+i+'">'+T('移除部件','Remove part')+'</button>':'')+'</div>').join('')+'<button type="button" class="add-part" id="add-part">+ '+T('添加另一个塑料部件','Add another plastic part')+'</button>';
 }else{
  const choices=list=>'<div class="choices">'+list.map(o=>{const on=(Array.isArray(v)?v:[v]).includes(o.id);return '<label class="choice '+(on?'chosen':'')+'"><input data-f="'+id+'" type="'+(f.type==='multi'?'checkbox':'radio')+'" name="'+id+'" value="'+o.id+'" '+(on?'checked':'')+'><span class="indicator">'+(f.type==='multi'?icon('tick'):'')+'</span><span>'+esc(w(o.label))+'</span></label>';}).join('')+'</div>';
  if(id==='Q5'){
   const sections=[
    [T('生产与供应','Production and supply'),['production','supply']],
    [T('进口与销售','Import and sales'),['import','distribute','resell','alter']],
    [T('装填、拆包与运输','Filling, unpacking and transport'),['fillOwn','fillThird','strip','carry','operate']],
    [T('受托服务','Services for other businesses'),['logisticsSvc','repSvc','service']]
   ];
   body='<div class="activity-sections">'+sections.map(([label,keys])=>{
    const opts=keys.map(key=>f.options.find(o=>o.id===key)).filter(Boolean);
    return opts.length?'<fieldset class="activity-options"><legend>'+label+'</legend>'+choices(opts)+'</fieldset>':'';
   }).join('')+'</div>'+choices(f.options.filter(o=>['unknown','pending'].includes(o.id)));
  }else body=choices(f.options);
 }
 if(f.foodFromFormat)body+='<p class="qhelp">'+T('后面填写的饮料容器或具体用途表明这件包装会接触食品，结果会纳入食品接触核查。','The beverage container or use selected later indicates food contact. The result includes a food-contact check.')+'</p>';
 if(f.type==='parts'&&partWeightConflict(v,f.materials))body+='<p role="alert" class="qhelp">'+T('这些比例与整件包装的材料构成不符。请核对是否漏列部件，或修改所选比例。','These shares do not match the whole pack. Check for missing parts or revise the shares.')+'</p>';
 const assessedYear=['B4','B22','B23','opMicro'].includes(id)?periodTag(id):'';
 const field='<fieldset class="question '+(secondary?'question-sub':'')+'" aria-describedby="hint-'+id+'"><legend>'+(secondary?esc(title):'<h1 tabindex="-1">'+esc(title)+'</h1>')+'</legend><p id="hint-'+id+'" class="qhelp">'+esc(w(f.hint))+(assessedYear?' '+T('本次年度','Assessment year')+' · '+assessedYear:'')+'</p>'+body+(['B4','B5','B23','opMicro','clientMicro'].includes(id)?help():'')+'</fieldset>';
 return id==='B25claims'?'<details class="micro-help" '+(a[id]?.length?'open':'')+'><summary>'+T('补充声明类型（选填）','Add claim types (optional)')+'</summary>'+field+'</details>':field;
 }
 function draw(){
 const blocks=pages(a),missing=blocks.find(b=>b.items.some(f=>!answered(f,a)));
 if(state.done&&!missing){report();return;}
 if(state.done){state.done=false;state.where=missing.id;save();}
 const block=blocks.find(b=>b.id===state.where||b.items.some(f=>f.id===state.where))||missing||blocks[0];
 state.where=block.id;const idx=blocks.indexOf(block),visibleGroups=[...new Set(blocks.map(b=>b.group))];
 const pct=questionProgress(blocks,idx),complete=block.items.every(f=>answered(f,a));
 main.innerHTML='<section class="checker-layout wrap">'+progress(pct)+'<form id="questions" class="checker-card"><p class="checker-category">'+w(groups[block.group])+'</p>'+(block.id==='Q3'?placementField(block.items):block.items.map((f,i)=>formField(f,i>0)).join(''))+'<div class="stepactions">'+(idx?'<button type="button" class="ghost" id="back">'+T('上一步','Back')+'</button>':'<a href="/" class="ghost">'+T('返回首页','Home')+'</a>')+'<button id="next" class="button primary" '+(complete?'':'disabled')+'>'+ (idx===blocks.length-1&&complete&&!missing?T('查看识别结果','View results'):T('下一步','Continue'))+'</button></div></form><aside class="checker-side"><h2>'+T('PPWR 识别器','PPWR Checker')+'</h2><ol class="checker-steps">'+visibleGroups.map(g=>'<li '+(g===block.group?'aria-current="step"':'')+'><span class="stepnumber">'+(g+1)+'</span><span>'+w(groups[g])+'</span></li>').join('')+'</ol><div class="checker-help"><p>'+T('信息不全，也可以开始。','You can start with incomplete information.')+'</p><p>'+T('选择“暂不确定”，结果会列出需要核对的事项。','Choose “Not sure yet” to see which facts to verify.')+'</p><a class="textlink" href="/timeline/">'+T('查看法规时间线','View regulatory timeline')+'</a></div></aside></section>';
 const form=main.querySelector('form'),next=form.querySelector('#next');
 const refreshButton=()=>{
  const seq=pages(a),now=seq.find(b=>b.id===block.id);
  next.disabled=!now||now.items.some(f=>!answered(f,a));
  next.textContent=now===seq.at(-1)&&!seq.some(b=>b.items.some(f=>!answered(f,a)))?T('查看识别结果','View results'):T('下一步','Continue');
  const prompt=form.querySelector('[data-placement-boundary]');if(prompt)prompt.hidden=!needsPlacementDay(a);
  const warning=form.querySelector('[data-placement-conflict]'),entry=now?.items[1];if(warning&&entry)warning.hidden=!placementConflict(entry,a[entry.id]);
 };
 const update=(el,redraw)=>{
 const {f:id,bound,part,key}=el.dataset;
 if(part!=null){const p=Array.isArray(a.B9)?a.B9.map(x=>({...x})):[{}];p[Number(part)]={...p[Number(part)],[key]:el.value};setAnswer(a,'B9',p);}
 else if(id){const f=active(a).find(f=>f.id===id)||fields[id];let v=el.hasAttribute('data-unknown-value')?(el.checked?'unknown':''):el.value;if(f.type==='progress')v={...(a[id]||{}),[el.dataset.record]:v};if(f.type==='multi')v=toggle(f,a[id]||[],el.value,el.checked);if(bound)v={...(a[id]||{}),[bound]:v};setAnswer(a,id,v);}else return;
 save();if(redraw){draw();const selector=part!=null?'[data-part="'+part+'"][data-key="'+key+'"]':el.type==='checkbox'||el.type==='radio'?'[data-f="'+id+'"][value="'+el.value+'"]':'[data-f="'+id+'"]';main.querySelector(selector)?.focus({preventScroll:true});}else refreshButton();
 };
 form.oninput=e=>{if(['text','number','date','month'].includes(e.target.type))update(e.target,false);};
 form.onchange=e=>{
  if(['checkbox','radio','select-one'].includes(e.target.type))update(e.target,!e.target.dataset.record);
  else if(['text','number','date','month'].includes(e.target.type))update(e.target,false);
 };
 form.onclick=e=>{
  const modeButton=e.target.closest('[data-placement-mode]');
  if(modeButton){
   const mode=modeButton.dataset.placementMode;
   if(a.whenMonth)state.placementMonth=a.whenMonth;
   const restoredMonth=a.whenDate?.slice(0,7)||a.whenMonth||state.placementMonth;
   setAnswer(a,'Q3',mode);
   if(mode==='month'&&restoredMonth)setAnswer(a,'whenMonth',restoredMonth);
   save();draw();
   (main.querySelector('.placement-entry input')||main.querySelector('[data-placement-mode]'))?.focus({preventScroll:true});return;
  }
  const button=e.target.closest('[data-remove],#add-part');if(!button)return;const p=Array.isArray(a.B9)?[...a.B9]:[{}];if(button.id==='add-part')p.push({});else p.splice(Number(button.dataset.remove),1);setAnswer(a,'B9',p);save();draw();main.querySelector('[data-part="'+(p.length-1)+'"]')?.focus({preventScroll:true});};
 form.onsubmit=e=>{
  e.preventDefault();
  const seq=pages(a),index=seq.findIndex(b=>b.id===block.id);
  const incomplete=b=>b.items.some(f=>!answered(f,a));
  if(index<0||incomplete(seq[index]))return;
  const following=seq.slice(0,index).find(incomplete)||seq[index+1];
  navigate(following?.id||'result');
 };
 form.querySelector('#back')?.addEventListener('click',()=>{
  const previous=blocks[idx-1].id;
  if(history?.state?.checkerStep?.previous===previous)history.back();
  else navigate(previous,'replace');
 });
 }
 function navigate(page,mode='push'){
  const previous=screen();
  state.done=page==='result';
  if(!state.done)state.where=page;
  save();draw();
  if(mode)remember(mode,mode==='push'?previous:null);
  top();
 }
 function report(){
 const seq=active(a),answers=normalized(a),rows=evaluate(a),plan=buildAgenda(rows,answers);
 const record=seq.filter(f=>valid(f,a)).map(f=>({label:w(f.title),value:textOf(f)+(f.foodFromFormat?T('（根据后续容器或用途选项，已纳入食品接触核查。）',' (Food-contact checks included based on the later container or use answer.)'):'')}));
 const isEnd=scopeEnd(a),{p}=ranges(answers);
 const context=[['Q1dest',T('目的国','Destination')],['Q2',T('识别对象','Item assessed')],['Q5',T('本次业务','Activities')]].flatMap(([id,label])=>{
  const f=seq.find(f=>f.id===id);return f?[{label,value:textOf(f)}]:[];
 });
 if(materialOnly(a))context.push({label:T('本次业务','Activities'),value:T('供应包装材料或部件','Supply packaging materials or components')});
 context.push({label:T('你的角色','Your role'),value:roleSummary(answers,rows,lang)});
 if(p)context.push({label:answers.marketStage==='planned'?T('预计首次投放','Expected first placement'):answers.marketStage==='supplied'?T('实际首次投放','Actual first placement'):T('首次投放（实际或预计）','First placement (actual or expected)'),value:answers.precision==='month'?answers.whenMonth:p[0]===p[1]?p[0]:p.join(' – ')});
 if(answers.marketStage==='planned')context.unshift({label:T('业务状态','Supply status'),value:T('计划供货，以下按预计情况判断','Planned supply; results use the expected facts')});
 const serviceScope=rows.find(r=>r.group==='scope'&&r.ref.includes('2019/1020'));
 if(serviceScope)context.push({label:T('受托服务','Contracted services'),value:w(serviceScope.title)});
 const scopeOnly=isEnd||!!serviceScope&&!plan.length;
 const content=resultContent({lang,plan,context,scopeOnly,scopeMessage:scopeOnly&&!isEnd?w(serviceScope.action):isEnd?(a.Q1==='outside'?T('这批包装仅在欧盟以外供货。','This batch is supplied only outside the EU.'):T('按本次填写，这件物品本身没有包装功能。','On your answers, this item itself has no packaging function.')):''});
 main.innerHTML=renderResult({lang,content,record,progressHTML:progress(100)});
 const pdf=main.querySelector('[data-result-pdf]'), pdfStatus=main.querySelector('.br-pdf-status');
 pdf.addEventListener('click',async()=>{
  pdf.disabled=true;
  pdfStatus.textContent=T('正在生成 PDF…','Preparing PDF…');
  try {
   const {downloadResultPdf}=await import('./result-pdf.mjs');
   await downloadResultPdf(content,lang);
   pdfStatus.textContent='';
  } catch {
   pdfStatus.textContent=T('PDF 生成失败，请重试。','Could not create the PDF. Please try again.');
  } finally { pdf.disabled=false; }
 });
 bindBeta(main,lang);
 main.querySelector('#edit').onclick=()=>navigate('Q1');
 }
 function onHistory(event){
  const page=event.state?.checkerStep?.page;
  if(!page||page===screen())return;
  const seq=pages(a),index=seq.findIndex(b=>b.id===page);
  const missing=seq.findIndex(b=>b.items.some(f=>!answered(f,a)));
  let target=page;
  if(missing>=0&&(page==='result'||index<0||missing<index))target=seq[missing].id;
  else if(index<0&&page!=='result')target=seq[0].id;
  navigate(target,target===page?null:'replace');
 }
 removeHistoryListener?.();
 if(history){
  window.addEventListener('popstate',onHistory);
  removeHistoryListener=()=>window.removeEventListener('popstate',onHistory);
 }
 if(restoreEntry&&history?.state?.checkerStep?.page&&history.state.checkerStep.page!==screen())onHistory({state:history.state});
 else draw();
 if(history?.state?.checkerStep?.page!==screen())remember('replace');
 save();
}
