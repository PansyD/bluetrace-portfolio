import test from 'node:test';
import assert from 'node:assert/strict';
import {fields,active,normalized,valid} from '../dist/assets/questionnaire.mjs';
import {pages,setAnswer} from '../dist/assets/checker-app.mjs';

const warehouse={Q1:'supplied',Q2:['ecom'],Q5:['logisticsSvc'],activityChecklist:true,B8services:['warehouse'],Q1dest:'FI'};
const drink={Q1:'planned',Q2:['sales'],Q5:['distribute'],activityChecklist:true,Q4:'DE',Q1dest:'DE',Q6:'later',Q3:'month',whenMonth:'2030-05',Q7:['glass'],Q8:['food'],Q9:'once',Q10:['beverage'],finalDrink:'yes',B21beverage:'ordinary',B21perishable:'no',B24:'same',B22:'large',opMicro:'micro'};

test('a warehouse can answer establishment after removal, including uncertain removal',()=>{
 for(const unpack of ['yes','unknown'])for(const site of ['FI','DE','outside','unknown']){
  const a={...warehouse,unpack};
  setAnswer(a,'Q4',site);
  assert.equal(a.unpack,unpack);
  assert.equal(a.Q4,site);
  const route=pages(a);
  assert.ok(route.findIndex(p=>p.id==='Q4')>route.findIndex(p=>p.id==='unpack'));
  assert.ok(route.find(p=>p.id==='Q4').items.every(f=>valid(f,a)));
  setAnswer(a,'unpack','no');
  assert.equal(a.Q4,undefined);
 }
});

test('the first question has its own uncertainty label in each language',()=>{
 for(const lang of [0,1]){
  const first=fields.Q1.options.find(x=>x.id==='unknown').label[lang];
  for(const field of Object.values(fields).filter(f=>f.id!=='Q1'))
   assert.ok(!field.options.some(o=>o.label[lang]===first),field.id);
 }
});

test('annual facts follow changes to placement and operating dates even when the precision stays the same',()=>{
 for(const [a,id,next] of [
  [{...drink},'whenMonth','2031-02'],
  [{...drink,Q3:'date',whenDate:'2030-02-01'},'whenDate','2031-02-01'],
  [{...drink,Q3:'period',whenRange:{start:'2030-01-01',end:'2030-05-30'}},'whenRange',{start:'2031-01-01',end:'2031-05-30'}],
  [{...drink,B24:'date',opDate:'2030-03-20'},'opDate','2031-03-20'],
  [{...drink,B24:'period',opRange:{start:'2030-01-01',end:'2030-12-01'}},'opRange',{start:'2031-01-01',end:'2031-12-01'}]
 ]){
  assert.equal(normalized(a).B22,'large');
  setAnswer(a,id,next);
  assert.equal(a.B22,undefined,id);assert.equal(a.opMicro,undefined,id);
  assert.ok(active(a).some(f=>f.id==='B22'));
 }
 const independent={...drink,B24:'date',opDate:'2031-01-01'};
 setAnswer(independent,'whenMonth','2032-01');
 assert.equal(independent.B22,'large');
 const same={...drink};setAnswer(same,'whenMonth','2030-10');
 assert.equal(same.B22,'large');assert.equal(same.opMicro,'micro');
});

test('food-contact exception follows the container question and expands on back-edit',()=>{
 const a={...drink,Q7:['plastic'],Q8:['none'],B9:[{share:'high'}],B11:['none'],B21container:'other'};
 const before=active(a);
 assert.ok(before.findIndex(f=>f.id==='B11')>before.findIndex(f=>f.id==='B21container'));
 assert.ok(!before.find(f=>f.id==='B11').options.some(o=>o.id==='foodRisk'));
 setAnswer(a,'B21container','bottle');
 assert.equal(a.B11,undefined);
 assert.ok(active(a).find(f=>f.id==='B11').options.some(o=>o.id==='foodRisk'));
 setAnswer(a,'B11',['none']);setAnswer(a,'B21size','standard');
 assert.deepEqual(a.B11,['none']);
});

test('a narrowly scoped restored draft supports page Back, browser Back and Forward, locale and results',async()=>{
 const entries=[{}],listeners=new Map(),storage=new Map();let cursor=0;
 const history={
  get state(){return entries[cursor];},
  replaceState(s){entries[cursor]=s;},
  pushState(s){entries.splice(cursor+1,Infinity,s);cursor++;},
  back(){if(cursor>0)listeners.get('popstate')({state:entries[--cursor]});},
  forward(){if(cursor+1<entries.length)listeners.get('popstate')({state:entries[++cursor]});}
 };
 globalThis.window={history,location:{pathname:'/checker/',search:''},scrollTo(){},
  addEventListener:(k,fn)=>listeners.set(k,fn),removeEventListener:k=>listeners.delete(k)};
 globalThis.sessionStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
 try{
  const elements=new Map(),element=k=>{
   if(!elements.has(k))elements.set(k,{focus(){},addEventListener(e,fn){this['on'+e]=fn;}});
   return elements.get(k);
  };
  const form={querySelector:s=>s==='#back'||s==='#next'?element(s):null};
  const main={innerHTML:'',focus(){},querySelector:s=>s==='form'?form:s==='.btb'?null:element(s)};
  const select=(type,id,v)=>form.onchange({target:{type,dataset:{f:id},checked:true,value:v,hasAttribute:()=>false}});
  const next=()=>form.onsubmit({preventDefault(){}});
  const {mountChecker}=await import('../dist/assets/checker-app.mjs?navigation-history');
  mountChecker(main,'zh');
  select('radio','Q1','planned');next();
  select('checkbox','Q2','unfinished');next();
  assert.match(main.innerHTML,/针对这款包装，以下资料/);
  history.back();assert.match(main.innerHTML,/这件物品承担什么功能/);
  history.forward();assert.match(main.innerHTML,/针对这款包装，以下资料/);
  mountChecker(main,'en');assert.equal(cursor,2);
  element('#back').onclick();assert.equal(cursor,1);
  next();next();
  assert.match(main.innerHTML,/<h1 tabindex="-1">Your PPWR/);
  const restoreModule=await import('../dist/assets/checker-app.mjs?navigation-reload');
  restoreModule.mountChecker(main,'en');
  assert.match(main.innerHTML,/<h1 tabindex="-1">Your PPWR/);
  history.back();history.back();
  select('checkbox','Q2','nonpack');next();
  assert.equal(history.state.checkerStep.page,'result');
  assert.match(main.innerHTML,/Your packaging screening result/);
 }finally{delete globalThis.window;delete globalThis.sessionStorage;}
});

test('all four page entries can render and switch languages when browser storage is blocked',async()=>{
 const nodes=new Map(),events=new Map(),get=k=>{
  if(!nodes.has(k))nodes.set(k,{innerHTML:'',focus(){},addEventListener(){},querySelector:get});
  return nodes.get(k);
 };
 const previousStorage=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new DOMException('Disabled','SecurityError');}});
 globalThis.document={documentElement:{},getElementById:get,querySelector:get,querySelectorAll:()=>[]};
 globalThis.window={addEventListener:(k,fn)=>events.set(k,fn)};
 try{
  for(const [path,heading] of [['/','你的包装'],['/checker/','包装会进入欧盟市场吗'],['/timeline/','法规时间线'],['/contact/','联系我们']]){
   globalThis.location={pathname:path};
   await import('../dist/assets/app.mjs?restricted='+encodeURIComponent(path));
   assert.ok(get('main').innerHTML.includes(heading),path);
   get('lang').onclick();
   assert.equal(document.documentElement.lang,'en');
   events.get('pageshow')({persisted:true});
   assert.equal(document.documentElement.lang,'en');
  }
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=> 'zh'}});
  events.get('pageshow')({persisted:true});
  assert.equal(document.documentElement.lang,'zh-CN');
 }finally{
  delete globalThis.localStorage;
  if(previousStorage)Object.defineProperty(globalThis,'localStorage',previousStorage);
  delete globalThis.location;delete globalThis.window;delete globalThis.document;
 }
});

test('older assessments only reopen the unseen food exception when their inferred use warrants it',async()=>{
 const key='bluetrace-checker-2026-12-01';
 globalThis.window={scrollTo(){}};
 try{
  for(const [container,expected] of [['bottle',undefined],['other',['none']]]){
   const a={...drink,Q7:['plastic'],Q8:['none'],B9:[{share:'high'}],B11:['none'],B21container:container};
   let stored=JSON.stringify({a,where:'B11',done:false,schema:30});
   globalThis.sessionStorage={getItem:k=>k===key?stored:null,setItem:(k,v)=>{if(k===key)stored=v;}};
   const stub={focus(){},addEventListener(){},querySelector:()=>stub};
   const main={innerHTML:'',focus(){},querySelector:()=>stub};
   const mod=await import('../dist/assets/checker-app.mjs?old-food-'+container);
   mod.mountChecker(main,'zh');
   const saved=JSON.parse(stored);
   assert.equal(saved.schema,31);
   assert.deepEqual(saved.a.B11,expected);
   assert.equal(saved.a.Q1dest,'DE');
  }
 }finally{delete globalThis.sessionStorage;delete globalThis.window;}
});
