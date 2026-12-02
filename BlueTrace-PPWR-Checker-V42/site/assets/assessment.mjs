import {assess,countries} from './screening.mjs';
import {euImporter,confirmedMaker,changeCapacity,foamFormats,scopeEnd,materialOnly,normalized,valid,fields,customerRole,supplierHasManufacturerDuties,excludedDrinkCategory} from './questionnaire.mjs';
import {unpackResult} from './unpack-results.mjs';
import {supplementary} from './branch-results.mjs';
const uniq=x=>[...new Set(x.filter(Boolean))];
const has=(v,...ids)=>ids.some(x=>Array.isArray(v)?v.includes(x):v===x);
const emptyPackagingRoute = uses => has(uses,'transport','ecom','service','primary');
const beverageExcluded = a => a.B21perishable === 'yes' || a.B21beverage==='perishable'||excludedDrinkCategory(a.B21beverage);
const base='https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng';
const row=(group,title,action,ref,article)=>({group,title,action,ref,article,link:base+'#art_'+article});
export function ranges(a){
 let p=null;
 const precision=a.precision||a.Q3;
 if(precision==='date'&&valid(fields.whenDate,a))p=[a.whenDate,a.whenDate];
 if(precision==='month'&&valid(fields.whenMonth,a)){const [y,m]=a.whenMonth.split('-').map(Number);p=[a.whenMonth+'-01',new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)];}
 if(precision==='period'&&valid(fields.whenRange,a))p=[a.whenRange.start,a.whenRange.end];
 const op=a.B24==='same'?p:a.B24==='date'&&valid(fields.opDate,a)?[a.opDate,a.opDate]:has(a.B24,'period','multiple')&&valid(fields.opRange,a)?[a.opRange.start,a.opRange.end]:null;
 return {p,op};
}
export function project(a,date=null,op=null){
 const types=['sales','ecom','group','service','primary','transport'].filter(x=>a.Q2?.includes(x));
 const oem=customerRole(a),ownsFile=supplierHasManufacturerDuties(a);
 const acts=uniq([...(a.Q5||[]).filter(x=>['import','resell','supply','unknown'].includes(x)&&!(x==='supply'&&oem)),
 has(a.B2,'own','bothOwn')&&'brand',has(a.B2,'self')&&'make',
 has(a.B2,'customer','bothCustomer')&&!oem&&'supply',ownsFile&&'make',has(a.B2,'unbranded','unknown')&&'unknown',
 has(a.B3,'brand','modify')&&changeCapacity(a)&&'alter',has(a.B3,'impactUnknown','unknown')&&'unknown']);
 let route={first:'local',buyer:'buyer',later:'later',direct:'direct'}[a.Q6]||'unknown';
 if(a.B6shape==='material'||(a.B6shape==='empty'&&!emptyPackagingRoute(types)))route='unknown';
 const site=a.Q4==='outside'?'nonEU':!countries.includes(a.Q4)?'unknown':a.Q4===a.Q1dest?'local':countries.includes(a.Q1dest)?'otherEU':'unknown';
 const mat=(a.Q7||[]).map(k=>({steel:'metal',aluminium:'metal',cork:'other',textile:'other',ceramic:'other'})[k]||k);
 const special=uniq((a.Q8||[]).map(k=>({drug:'medical',device:'medical',hygiene:null,otherContact:'unknown',cosmetic:null,feed:null})[k]??(['cosmetic','feed','hygiene'].includes(k)?null:k)));
 const plastic=[];
 if(a.B9?.some(p=>p.share==='low'))plastic.push('tiny');
 if(a.B9?.some(p=>['unmeasured','unclassified'].includes(p.share)))plastic.push('unclassified');
 if(a.B9?.some(p=>p.share==='high')){
 if(has(a.B11,'compost'))plastic.push('compost');
 if(has(a.B11scope,'some','unknown')||!has(a.B11,'immediate','outer','medSupply','device','infant','compost','foodRisk','danger')){
 const sensitive=has(a.Q8,'food','drug','device','cosmetic','feed','hygiene')||has(a.Q8,'infant')&&a.infantContact==='yes';
 plastic.push(a.B11scope==='unknown'?'unclassified':a.B10bottle==='yes'?'bottle':a.B10bottle!=='no'||has(a.B11,'unknown')?'unclassified':sensitive?(a.B10poly==='pet'?'pet':a.B10poly==='other'?'otherContact':'unclassified'):has(a.Q8,'unknown','otherContact')?'unclassified':'other');
 }}
 const kind=types.includes('sales')&&types.includes('transport')?'salesTransport':types[0]||'unknown';
 const formats=uniq([...(a.B12||[]).filter(x=>['bundle','produce','dine','portion','hotel','bag','takeaway'].includes(x)),
 has(a.B12,...foamFormats,'foam','wrap','chips','rings')&&'sup',a.B18==='groupBox'&&'groupBox',a.finalDrink==='yes'&&a.B22!=='small'&&!beverageExcluded(a)&&'drinks',has(a.Q10,'unknown')&&'unknown']);
 const size=a.opMicro;
 return {market:a.Q1||'unknown',item:scopeEnd(a)?'no':has(a.Q2,'unknown')&&a.B1!=='pack'||has(a.Q2,'material')&&a.B1==='unknown'?'unknown':'yes',country:a.Q1dest||'unknown',site,
 placement:date?(date<'2026-08-12'?'prior':'future'):'unknown',date:date||undefined,type:kind,types,activities:acts,
 micro:a.B4==='regular'||a.B4==='micro'&&a.B5==='outside'?'no':a.B4==='micro'&&has(a.B5,'same','eu')?a.B5:a.B4?'unknown':undefined,
 route,materials:uniq(mat),special:special.length?special:['none'],plastic:uniq(plastic),use:a.Q9,
 formats:formats.length?formats:['none'],composite:a.B13build==='pure'?'pure':a.B13build==='composite'?'mixed':'unknown',
 outlet:a.B15==='outlet'?(size==='micro'?'micro':size==='regular'?'regular':'sizeUnknown'):a.B15==='supplier'?'supplier':a.B15?'unknown':undefined,
 fill:a.B16==='yes'&&a.B17==='direct'?'direct':a.B16==='contractor'?'unknown':a.B16,
 transport:a.B19==='border'?'unknown':a.B19,transportFormat:a.groupAlsoTransport||a.B18==='pallet'?'listed':a.B18,
 transportException:['machine','foodFlex','danger','none','unknown'].find(x=>a.B20?.includes(x)),reuseSize:size,
 drinkArea:a.B22,reuseMass:a.B23,operationWhen:op?'date':a.B24?'unknown':undefined,operationDate:op||undefined,
 evidence:[]};
}
const quickSupplier=()=>row('action',['向制造商提供对应的材料或部件资料','Provide material or component records to the manufacturer'],['记录材料或部件名称、规格、版本和用途，向制造商提供其证明包装符合适用要求所需的信息与文件。请按成品包装的实际交易另行核对制造商身份。','Record the name, specification, version and intended use. Supply the information and documentation the manufacturer needs to demonstrate compliance of the finished packaging. Assess the manufacturer separately for the finished unit.'],'Art. 16',16);
function key(x){return x.ref+'|'+x.title[1];}
export function evaluate(raw){
 const a=normalized(raw);
 if(scopeEnd(a))return assess(project(a));
 if(materialOnly(a)){const r=quickSupplier();if(a.Q1!=='yes')r.group='check';return [r];}
 const {p,op}=ranges(a);
 const endpoints=v=>v?uniq(v):[null];
 const pairs=a.B24==='same'?endpoints(p).map(d=>[d,d]):endpoints(p).flatMap(d=>endpoints(op).map(t=>[d,t]));
 const sets=pairs.map(([d,t])=>{const n=project(a,d,t);
 if(has(a.B20,'danger'))n.special=uniq([...n.special,'danger']);
 return assess(n).filter(r=>!r.missingEvidence&&!(a.Q6==='only'&&/^Art\. 3\(1\)\(15\)\(a\)/.test(r.ref)));});
 const merged=new Map();
 for(const set of sets)for(const r of set){if(!merged.has(key(r)))merged.set(key(r),{...r});}
 for(const [k,r] of merged){if(sets.some(set=>!set.some(v=>key(v)===k&&v.group===r.group))){r.group='check';r.crossing=true;}}
 let rows=[...merged.values()];
 if(euImporter(a)||confirmedMaker(a))rows=rows.filter(r=>r.ref!=='Art. 19, 44');
 else if(has(a.Q5,'resell','resellOnly')&&has(a.Q5,'import')&&a.Q4==='unknown')rows=rows.map(r=>r.ref==='Art. 19, 44'?{...r,group:'check'}:r);
 const foam=has(a.B12,...foamFormats,'foam'),otherSup=has(a.B12,'wrap','chips','rings');
 const existingFoam=foam&&a.foamMaterial!=='xps';
 if(foam&&!otherSup&&a.foamMaterial==='eps')rows=rows.filter(r=>r.article!==67);
 if(existingFoam){
  const definite=foamFormats.some(k=>a.B12.includes(k))&&a.foamMaterial==='eps'&&a.Q9==='once'&&p?.[0]>='2021-07-03';
  rows.push({...row(definite?'action':'check',['指定一次性 EPS 食品容器、饮料容器和饮料杯','Specified single-use EPS food containers, beverage containers and cups'],['核对首次投放日期和具体品类。自2021年7月3日起，指定一次性 EPS 产品适用既有投放禁令。','Check first placement and the exact format. Specified single-use EPS products have been subject to placement restrictions since 3 July 2021.'],'Directive (EU) 2019/904 · Arts. 5, 17 · Annex, Part B',67,'https://eur-lex.europa.eu/eli/dir/2019/904/oj/eng'),topic:'existingFoam'});
 }
 // A route or a condition excluded by a detailed answer must not be reported as a definite obligation.
 const item=(r,n)=>r.article===25&&r.ref==='Art. 25 · Annex V, '+n;
 // These branches identify the packaging unit itself, not the packaged product or a single component.
 const compostUnit=has(a.B14,'permeable','soft','sticker');
 const exemptSalesMaterial=a.Q2?.length===1&&has(a.Q2,'sales')&&a.Q7?.length===1&&has(a.Q7,'cork','textile','ceramic');
 const recyclingMilestones=new Set(['Art. 6(1), (11)','Art. 6 · Annex II','Art. 6(2)(b), (5), (9)–(11)','Art. 6(3), (10)–(11) · Annex II']);
 if(compostUnit||exemptSalesMaterial)rows=rows.filter(r=>!recyclingMilestones.has(r.ref)&&!(compostUnit&&r.ref==='Art. 6(8), (11)(g)'));
 else if(rows.some(r=>r.ref==='Art. 6(11), 7(4)–(5), 12(11), 29(4)'))rows=rows.map(r=>recyclingMilestones.has(r.ref)&&r.group==='action'?{...r,group:'check'}:r);
 if(a.B13purpose==='handling')rows=rows.filter(r=>!item(r,1));
 if(a.B13build==='noPlastic'||a.B13build==='composite'&&a.compositeShare==='below')rows=rows.filter(r=>![1,2,3,4].some(i=>item(r,i)));
 if(a.B9?.length)rows=rows.filter(r=>r.ref!=='Art. 7(5)(b)');
 if(a.B11scope==='all'&&a.B11?.some(v=>!['unknown','none'].includes(v))&&!a.B9?.some(p=>['unmeasured','unclassified'].includes(p.share)))rows=rows.filter(r=>r.ref!=='Art. 7(1)–(5)');
 if(a.B15==='other')rows=rows.filter(r=>![32,33].includes(r.article));
 if(a.finalDrink==='yes'&&beverageExcluded(a)&&(!op||op[1]>='2030-01-01')){
  const spirit=a.B21beverage==='spirits2208';
  const listed=excludedDrinkCategory(a.B21beverage)&&!spirit;
  rows.push(row('scope',['核对饮料再用目标的例外','Document the beverage reuse exclusion'],
   spirit?['把确认属于 CN 2208 的烈酒单列，保存商品编码与产品规格。该饮料不计入第29(6)条目标。','Separate confirmed CN 2208 spirits and keep the classification and specification. Exclude this beverage from the Article 29(6) target.']
   :listed?['保存饮料符合所选法定品类的归类依据，从饮料再用目标中单列。另按品类、容器和目的国核对押金制度。','Retain evidence of the reported listed category and separate it from the beverage reuse target. Check deposits independently by product, container and Member State.']
   :['保存支持高度易腐分类的产品规格和保质期资料，按第29(7)(a)条从饮料再用目标中分列。押金制度须按品类和容器另行核对。','Keep product and shelf-life evidence supporting the highly perishable classification. Separate it under Article 29(7)(a). Check deposit arrangements by beverage and container.'],
   spirit?'Art. 29(7)(e)':a.B21beverage==='listedWine'?'Art. 29(7)(b)–(d)':'Art. 29(7)(a)',29));
 }else if(a.finalDrink==='yes'&&a.B22==='small'){
  rows.push(row('scope',['记录饮料销售面积与适用年度','Document the beverage sales area and year'],
  ['按第3(1)(36)条核对相关销售面积，记录评估年度和面积依据。当年销售面积不超过100平方米的最终分销商适用第29(10)条的饮料目标例外。','Verify sales area under Article 3(1)(36) and record the year and calculation. Final distributors with no more than 100 m² of sales area in that year qualify for the Article 29(10) beverage-target exception.'],'Art. 3(1)(36), 29(10)',29));
 }
 const drinkTarget=rows.find(r=>r.ref==='Art. 29(6)–(14), 30–31');
 if(drinkTarget&&(a.B21beverage!=='ordinary'||a.B21perishable==='unknown')){
  drinkTarget.group='check';
  drinkTarget.title=['核对饮料是否纳入再用目标','Verify whether the beverage counts towards the re-use target'];
  drinkTarget.action=['按饮料品类、产品代码及保质条件逐项核对第29(7)条例外，再确定第29(6)条的年度计算范围。押金返还另按第50条判断。','Check the beverage category, product code and perishability against Article 29(7) before calculating the yearly scope under Article 29(6). Assess any deposit obligation separately under Article 50.'];
 }
 if(op&&op[0].slice(0,4)!==op[1].slice(0,4)&&rows.some(r=>r.article===29||r.article===33)){
  rows=rows.filter(r=>!['Art. 29(13)(a)–(b)','Art. 29(13), 33(4)'].includes(r.ref));
  rows.push(row('check',['按日历年复核企业规模与包装总量','Verify size and packaging quantity for each calendar year'],['所填经营期间跨年。分别确认每年在该成员国的包装总量和企业资格后，再判断第29(13)条。','The reported activity spans calendar years. Verify the Member State total and size status separately for each year before applying Article 29(13).'],'Art. 29(13)',29));
 }
 if(a.B13wall&&a.B13wall!=='thin'&&a.B13wall!=='unknown')rows=rows.filter(r=>!(item(r,6)));
 const more=supplementary(a,{placementStart:p?.[0],placementEnd:p?.[1]});
 for(const r of more){
  if([7,9,14,25].includes(r.article))r.basis='placement';
  if(p&&p[1]<'2026-08-12'&&[7,9,14,25].includes(r.article))continue;
  if(!p&&r.group==='action'&&r.basis==='placement')r.group='check';
  if(r.ref.includes('2019/1020'))r.factKeys=['B8services','B8owner'];
  r.supplement=true;
  rows.push(r);
 }
 if(a.B18==='cardboard'&&!rows.some(r=>r.ref==='Art. 29(4)(d)')){
 rows.push(row('scope',['纸板箱的运输再用例外','Cardboard-box transport re-use exception'],['纸板箱适用第29(4)(d)条。另行识别托盘、缠绕膜和其他包装。','Article 29(4)(d) covers cardboard boxes. Assess a separate pallet, wrapping film and other packaging individually.'],'Art. 29(4)(d)',29));
 }
 if(a.Q6==='first'&&a.B6shape==='empty'&&!emptyPackagingRoute(a.Q2)||a.Q6==='unknown'&&has(a.B6user,'endUser','resale')){
  rows.push(row('check',['结合交付形态核对首次供货','Check the form and recipient of the first supply'],['将目的国、包装用途、空包装或带货交付方式，以及买方自用或转售情况对应到同一笔交易，再核对第3(1)(15)条的相关路径。','Match the destination, packaging function, empty or filled supply, and the buyer’s own use or resale to this transaction before selecting a producer route under Article 3(1)(15).'],'Art. 3(1)(15)',3));
 }
 if(a.Q6==='only'){
 rows=rows.filter(r=>r.ref!=='Art. 3(1)(15)(a)–(e), 44–45');
 }
 const unpacking=unpackResult(a);
 if(unpacking)rows.push(unpacking);
 const oem=customerRole(a);
 if(oem&&(!p||p[1]>='2026-08-12')){
  const texts={
   manufacturer:['你向同一成员国的微型客户供应其以自己名义委托生产的包装。由你作为制造商组织评估、编制技术文件并签署欧盟符合性声明。','You supply packaging commissioned in a micro-enterprise client’s own name in the same Member State. As manufacturer, assess the pack, prepare its technical file and sign the EU declaration.'],
   duties:['客户以自己的名义委托生产。由于客户为微型企业，你作为欧盟包装供应商承担第15条义务，包括评估、技术文件和符合性声明。双方所在地不同，一般制造商定义仍指向客户。','Your micro-enterprise client commissions the packaging in its own name. As the EU packaging supplier, you take the Article 15 duties, including assessment, the technical file and declaration. The general manufacturer definition still points to the client in this cross-border case.'],
   dutiesCheckPlace:['你作为欧盟包装供应商，为以自己名义委托的微型客户承担第15条义务。核实双方是否设在同一成员国，以确定第3条定义下的制造商。','As EU packaging supplier to the confirmed own-name micro commissioner, you take the Article 15 duties. Verify whether both entities share a Member State to settle the Article 3 manufacturer definition.'],
   verify:['先查订单是否涵盖这件包装、实际包装供应商及设立地，并向委托方确认其微型企业资格。核实后再约定谁评估包装、编制技术文件和签署声明。','Check whether the order covers this packaging, identify its supplier and establishment and confirm the commissioner’s micro-enterprise status before assigning assessment, technical documentation and signature.']
  };
  rows.push({...row(oem==='verify'||!p||p[0]<'2026-08-12'?'check':'action',['按客户名义承制包装的责任','Responsibilities for client-branded packaging'],texts[oem],'Art. 3(1)(13)(a)–(b), 15(12)',15),topic:'clientCommission'});
 }
 if((has(a.B2,'self')||supplierHasManufacturerDuties(a))&&a.Q1==='yes'&&p?.[0]>='2026-08-12'){
 for(const r of rows)if(r.group==='check'&&r.ref==='Art. 3(1)(13), 15, 21, 38–39 · Annex VII–VIII')r.group='action';}
 if(a.sharedFilling){
  rows.push({...row('check',['区分自行与委托装填的环节','Identify the filling steps carried out by each business'],['按实际环节分别记录本企业和受托方装填的包装及批次，核对各自负责的装填作业。','For each batch, identify the packaging filled by your business and by the contractor, then check the filling operations each performs.'],'Art. 24',24),topic:'sharedFilling'});
 }
 if(a.B17==='both')rows.push(row('check',['分别识别直接寄送和加外箱寄送','Assess direct shipping and an added outer pack separately'],['直接寄送时核对销售包装本身。另加外箱时，为外箱单独识别填充和空隙要求。','For direct shipping, assess the sales unit. If an outer is added, screen its filling and empty space separately.'],'Art. 24(1), (5)',24));
 if(a.Q6==='only'&&a.Q5?.length&&a.Q5.every(k=>['fulfil','mandate','serviceUnknown'].includes(k))){
 rows=rows.filter(r=>r===unpacking||r.supplement&&[3,17,20,45].includes(r.article)
  ||r.article===24&&has(a.B16,'yes','unknown','contractor')
  ||r.article===29&&has(a.transportUser,'yes','unknown')
  ||r.ref==='Art. 2–3'&&project(a).item==='unknown');
 }
 if(has(a.Q5,'serviceUnknown')){
  rows.push(row('check',['先确认受托服务范围','Confirm the contracted service'],
   ['签合同前和委托方确认，你负责的是仓储发运、替制造商保管文件，还是在目的国代办包装登记。把服务内容和授权范围写清，再识别这一项业务。','Before signing, confirm whether the work is storage and dispatch, holding documents for the manufacturer, or handling national packaging registration. Record the agreed scope and check this service again.'],'Arts. 3(2), 17, 20, 45(3)',3));
 }
 if(a.finalDrink==='unknown'){
 rows.push(row('check',['确认饮料是否由本企业直接供给消费者','Identify the business supplying beverages to consumers'],
 ['核对终端订单、开票方和实际销售渠道。确认本企业是饮料最终分销商后，再按饮料类别、经营年度和销售面积筛查再用目标。','Check consumer orders, invoicing entity and sales channel. If your business is the final distributor, assess reuse targets using the beverage category, activity year and sales area.'],'Art. 29(6)–(7)',29));
 }
 if(a.transportUser==='unknown'){
 rows=rows.map(r=>r.article===29&&r.group==='action'&&/^Art\. 29\([1-5]\)/.test(r.ref)?{...r,group:'check'}:r);
 rows.push(row('check',['核对运输包装的实际使用方','Identify the transport packaging user'],['核对运单、调拨单和包装交接记录，确认由哪家企业在欧盟运输或组合货物时使用这件包装，再判断再用目标。','Check dispatch, transfer and handover records to identify the operator using this packaging for EU transport or grouping before assessing the reuse target.'],'Art. 29(1)–(5)',29));
 }
 if(has(a.B3,'brand','modify','impactUnknown')&&!changeCapacity(a)&&(!p||p[1]>='2026-08-12')){
  rows.push(row('check',['换牌或改动前先核对经营者身份','Check the operator’s capacity before a change or rebranding'],['确认本企业在这笔交易中是否为进口商或分销商，以及改动是否可能影响符合性，再判断第21条下的制造商义务。','Confirm the importer or distributor capacity in this transaction and whether the change could affect compliance before assigning Article 21 manufacturer duties.'],'Art. 3, 21, 71',21));
 }
 const spansGeneralStart=p&&p[0]<'2026-08-12'&&p[1]>='2026-08-12';
 if(a.precision==='month'&&rows.some(r=>r.crossing&&(r.basis==='placement'||spansGeneralStart&&!r.basis&&[5,6,15,18,21,71].includes(r.article)))){
  rows.push({...row('check',['核对这个月的首次投放日','Confirm the first placement day in this month'],['所填月份跨过本件包装的一项适用日期。核对首次供货记录，再用具体日期更新清单；日期未确定前，保留相关事项待核实。','The month entered spans a start date relevant to this pack. Check the first supply record and update the month to the exact date when known.'],'Art. 3(1)(10), 71',71),topic:'placementBoundary'});
 }
 const unknown=a.Q1!=='yes'||project(a).item==='unknown';
 if(unknown)rows=rows.map(r=>r.group==='action'?{...r,group:'check'}:r);
 return [...new Map(rows.map(r=>[key(r),r])).values()];
}
