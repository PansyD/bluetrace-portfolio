import {recordsByTask,documentAction} from './document-preparation.mjs';
import {recordsFor,changeCapacity,customerRole,supplierHasManufacturerDuties} from './questionnaire.mjs';
// Each matched finding is assigned to one business task. Preserve its original state and citation.
const byRef = new Map();
function bind(id, ...refs) {
  for (const ref of refs) byRef.set(ref, id);
}
bind('drinkSeller','Art. 29(6)–(7)');
bind('old','Art. 3(1)(9)–(11), 70–71');
bind('serviceUnknown','Arts. 3(2), 17, 20, 45(3)');
bind('date','Art. 3, 71');
bind('roles','Art. 3, 15–21');
bind('micro','Art. 3(1)(13)(a)–(b), 15(12)','Art. 3(1)(13)(b), 15(12)','Art. 3(1)(13), 15(12), 21','Art. 21, 15');
bind('doc','Art. 3(1)(13), 15, 21, 38–39 · Annex VII–VIII');
bind('trace','Art. 15(3)–(6), (11), 39');
bind('alter','Art. 3, 21, 71');
bind('importer','Art. 3(1)(17), 18');
bind('first','Art. 3(1)(15)','Art. 3(1)(15)(a)–(e), 44–45','Art. 3(1)(15), 44–45');
bind('unpack','Art. 3(1)(15)(e)');
bind('epr','Art. 3(1)(15), 44–46');
bind('eprMicro','Art. 3(1)(13), (15), 44–45 · Commission FAQ XVIII.1');
bind('local','Art. 44–45 · European Commission','Art. 12, 44–45');
bind('mandate','Articles 3(1)(19) and 17','Articles 17 and 45(3)');
bind('eprRep','Art. 45(3)','Articles 3(1)(20), 44 and 45(3)');
bind('serviceTest','Article 3(2) · Regulation (EU) 2019/1020, Article 3(11)');
bind('fulfil','Art. 3(2), 20, 45(7)–(8) · Reg. 2019/1020 Art. 3(11)','Articles 20 and 45(4), (7)–(8)');
bind('metals','Art. 5(1), (4), (6), (8), 70(3)');
bind('substances','Art. 5(1), (6)');
bind('glass','Decision (EU) 2026/1948, Art. 1–2');
bind('pfas','Art. 5(5)–(6)');
bind('foodLayer','Art. 5(5)','Art. 5–7, 12');
bind('special','Art. 6(11), 7(4)–(5), 12(11), 29(4)');
bind('generalRecycle','Art. 6(1), (11)');
bind('pcr2040','Art. 7(2) · Annex II');
bind('scale','Art. 6(2)(b), (5), (9)–(11)');
bind('gradeAB','Art. 6(3), (10)–(11) · Annex II');
bind('exemptMat','Art. 6(8), (11)(g)');
bind('pcr','Art. 7(1)–(6) · Annex II');
bind('parts','Art. 7(5)(b)','Article 7(5)(b) · Commission Notice C/2026/3084, §7');
bind('pcrException','Art. 7(4)(e)','Article 7(4)–(6) · Article 6(11)');
bind('bottle','Art. 67(2) · Directive (EU) 2019/904 Art. 6(5)');
bind('outerTea','Article 9(1)–(3)');
bind('machine','Article 9(2)(a) · Article 3(1)(1)(g)');
bind('compostID','Articles 3(1)(1)(f)–(g) and 9');
bind('labelStock','Art. 12(12)');
bind('reuseLabel','Art. 12(2)–(3)');
bind('oldReuse','Art. 11(1), 26–27 · Annex VI');
bind('salesVoid','Art. 24(4)–(5)');
bind('shipVoid','Art. 24(1)–(5)');
bind('bag','Articles 9(2)(a), 25 and 34 · Annex V, point 6');
bind('format1','Article 25(1) · Annex V, point 1');
bind('composite','Commission Notice C/2026/3084, §§16–17 · Annex V, points 1–4','Art. 25 · Annex V · Guidance §17');
bind('annual','Art. 29(13)(a)–(b)','Art. 29(13)');
bind('area','Art. 3(1)(36), 29(10)');
bind('sizeConflict','Art. 29(13), 33(4)');
bind('transportEx','Art. 29(4)(a)','Art. 29(4)(b)–(c)','Art. 29(4)(d)');
bind('wrap','Decision (EU) 2026/429, Art. 1');
bind('groupBox','Art. 29(5), (13)–(14), 30–31');
bind('drink','Art. 29(6)–(14), 30–31');
bind('transportTotal','Art. 29(1), (4), (13)–(14), (17)');
bind('fullRoute','Art. 29(2), (4), (13)–(14)','Art. 29(3)–(4), (13)–(14)');
bind('outletOnly','Art. 32–33');
bind('microOutlet','Art. 33(4)');
bind('deposit','Art. 12, 50');
bind('evidence','Art. 15–16, 38–39, 44 · Annex VII');
bind('unknown','Art. 3, 15, 38–39');

bind('unpack','Article 3(1)(15)(a)–(e), (23) · Articles 44–45 · Recital 123');
bind('drinkExcluded','Art. 29(7)(a)','Art. 29(7)(b)–(d)','Art. 29(7)(e)');
bind('operatorUnknown','Art. 29(1)–(5)');

const byArticle = {
  2:'boundary',3:'roles',5:'foodLayer',6:'dfR',7:'plasticID',9:'compost',
  10:'minimum',11:'reuseDesign',12:'labels',14:'claims',15:'doc',16:'supplier',
  17:'mandate',18:'import',19:'resale',20:'fulfil',21:'alter',24:'packingUnit',
  25:'composite',29:'route',32:'bringOwn',33:'offerReuse',44:'epr',45:'eprRep',
  50:'deposit',67:'bannedSUP',70:'oldMin',71:'date'
};
function instructionFor(row) {
  if(row.topic)return row.topic;
  if (row.article === 2 && row.group === 'scope') return 'outside';
  const match = /^Art\. 25 · Annex V, ([1-6])$/.exec(row.ref);
  if (match) return 'format' + match[1];
  return byRef.get(row.ref) || byArticle[row.article] || 'unknown';
}


const bi = (zh, en) => [zh, en];
const join = (...parts) => [0,1].map(n => parts.filter(Boolean).map(x => x[n]).join(n ? ' ' : ''));
const allTypes = [];
const typeByTopic = new Map();
// Undated tasks are tied to a sale, a local procedure or an unresolved fact.
// For harmonised rules, date is the fixed or earliest statutory date, never an order deadline.
function task(id, topics, date, title, when, action) {
  const definition = {id, date, title, when, action};
  allTypes.push(definition);
  for (const topic of topics.split(' ')) typeByTopic.set(topic,definition);
}
const knownCountry = (a) => {
  if (!/^[A-Z]{2}$/.test(a.Q1dest || '')) return bi('目的国','the destination country');
  return ['zh-CN','en'].map(lang => new Intl.DisplayNames([lang], {type:'region'}).of(a.Q1dest));
};
function responsible(a) {
  if(supplierHasManufacturerDuties(a))return 'design';
  if(customerRole(a)==='verify')return 'unconfirmed';
  const activities = a.Q5 || [];
  if (a.B2 === 'self' || a.B2 === 'own' || a.B2 === 'bothOwn' || changeCapacity(a)&&a.B3?.some(k=>['brand','modify'].includes(k))) {
    if (a.B4 === 'micro' && ['same','eu'].includes(a.B5) && a.B2 !== 'self') return 'upstream';
    return 'design';
  }
  if (activities.includes('import')) return 'import';
  if (activities.some(k=>['supply','oem','oemCustomer'].includes(k)) || a.B2 === 'customer') return 'supplier';
  if (activities.some(k=>['resell','resellOnly'].includes(k))) return 'resale';
  return 'unconfirmed';
}
const sourceCheck = a=>['resale','import','upstream'].includes(responsible(a));
const supplyTime=bi('8月12日起 · 首次投放前','From 12 August · before first placement');
task('placement-boundary','placementBoundary',null,bi('首次投放日待核实','First placement day to confirm'),bi('确认交付日期时','When confirming first supply'),(a,has,rows)=>rows[0].action);
task('outside','outside',null,bi('欧盟市场与包装范围','EU market and packaging scope'),bi('交易条件改变时','If the sale or use changes'),a=>a.Q1==='outside'
  ? bi('接到欧盟订单时，用该订单的实际包装、客户和供货路线重新识别。','When you receive an EU order, screen its actual packaging, customer and supply route.')
  : bi('有纸盒、袋子或托盘随货时，把它们分别作为包装重新识别。','If a box, bag or pallet accompanies the product, assess each as a separate packaging unit.'));
task('confirm-facts','boundary date unknown evidence',null,bi('包装范围与首次投放','Packaging scope and first placement'),bi('排出货计划前','Before scheduling dispatch'),(a,has)=>{
  const facts=[];
  if(has('boundary')) facts.push(bi('销售国家和这件物品的包装用途','the sales market and how this item serves as packaging'));
  if(has('date')) facts.push(bi('这批包装第一次在欧盟供货的日期','the date this batch was first supplied in the EU'));
  if(!facts.length){
    if(a.Q7?.includes('unknown')) facts.push(bi('仍不清楚的部件及其材料','the outstanding components and their materials'));
    if(a.Q8?.includes('unknown')) facts.push(bi('包装是否会接触食品或用于特殊产品','any food-contact or special use'));
  }
  if(!facts.length) return bi('请经办人核实答卷中仍未确定的事实，再更新本次结果。','Ask the person handling the order to verify the unanswered facts, then update the result.');
  return bi('用订单和产品规格确认'+facts.map(x=>x[0]).join('、')+'。'+(has('boundary')?'确认属于欧盟市场包装后，再按后面的清单安排。':'按确认日期更新本次结果。'),'Use the order and product specification to confirm '+facts.map(x=>x[1]).join(' and ')+'. '+(has('boundary')?'Use the remaining actions if the pack is supplied in the EU.':'Update this result with the verified date.'));
});
task('old-stock','old oldReuse',null,bi('已投放包装的过渡安排','Previously placed packaging'),bi('安排这批旧库存再次流通前','Before releasing this earlier stock'),(a,has)=>join(
  bi('核对首次交付记录。对于2026年8月12日前已在欧盟首次供货的包装，保留该笔交易的证据，并核对后续转售的当地要求。','Check the first delivery record. For packaging first supplied in the EU before 12 August 2026, retain evidence of that transaction and check local rules for onward sale.'),
  has('oldReuse')&&bi('对自2025年2月11日起首次投放的周转包装，再核对其再用设计和回收安排。','For circulating packs first placed from 11 February 2025, also check reusable design and return arrangements.')));
task('parties','roles micro alter importer eprMicro clientCommission',null,bi('经营者身份与责任','Operator roles and duties'),bi('签订订单或更换品牌前','Before signing the order or relabelling'),(a,has,rows)=>join(
  has('clientCommission')&&customerRole(a)==='manufacturer'
    ?bi('在订单中明确，本企业向同一成员国的微型客户供应其以自己名义委托生产的包装，由本企业承担制造商责任。','Record in the order that your business is the manufacturer of the packaging commissioned by the micro-enterprise client in its own name in the same Member State.')
    :rows.find(r=>r.topic==='clientCommission')?.action || rows.find(r=>['Art. 3(1)(13)(b), 15(12)','Art. 3(1)(13)(a)–(b), 15(12)','Art. 21, 15'].includes(r.ref))?.action,
  has('importer') ? bi('从订单确认是哪家欧盟公司将这批进口包装首次供应到欧盟市场。','Identify the EU company first supplying this imported pack in the EU.')
  : has('alter') ? bi('把改动前后的包装样品和品牌并排核对，确认换牌或改造后由谁对新版包装负责。','Compare the original and revised pack and brand to establish who takes responsibility for the new version.')
  : !has('clientCommission')&&bi('核对订单写的是谁的名称或商标、谁委托设计或生产、谁签包装声明。','Check whose name or brand the order uses, who commissions production and who signs the packaging declaration.'),
  (has('micro')||has('eprMicro')||has('sizeConflict'))&&bi('涉及微型企业时，核对企业规模、双方设立地和具体交易，分清谁承担制造商义务、谁在目的国登记。','For a micro-enterprise, verify both establishments and size for the relevant year before assigning duties to the packaging supplier.')));
task('unpacking','unpack',null,bi('拆包企业的生产者责任','Producer responsibility when unpacking'),bi('在目的国拆包时','When unpacking in the destination'),a=>{
  if(a.unpack!=='yes'||a.Q4==='outside') return bi('用收货记录查明是谁在当地拆掉哪层包装、商品交给了谁，再确认当地登记由哪家企业办理。','Use the receipt to identify the local unpacker, the layer removed and who received the goods before assigning registration.');
  const use = {
    own:bi('将拆下的包装对应到本企业实际耗用商品的记录。','Link the removed pack to your records of using or consuming the goods.'),
    repack:bi('把拆下的原包装和新增包装分开记录，两层分别追查首次供货方。','Record the removed and replacement packs separately and trace the first supplier of each.'),
    resell:bi('把收货单和按原样转售的订单对应起来，记下留在当地的包装。','Link receipt and onward resale orders and record the packaging left locally.')
  };
  const upstream={
    local:bi('核实当地上游是否已为同一层包装承担生产者责任。','Check whether the local supplier already has producer responsibility for that same layer.'),
    direct:bi('向境外卖方核实直供的买方和最终用户，区分收货人与代拆包人。','Verify the direct buyer and end user with the seller abroad, distinguishing the recipient from the unpacking contractor.'),
    intermediary:bi('追查当地中间商随后供给谁，以确定是否已有企业承担生产者责任。','Trace the intermediary’s onward sale to check whether another business already has producer responsibility.')
  };
  return join(use[a.B7use]||bi('查清商品用于自用、原样转售还是重新包装销售。','Establish whether the goods are consumed, resold as received or repacked.'),
    upstream[a.B7prior]||bi('向上游核实是否已有企业对这层包装承担生产者责任。','Check whether another business already has producer responsibility for this packaging layer.'));
});
task('mandate','mandate eprRep',null,bi('授权代表的职责','Authorised representatives'),bi('接受委托或跨境直供前','Before accepting a mandate or supplying across borders'),(a,has)=>{
  const local = knownCountry(a);
  if(has('mandate')&&has('eprRep')) return bi('把保管制造商声明与办理'+local[0]+'包装登记分别写进授权书，核对代表设立地和可办理的事项。','Set out declaration custody and packaging registration in '+local[1]+' separately in the written mandates. Verify the representative’s establishment and authority.');
  if(has('eprRep')) return bi('核对谁要为'+local[0]+'的销售办理包装登记，以及是否须书面指定设在当地的代表。','Check who must register the packaging sold in '+local[1]+' and whether a locally established representative must be appointed in writing.');
  return bi('核实委托人、代表设立地和书面授权范围。承接制造商授权时，确认由谁保管声明并响应监管调阅。','Verify the principal, the representative’s establishment and the written mandate. For a manufacturer’s mandate, agree who keeps the declaration and handles authority requests.');
});
task('supplier','supplier','2026-08-12',bi('包装材料供应商的信息义务','Information from packaging suppliers'),bi('8月12日起 · 材料交付时','From 12 August · at delivery'),()=>bi(
  '把实际交货的材料牌号、规格版本和对应的声明或检测依据交给制造商。换料、换厂或改版后，标清受影响的批次并更新资料。',
  'Give the manufacturer the supplied grade, specification version and matching declaration or test evidence. Update the affected lots when the material, plant or design changes.'));
task('materials','metals substances','2026-08-12',bi('包装有害物质限制','Restricted substances in packaging'),bi('8月12日起 · 选材时','From 12 August · material selection'), (a)=>bi(
  '核对基材、油墨和涂层，尽量减少受关注物质。确认包装或部件中铅、镉、汞和六价铬合计不超过 100 mg/kg，主张例外时核对具体条件。',
  'Review the material, ink and coating to minimise substances of concern. Check that lead, cadmium, mercury and hexavalent chromium together do not exceed 100 mg/kg in the packaging or its components, unless a specific derogation applies.'));
task('old-min','oldMin','2026-08-12',bi('过渡期的包装减量要求','Packaging minimisation during the transition'),bi('8月12日起至2029年底','12 August through the end of 2029'),()=>bi('按过渡规定核对包材用量，确认重量和体积已减到保护、卫生及实际使用所需的水平。','Under the transitional rules, check that weight and volume are limited to what safety, hygiene and use require.'));
task('general-recycle','generalRecycle','2026-08-12',bi('包装可回收性要求','Packaging recyclability'),bi('8月12日起 · 首次投放前','From 12 August · before placement'),(a)=>sourceCheck(a)
  ? bi('按采购型号核对主体、标签等实际部件的材质和连接方式。向供货方确认整件包装适用的材料回收路径及例外。','Check the materials and assembly of the pack you buy, including any label or closure. Verify its material-recycling route or an applicable exception with the supplier.')
  : bi('按包装单元列出各部件、材质及连接方式，确认整件包装能通过哪种材料回收流程。特殊用途或材质另核例外。','List the components, materials and joins for the packaging unit. Establish its material-recycling route and check any special-use or material exceptions.'));
task('special-use','foodLayer special exemptMat',null,bi('特殊用途与材料例外','Special-use and material exceptions'),bi('选材或确认特殊用途前','Before approving materials or a special use'),(a,has)=>join(
  has('foodLayer')&&bi('请产品人员确认这一层会否接触食品，或是否可能有成分迁移到食品。','Ask the product team whether this layer can contact the food or transfer substances into it.'),
  has('special')&&bi('把医疗、特殊食品或危险货物的实际用途写到具体包装层上，再分别核对再用、回收、标签和塑料要求的例外。','Link the medical, special-food or dangerous-goods use to the actual packaging layer. Check exceptions separately for reuse, recycling, labels and plastic.'),
  has('exemptMat')&&bi('核实这件销售包装的实际材质，再决定能否使用可回收性例外。','Check whether the sales pack is made from a material listed in Article 6(11)(g). Where it qualifies, check how the destination sets producer fees for that material.')));
task('pfas','pfas','2026-08-12',bi('食品接触包装的 PFAS 限制','PFAS limits for food-contact packaging'),bi('8月12日起 · 食品接触包装投放前','From 12 August · before food-contact packs are placed'),()=>bi(
  '用本款包装的材料声明或检测数据核对三项限值。单项靶向 PFAS 达 25 ppb、靶向合计达 250 ppb（两项均不计聚合物），或含聚合物的 PFAS 达 50 ppm，均不得投放。总氟超过 50 mg/kg 时，按要求提供氟来源及相应含量的证据。',
  'Check the evidence for this pack. Do not place it on the market at or above 25 ppb for any targeted PFAS, 250 ppb for their targeted sum (both exclude polymers), or 50 ppm PFAS including polymers. If total fluorine exceeds 50 mg/kg, provide evidence of the amounts attributable to PFAS or non-PFAS on request.'));
task('glass','glass',null,bi('玻璃包装的重金属例外','Heavy-metal derogations for glass'),bi('拟使用玻璃重金属例外时','When relying on a derogation for glass'),()=>bi('查清供应商使用的玻璃例外。若为符合条件的含铅水晶玻璃，核对闭环和永久标识要求，含铅制造可至2028年12月31日，符合条件的库存可投放至2029年12月31日。','Identify the specific glass exemption. For qualifying lead crystal, verify the closed loop, permanent marking, end-2028 manufacturing cutoff and end-2029 placement deadline for qualifying stock.'));
task('manufacture','doc trace','2026-08-12',bi('制造商的符合性评估与声明','Manufacturer assessment and declaration'),supplyTime,(a,has,rows)=>{
  if(a.customMedical==='yes')return bi('保留这件定制运输包装符合第15(11)条例外的依据。仍需核对适用的设计要求、批次标识和制造商联系方式。','Record why this custom transport pack qualifies under Article 15(11). Check the applicable design requirements, batch identification and manufacturer contact details.');
  if(a.customMedical==='unknown')return bi('先确认这件定制运输包装是否符合第15(11)条例外，再确定评估、技术文件和声明任务。核对批次标识和制造商联系方式。','Check the Article 15(11) exception before assigning assessment, file and declaration tasks. Check lot identification and manufacturer details.');
  const check=rows.find(r=>r.ref.includes('Annex VII–VIII'))?.group==='check';
  return check ? bi('先核实谁为这款包装签字。由负责的制造商完成评估、编制技术文件并签发欧盟符合性声明，将声明和标识对应到实际型号或批次。','Confirm who signs for this pack. The responsible manufacturer assesses it, prepares technical documentation and issues the EU declaration, linking it and the markings to the actual type or lot.')
    :bi('按包装型号完成评估、编制技术文件并签发欧盟符合性声明。核对实物上或允许的随附文件中的批次标识和制造商联系方式。','Assess each pack type, prepare its technical file and issue the EU declaration of conformity. Check the lot ID and manufacturer contact details on the pack or permitted accompanying document.');
});
task('imports','import','2026-08-12',bi('进口商的核验与留存责任','Importer checks and record retention'),bi('8月12日起 · 进口包装首次投放前','From 12 August · before placing imported packs'),a=>['yes','unknown'].includes(a.customMedical)?bi('核实定制医疗运输包装的例外及其对本次核验资料的影响，核对进口包装的标识和联系方式。','Verify the custom medical transport exception and its implications for the records to check. Verify markings and contact details on the imported pack.'):bi('核实制造商已经完成评估和技术文件，核对标识及联系方式，留存符合性声明副本，并确认能调取技术文件。一次性包装留存5年，再用包装10年。','Verify the manufacturer’s assessment and technical file and check markings and contact details. Keep the declaration and ensure access to the file for 5 years for single-use packs or 10 for reusable packs.'));
task('local-sale','first epr local',null,bi('目的国的包装生产者登记与申报','Destination producer registration and reporting'),bi('在目的国首次供货前','Before first supply in the destination'),(a,has)=>{
  const country=knownCountry(a);
  if(has('epr'))return bi('确认本企业是否是'+country[0]+'的包装生产者。属于登记主体的，先按当地制度登记，再按要求申报包装数量和缴费。','Check whether your business is the packaging producer in '+country[1]+'. If so, register under the local scheme before supply, then report quantities and pay applicable fees.');
  return bi('根据首笔供货、交货形态和买方用途，核实谁对这层包装在'+country[0]+'承担生产者责任，并查当地登记安排。','Use the first supply, delivery format and buyer’s use to identify the producer of this layer in '+country[1]+'. Check the local registration arrangements.');
});
task('resale','resale','2026-08-12',bi('分销商的供货前核验','Distributor checks before supply'),bi('8月12日起 · 转售前','From 12 August · before resale'),a=>bi('核对适用标识和制造商、进口商的识别信息，并查验承担生产者责任的企业已在'+knownCountry(a)[0]+'登记。有疑点时，向上游核实后再供货。','Check applicable markings and manufacturer and importer identification. Verify producer registration in '+knownCountry(a)[1]+'. Resolve doubts with the supplier before resale.'));
task('claims','claims','2026-08-12',bi('包装环境声明','Environmental claims about packaging'),bi('8月12日起 · 发布声明前','From 12 August · before making a claim'),a=>join(
  a.claimObject==='clear'?bi('把每项声明与其所指包装或部件的依据对应起来。','Link each claim to evidence for the pack or part it identifies.'):bi('在每项声明中写清所指的包装单元、部件，或本企业投放市场的全部包装。','Specify the unit, part or all packaging you place on the market in each claim.'),
  bi('对PPWR已设要求的属性，核实表现超过适用的最低要求，并将依据记入技术文件。','For properties regulated by the PPWR, verify performance above the applicable minimum and record the evidence in the technical documentation.')));
task('reuse-design','reuseDesign',null,bi('可重复使用包装及再用系统','Reusable packaging and reuse systems'),bi('采用周转包装前','Before introducing reusable packaging'),()=>bi('与客户和物流商约定在哪里回收、谁清洁整备、如何再次装填，并用实际周转记录验证包装能持续按原用途使用。','Agree collection, cleaning and refilling with customers and logistics partners. Use rotation records to verify that the pack continues to serve its original purpose.'));
task('service-scope','serviceUnknown',null,bi('受托服务的责任边界','Scope of contracted services'),bi('与委托方签约前','Before signing with the principal'),()=>bi(
  '向客户确认委托的是仓储发运、代制造商保管声明，还是代办某国包装登记。只把已约定的事项写进合同或授权书。',
  'Confirm whether the client wants warehousing and dispatch, custody of a manufacturer’s declaration, or packaging registration in a particular country. Record only the agreed work in the contract or mandate.'));
task('provider','serviceTest fulfil',null,bi('履约服务商的职责','Fulfilment service provider duties'),bi('签仓储合同和每次发运时','At contracting and dispatch'),(a,has)=>has('fulfil')
  ?bi('签约时按业务核验面向欧盟消费者销售的生产者登记和自我声明。仓储、装箱和发运时，保护包装及标识的完整性。','At contracting, check applicable registration and self-certification for producers selling to EU consumers. Keep packaging and markings intact in storage, packing and dispatch.')
  :bi('对照合同确认货物归属，以及是否同时提供仓储、包装、写址、发运中至少两项服务。另行核对由谁实际拆包或装箱。','Check ownership and whether you provide at least two of warehousing, packing, addressing and dispatch under the arrangement. Identify any separate unpacking or filling work.'));
task('filler','packingUnit operatorUnknown route sharedFilling',null,bi('包装装填方与实际使用方','Who fills and uses the packaging'),bi('确定装箱方式和运输路线时','When choosing packing methods and routes'),(a,has,rows)=>join(
  rows.find(r=>r.topic==='sharedFilling')?.action,
  has('packingUnit')&&bi('确认谁实际装填，以及寄送时是否增加外箱。分别核对销售包装和新增外箱。','Identify who fills the unit and whether shipment adds an outer box. Check the sales pack and the added outer separately.'),
  (has('operatorUnknown')||has('route'))&&bi('按运单确认谁实际使用包装、从哪个场址发往何处，再判断该段运输要不要使用周转包装。','Use the consignment record to identify the packaging user and the dispatch and delivery sites before deciding which movements need reusable packs.')));
task('part-weight','parts plasticID pcrException',null,bi('再生塑料含量的适用范围','Scope of recycled-plastic targets'),bi('确定塑料件用料前','Before specifying plastic parts'),(a,has)=>{
  const parts=Array.isArray(a.B9)?a.B9:[];
  const small=parts.filter(p=>p.share==='low'),large=parts.filter(p=>p.share==='high');
  const unknown=parts.some(p=>!['low','high'].includes(p.share));
  const names=(parts,n)=>parts.every(p=>p.name?.trim())&&parts.length<=3 ? parts.map(p=>p.name.trim()).join(n?', ':'、') : bi('这部分塑料件','the relevant parts')[n];
  const sentences=[];
  if(small.length) sentences.push(bi(names(small,0)+'低于整个空包装重量的5%，只可就这些部件排除最低再生塑料含量要求。',names(small,1)+' account for less than 5% each of the complete empty pack. The minimum recycled-content exception is limited to those parts.'));
  if(large.length) sentences.push(bi('对'+names(large,0)+'逐项核对材料和用途，恰好5%也要继续判断。','For '+names(large,1)+', check material and use individually. A part at exactly 5% still needs assessment.'));
  if(unknown||!parts.length) sentences.push(bi('称量待确认的塑料件和整件空包装，分别计算每个部件的重量占比。','Weigh the unresolved plastic parts and the whole empty pack. Calculate each part’s share separately.'));
  if(has('pcrException')&&a.B11?.includes('danger')) sentences.push(bi('将运输单据和危险货物分类对应到这款包装，再确认哪些塑料件可使用该用途例外。','Match transport records and the dangerous-goods classification to this pack before applying that exemption to the relevant plastic parts.'));
  else if(has('pcrException')) sentences.push(bi('如主张特殊用途例外，按涉及的部件核实具体用途和条件。','Check the specific use and conditions for each part claimed to qualify for another exemption.'));
  return join(...sentences);
});
task('composite','composite',null,bi('一次性塑料包装限制的材料范围','Material scope of single-use restrictions'),bi('决定是否更换促销、果蔬或餐饮用复合包装前','Before replacing a composite retail or food-service format'),a=>{
  if(a.compositeWeightConflict)return bi('所填塑料占比为0%或100%，与这件包装同时含有塑料和其他材料的回答不一致。请核对结构和称重结果，再决定是否需要换包装。','The 0% or 100% plastic share conflicts with a pack containing both plastic and another material. Recheck its construction and weight before deciding whether to replace it.');
  if(a.compositeShare==='equal')return bi('整件复合包装的总塑料占比恰好5%。欧委会指引对这一边界表述不一致，请向目的国主管机构核实后再决定是否换包装。','The composite format contains exactly 5% plastic by weight. The Commission guidance uses inconsistent wording at this boundary. Check the destination authority’s interpretation before changing the format.');
  if(a.compositeShare==='below') return bi('按所填重量，整件复合包装的总塑料占比低于5%。保留计算结果，并单独核对目的国和一次性塑料产品的规定。','The reported total plastic share of this composite format is below 5%. Retain the calculation and check national and single-use-plastics rules separately.');
  if(a.compositeShare==='above')return bi('整件复合包装的总塑料占比高于5%。结合实际使用场所和用途，逐项核对附件V第1至4项是否适用。','The composite contains more than 5% plastic. Check its use and place of supply against the applicable formats in Annex V points 1–4.');
  return bi('称量整件复合包装和其中全部塑料，按总塑料占比及实际销售场景核对限制，再决定是否改用其他包装。','Weigh the composite format and all its plastic. Check the total plastic share and the actual selling context before choosing a replacement.');
});
task('compost-scope','machine outerTea compostID',null,bi('可堆肥包装的适用范围','Scope of compostability rules'),bi('订购茶包、胶囊、外盒或果蔬标签前','Before ordering sachets, capsules, outer cartons or produce stickers'),(a,has)=>{
  if(has('outerTea'))return bi('把外盒和里面的茶包或咖啡单元分开下单核对，外盒按自身的材质、用途和当地要求选材。','Check the carton separately from the tea bag or coffee unit inside. Select its material for its own use and the local requirements.');
  if(has('machine'))return bi('确认机器用胶囊是否为非金属、不可渗透、用完后连同内容物丢弃，再查目的国是否要求该款可堆肥。','Confirm whether the machine capsule is non-metal, non-permeable and discarded with its contents. Check whether the destination requires this format to be compostable.');
  return bi('向产品人员确认茶包是否可渗透、胶囊用后是否柔软、贴纸是否贴在果蔬上，再决定是否需要可堆肥版本。','Ask whether the bag is permeable, the capsule is soft after use, or the sticker is attached to produce. Use that information to select the required format.');
});
task('bag','bag',null,bi('塑料购物袋的当地要求','National rules for carrier bags'),bi('下单采购购物袋前','Before ordering carrier bags'),a=>bi('核对单层袋壁厚度'+(a.B13wall==='thin'?'（已选低于15微米）':'')+'和实际用途，再查目的国现行的减量、堆肥或购物袋限制。','Confirm single-wall thickness'+(a.B13wall==='thin'?' (reported below 15 μm)':'')+' and actual use, then check current national reduction, composting or supply restrictions.'));
task('drinks-deposit','deposit',null,bi('饮料容器的押金与标识','Beverage deposits and markings'),bi('在目的国上架前','Before listing in the destination'),(a,has,rows)=>rows.find(r=>r.ref.startsWith('Article 50('))?.action||bi('按饮料品类、材质和容量核对'+knownCountry(a)[0]+'是否收押金，以及当地标识和退回安排。','Check whether the beverage, material and volume are covered by the deposit scheme in '+knownCountry(a)[1]+', including marking and return arrangements.'));
task('bottle','bottle',null,bi('一次性饮料瓶的再生塑料含量','Recycled plastic in single-use beverage bottles'),bi('第7条首档目标启用前','Until the first Article 7 targets apply'),()=>bi('核对一次性塑料饮料瓶在目的国现行的再生含量规定，向供应方确认适用的材质、数量和核算口径。','Check the destination’s current recycled-content rules for single-use plastic beverage bottles and verify the material, quantity and calculation basis with your supplier.'));
task('outlet-role','outletOnly drinkSeller',null,bi('最终分销商的身份','Final distributor status'),bi('与门店或渠道签约前','Before agreeing terms with the outlet or sales channel'),(a,has)=>join(
  has('outletOnly')&&bi('确认由哪家门店向消费者提供外带食品或饮料，交接时把门店经营者和空包装供应商分开。','Identify the outlet supplying takeaway food or drinks to consumers and distinguish it from the empty-pack supplier.'),
  has('drinkSeller')&&bi('在门店或平台的订单里确认是哪家企业直接向消费者销售这种饮料。','Use the till or marketplace order to identify the business selling this beverage directly to the consumer.')));
task('annual','annual area sizeConflict drinkExcluded','2030-01-01',bi('再用目标的年度例外','Annual exemptions from reuse targets'),bi('1月1日起 · 按日历年核对','From 1 January · each calendar year'),(a,has,rows)=>{
  const c=knownCountry(a);
  const confirmed=rows.some(r=>r.ref==='Art. 29(13)(a)–(b)');
  const parts=[];
  if(has('annual')||has('sizeConflict')) parts.push(confirmed
    ? bi('保留微型企业资格和当年在'+c[0]+'提供全部包装不超过1,000千克的记录，该年度可使用再用目标例外。','Keep the micro-enterprise and at-most-1,000 kg evidence for all packaging supplied in '+c[1]+' to support that year’s reuse-target exception.')
    : bi('逐年核对企业规模和在'+c[0]+'提供的全部包装重量。只有同时符合微型企业条件、当年不超过1,000千克，才使用这项再用目标例外。','Verify size and all packaging supplied in '+c[1]+' each year. Use this reuse-target exception only if the business qualifies as micro and its total is at most 1,000 kg.'));
  if(has('area'))parts.push(bi('按年核对销售面积；面积不超过100平方米时，单列不计入饮料再用目标的门店业务。','Check sales area for the year. Where it is no more than 100 m², record the sales-area exception for the beverage reuse target.'));
  if(has('drinkExcluded'))parts.push(rows.find(r=>instructionFor(r)==='drinkExcluded').action);
  return join(...parts);
});
task('transport-ex','transportEx wrap','2030-01-01',bi('运输包装再用目标的例外','Transport reuse exemptions'),bi('1月1日起 · 核算运输包装时','From 1 January · when counting transport packs'),(a,has,rows)=>{
  if(has('wrap'))return bi('核实托盘膜或捆带用于运输中固定和保护货物，可排除指定路线的全部再用要求；仍应单独核对整体40%目标。','Verify that the pallet film or straps stabilise and protect the load in transit. The full-reuse route exception still leaves the overall 40% target to assess.');
  if(a.B18==='cardboard')return bi('把纸板箱从运输包装再用目标中单列。托盘、外缠膜和捆带另按各自用途核对。','Separate cardboard boxes from the transport reuse targets. Assess the pallet, wrapping film and straps separately.');
  const items=Array.isArray(a.B20)?a.B20:[];
  const reasons={danger:bi('受危险货物运输规则约束','regulated carriage of dangerous goods'),machine:bi('按订购方要求为大型设备等专门设计','custom design for the specified large equipment or commodities'),foodFlex:bi('柔性包装直接接触食品或饲料等','direct contact between a flexible pack and food, feed or food ingredients')};
  const reasonsFound=items.filter(k=>reasons[k]).map(k=>reasons[k]);
  if(reasonsFound.length)return bi('用运单和规格确认该包装确属'+reasonsFound.map(r=>r[0]).join('、')+'，再从相应运输再用目标中单列。','Check the shipment and pack specification for '+reasonsFound.map(r=>r[1]).join(' or ')+' before excluding it from the relevant transport reuse target.');
  return bi('核对这件运输包装的实际用途、运单和例外条件，再决定是否计入再用包装数量。','Check this pack’s actual use, shipment and exemption conditions before including it in the reuse count.');
});
task('takeaway-own','bringOwn','2027-02-12',bi('外带食品与饮料的自带容器','Customer containers for takeaway'),bi('2月12日起 · 外带服务','From 12 February 2027, when serving takeaway'),()=>bi('让顾客可用自带容器购买适用的即食餐食或饮料，在门店说明做法，并保持同等或更优的价格和条件。','Let customers use their own containers for covered takeaway meals or drinks. Explain the option at the outlet and offer at least equivalent prices and terms.'));
task('takeaway-reuse','microOutlet offerReuse','2028-02-12',bi('外带食品与饮料的再用选项','Reusable takeaway option'),bi('2月12日起 · 外带服务','From 12 February 2028, when serving takeaway'),(a,has)=>has('microOutlet')
  ?bi('核实门店符合微型企业条件，并记录该年度适用再用包装选项例外的依据。','Verify the outlet’s micro-enterprise status and document the basis for its exemption from the reusable option.')
  :bi('为适用的外带餐食或饮料提供可归还的周转包装，在售点说明归还方式，价格和条件至少与一次性选项相同。若门店符合微型企业条件，可核对例外。','Offer returnable packaging for covered takeaway meals or drinks, explain returns at the counter and offer at least equivalent terms. Check the outlet’s micro-enterprise status.'));
task('sales-void','salesVoid','2028-02-12',bi('销售包装的空隙要求','Empty space in sales packaging'),bi('2月12日起 · 装填时','From 12 February 2028, when filling sales packaging'),()=>bi('实测商品与销售包装之间的空间，只保留防损、保护性顶隙等实际需要的部分。直接用销售包装寄送时也要核对。','Measure the space around the product and keep only what protection, headspace or another function requires. Also check sales packs shipped directly to the customer.'));
task('compost','compost','2028-02-12',bi('指定包装的可堆肥要求','Compostability of specified packaging'),bi('最迟2月12日 · 指定包装投放前','By 12 February 2028, for covered drink units or fruit and vegetable stickers'),a=>bi('向供应方确认本款包装能进入工业堆肥流程，核对相应标准和实际产品。当地另有家庭堆肥要求时一并落实。','Check the actual product and relevant standard with the supplier to verify industrial compostability. Apply any additional national home-composting requirement.'));
task('label','labels labelStock','2028-08-12',bi('包装材质与分类标签','Material and sorting labels'),bi('最早8月12日 · 新投放包装','When sorting labels start, no earlier than 12 August 2028'),(a,has)=>join(
  has('labels')&&(sourceCheck(a)
    ? bi('新货上架前，核对供应商交付的包装是否使用规定的分类标识。','Before listing new stock, check that the supplier’s pack carries the required sorting label.')
    : bi('确认该包装需要材质分类标识后，按规定图样更新印稿，核对首批实物。','If the material label applies, update the artwork to the required design and check the first run.')),
  has('labels')&&a.B21size&&bi('核实是否已纳入押金返还系统，再确定相应标识。','Check actual deposit-scheme membership to determine the relevant marking.'),
  has('labels')&&a.Q8?.some(x=>['drug','device'].includes(x))&&bi('对药品或器械包装，先核对第12(11)条的例外条件。','For medicine or device packs, first check Article 12(11).'),
  has('labels')&&bi('如相关欧盟实施法案生效满24个月的日期更晚，按较晚日期启用。','The start date also depends on 24 months having passed since the EU labelling rules took effect.'),
  has('labelStock')&&bi('符合过渡条件的旧标签库存，可自相应标签启用日起继续供应3年。','Qualifying old-label stock can still be supplied for three years from the relevant labelling start date.')));
task('existing-foam','existingFoam',null,bi('指定一次性 EPS 产品已有投放限制','Existing restrictions on specified single-use EPS products'),bi('选型和首次投放前','Before selecting or placing the pack'),(a,has,rows)=>rows[0].action);
task('single-use','bannedSUP','2029-02-12',bi('新增一次性塑料产品限制','Additional restrictions on single-use plastic products'),bi('2月12日起 · 首次投放前','From 12 February · before first placement'),a=>{
  const formats={foam:bi('指定发泡餐饮包装','specified foam food-service packaging'),foamFood:bi('即食食品容器','ready-to-eat food containers'),foamDrink:bi('饮料容器及其盖','beverage containers and their caps'),foamCup:bi('饮料杯及其盖','beverage cups and their covers'),wrap:bi('站场行李收缩膜','airport or rail-station luggage shrink wrap'),chips:bi('运输用塑料缓冲颗粒','plastic transport packing chips'),rings:bi('组合包装用塑料环','plastic multipack rings')};
  const selected=(a.B12||[]).filter(k=>formats[k]&&!(k.startsWith('foam')&&a.foamMaterial==='eps')).map(k=>formats[k]);
  return bi('投放前核对'+selected.map(x=>x[0]).join('、')+'是否属于指定一次性产品。符合限制条件的，安排换型。','Before placement, check whether '+selected.map(x=>x[1]).join(', ')+' fall within the listed single-use formats. Replace covered formats.');
});
task('reuse-label','reuseLabel','2029-02-12',bi('可重复使用包装的标识','Labelling reusable packaging'),bi('最早2月12日 · 新投放包装','When reuse labels start, no earlier than 12 February 2029'),(a,has)=>join(bi('核对再用标识和适用的二维码，将它们对应到真实的归还途径。实际启用日还须等欧盟实施规则生效满30个月。','Check the reuse label and any required digital code against the actual return route. The EU implementation rules must also have been in force for 30 months.'),has('labelStock')&&bi('符合过渡条件的旧标签库存，可自启用日起继续供应3年。','Qualifying old-label stock can be supplied for three years from that start.')));
task('reduce','minimum','2030-01-01',bi('包装重量与体积最小化','Minimum packaging weight and volume'),bi('1月1日起 · 新投放包装','From 1 January 2030, when selecting packs for new supply'),a=>sourceCheck(a)
  ?bi('核对制造商给出的尺寸和重量，确认它们是保护、运输和使用产品所需的最低水平。','Check the manufacturer’s dimensions and weight against the minimum needed to protect, transport and use the product.')
  :bi('用保护、运输和使用要求验证包装的最小尺寸和重量，去掉无功能的夹层或多余空间。','Verify the minimum functional size and weight against protection, transport and use needs. Remove non-functional layers or space.'));
task('first-grade','dfR','2030-01-01',bi('可回收设计分级','Design-for-recycling grades'),bi('最早1月1日 · 新投放包装','At the start of recycling grades, no earlier than 1 January 2030'),a=>join(
  sourceCheck(a)?bi('向供货方确认该型号达到 A、B 或 C 级，或有适用的例外，再决定能否继续采购。','Ask the supplier to confirm grade A, B or C, or a qualifying exception, before continuing to buy the pack.'):bi('按包装单元评估可回收等级，达不到 A、B 或 C 级且无例外的型号须改版。','Grade each packaging unit and redesign types outside A, B or C unless an exception applies.'),
  bi('首档还须等欧盟分级细则生效满24个月。','Grading starts only once the EU grading rules have also been in force for 24 months.')));
task('outer-void','shipVoid','2030-01-01',bi('组合、运输及电商包装的空隙上限','Empty-space cap for grouped, transport and e-commerce packaging'),bi('最早1月1日 · 装填时','When the outer-pack limit starts, no earlier than 1 January 2030'),()=>bi('实测装好的组合箱、运输箱或网购外箱，把气垫、填充颗粒等计入空隙，适用时控制在50%以内。若欧盟计算方法生效满3年更晚，按较晚日期执行。','Measure the filled grouped, transport or e-commerce pack, counting void fillers as empty space. Keep the ratio at or below 50% when the limit applies. Use the later date if the EU calculation rules have then been in force for less than three years.'));
task('plastic-content','pcr','2030-01-01',bi('塑料部件的最低再生含量','Minimum recycled content in plastic parts'),bi('最早1月1日 · 首档目标','No earlier than 1 January · initial target'),(a,has,rows)=>bi(
  '按包装类别和形式，逐厂、逐年核算消费后再生塑料的平均占比。'+rows.map(r=>r.target[0]).join('、')+'。若欧盟计算规则生效满3年更晚，按较晚日期执行。',
  'Check the plant’s annual average post-consumer recycled content for each packaging type and format. '+rows.map(r=>r.target[1]).join(', ')+'. Use the later date if three years from entry into force of the EU calculation rules falls later.'));
task('plastic-2040','pcr2040','2040-01-01',bi('塑料部件的再生含量提高','Higher recycled-content targets'),bi('1月1日起 · 新投放包装','From 1 January · newly placed packs'),(a,has,rows)=>bi(
  '对继续投放的型号，按同一包装类别、形式、制造厂和年度核对提高后的目标。'+rows.map(r=>r.target[0]).join('、')+'。',
  'For packs you continue to place on the market, verify the higher annual plant targets by type and format. '+rows.map(r=>r.target[1]).join(', ')+'.'));
const formatNames=[
  bi('促销多件组合','promotional multipacks'),bi('低于1.5千克的未加工鲜果蔬包装','packs for under 1.5 kg of unprocessed fresh fruit or vegetables'),
  bi('堂食包装','on-premises food or drink packs'),bi('餐饮用单份小包','single-portion hospitality packs'),
  bi('单次住宿预订使用的个人护理用品包装','single-booking hotel amenity packs'),bi('超轻型塑料购物袋','very lightweight plastic carrier bags')
];
task('restricted','format1 format2 format3 format4 format5 format6','2030-01-01',bi('指定一次性包装的使用限制','Restrictions on specific packaging formats'),bi('1月1日起 · 指定包装投放前','From 1 January 2030, when purchasing or supplying these formats'),(a,has)=>{
  const selected=formatNames.filter((_,i)=>has('format'+(i+1)));
  if(selected.length===1&&has('format1')&&a.B13purpose==='handling')return bi('保留该组合包装用于搬运的事实，再区别核对仅为鼓励多买而设置的促销组合。','Document the need for handling and check promotional grouping used only to encourage multiple purchases separately.');
  return join(bi('逐款核对'+selected.map(x=>x[0]).join('、')+'的用途和材质，受限型号须在供货前更换。','Check the use and material of '+selected.map(x=>x[1]).join(', ')+'. Replace restricted formats before supply.'),
    has('format3')&&bi('微型企业使用受限堂食包装时，还要查目的国是否允许例外，并证明停用这款包装或接入再用设施在技术上不可行。','For a restricted on-premises format, a micro-enterprise must verify that the destination allows an exception and demonstrate that avoiding the pack or accessing reuse infrastructure is technically infeasible.'));
});
task('transport-target','transportTotal fullRoute groupBox drink','2030-01-01',bi('指定包装的重复使用目标','Reuse targets for covered formats'),bi('1月1日起 · 按日历年核算','From 1 January 2030, at each annual reuse calculation'),(a,has)=>{
  const items=[];
  if(has('transportTotal'))items.push(bi('列明的运输包装整体至少40%进入再用系统','at least 40% of covered transport packaging in total'));
  if(has('fullRoute'))items.push(bi('符合条件的'+(a.B19==='sites'?'企业场址间运输':'同一成员国企业间交付')+'全部使用系统内周转包装','all qualifying packs '+(a.B19==='sites'?'on covered transfers between business sites':'for covered deliveries between businesses in the same Member State')));
  if(has('groupBox'))items.push(bi('列明的非纸板组合箱至少10%进入再用系统','at least 10% of covered non-cardboard grouped boxes'));
  if(has('drink'))items.push(bi('适用饮料至少10%用系统内周转包装提供','at least 10% of covered beverages'));
  return bi('先核实包装、企业和当地例外，再按实际适用的范围统计，'+items.map(x=>x[0]).join('，')+'。','Check pack, operator and local exceptions, then count the applicable amounts supplied or used in a reuse system: '+items.map(x=>x[1]).join(', ')+'.');
});
task('scale-recycling','scale','2035-01-01',bi('分类收集、分选与规模化回收','Separate collection, sorting and recycling at scale'),bi('1月1日起 · 规模化回收另有条件','From 1 January · scale condition may start later'),()=>bi('核实包装废弃后能否单独收集、分选到对应材料流，并且不妨碍其他材料回收。规模化回收按该日与欧盟实施法案生效满5年的较晚日期核对。','Check that the used pack can be collected separately and sorted into the relevant material stream without impairing other streams. Verify recycling at scale from the later of this date or five years after the implementing acts take effect.'));
task('grade-ab','gradeAB','2038-01-01',bi('可回收等级提高至 A 或 B','Grade A or B for market access'),bi('1月1日起 · 新投放包装','From 1 January · newly placed packs'),a=>bi('对继续投放的包装逐款核对可回收等级。只有 C 级的款式须改到 A 或 B 级，或确认符合法定例外。','Check the grade of each pack you continue placing on the market. Redesign grade C packs to reach A or B, or verify a statutory exception.'));

// Retain the underlying findings, but show the precise provision for the action on this row.
// Decisions and Commission guidance are linked by name, separately from the PPWR itself.
const provisionByTopic = {
  metals:'Art. 5(1), (4), (6)', substances:'Art. 5(1), (4), (6)',
  glass:'Art. 5(4), (8)', wrap:'Art. 29(1)–(3), (18)(a)',
  composite:'Art. 25(1) · Annex V, points 1–4',
  dfR:'Art. 6(2)(a), (3)–(4) · Annex II', scale:'Art. 6(2)(b), (5)',
  gradeAB:'Art. 6(3), (10)–(11) · Annex II', pcr:'Art. 7(1), (8) · Annex II',
  labels:'Art. 12(1), (6)–(7), (11)', reuseLabel:'Art. 12(2)–(3), (6)',
  labelStock:'Art. 12(12)', compost:'Art. 9(1), (4)',
  first:'Art. 3(1)(15)', epr:'Art. 44–45',
  local:'Art. 44–45', resale:'Art. 19(2), 44',
  oldMin:'Art. 70(1)(b)', bannedSUP:'Art. 67(5), 71'
};
const euText='https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng';
function citationsFor(rows) {
  const unique=new Map();
  for(const row of rows){
    const topic=instructionFor(row);
    if(topic==='existingFoam'){unique.set(topic,{ref:row.ref,link:row.link});continue;}
    const segments=row.ref.split(' · ');
    const original=segments.filter((part,index)=>(index===0 || /^(Annex|Article)/.test(part)) && !/^(Commission|Decision|Directive|Regulation)/.test(part)).join(' · ');
    const provision=provisionByTopic[topic] || original || 'Art. '+row.article;
    const text='PPWR '+provision.replace(/^Articles? |^Arts?\. /,'Art. ');
    const article=/^PPWR Art\. (\d+)/.exec(text)?.[1] || row.article;
    unique.set(text,{ref:text,link:euText+'#art_'+article});
    if(topic==='oldMin')unique.set('packDirective',{ref:'Directive 94/62/EC · Art. 9, Annex II',link:'https://eur-lex.europa.eu/eli/dir/1994/62/oj/eng'});
    if(topic==='serviceTest'||topic==='fulfil'&&row.ref.includes('2019/1020'))unique.set('serviceRule',{ref:'Regulation (EU) 2019/1020 · Art. 3(11)',link:'https://eur-lex.europa.eu/eli/reg/2019/1020/oj/eng#art_3'});
    if(topic==='eprMicro')unique.set('faq',{ref:'Commission FAQ · XVIII.1',link:row.link});
    if(topic==='glass'||topic==='wrap')unique.set(row.ref,{ref:row.ref,link:row.link});
    if(topic==='composite'&&row.ref.startsWith('Commission Notice'))unique.set('guidance',{ref:'Commission Notice C/2026/3084, §§16–17',link:row.link});
    if(topic==='bottle'||topic==='bannedSUP')unique.set('sup',{ref:topic==='bottle'?'Directive (EU) 2019/904 · Art. 6(5)':'Directive (EU) 2019/904 · Annex, Part B',link:'https://eur-lex.europa.eu/eli/dir/2019/904/oj/eng'});
  }
  return [...unique.values()];
}
const activityDates=['zh-CN','en-GB'].map(locale=>new Intl.DateTimeFormat(locale,{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}));
const activityDetails={
  supplier:[bi('交付包装规格和材料依据','Deliver packaging specifications and evidence'),bi('材料交付时','At material delivery')],
  materials:[bi('核对包装用料与受限物质','Check materials and restricted substances'),bi('选材定版时','When finalising material specifications')],
  manufacture:[bi('核对技术文件与符合性声明','Check the technical file and declaration'),bi('首次投放前','Before first placement')],
  imports:[bi('核验制造商文件并留存声明副本','Verify manufacturer records and retain the declaration'),bi('进口包装首次投放前','Before placing the imported packaging')],
  resale:[bi('完成供货前核验','Complete pre-supply checks'),bi('转售前','Before resale')]
};
const rank=['action','check','future','scope'];
export function buildAgenda(rows=[], a={}) {
  const groups = new Map();
  for(const row of rows){
    const topic=instructionFor(row);
    if(row.group==='scope'&&topic==='serviceTest')continue;
    const target=topic==='labelStock'&&!rows.some(r=>instructionFor(r)==='labels')&&rows.some(r=>instructionFor(r)==='reuseLabel')?'reuseLabel':topic;
    const def=typeByTopic.get(target)||typeByTopic.get('unknown');
    let bundle=groups.get(def.id);
    if(!bundle){bundle={def,topics:new Set(),rows:[]};groups.set(def.id,bundle);}
    bundle.topics.add(topic);bundle.rows.push(row);
  }
  const assignments=recordsByTask(recordsFor(a),groups);
  const sections=new Map();
  for(const def of allTypes){
    const bundle=groups.get(def.id);
    if(!bundle)continue;
    const states=rank.filter(s=>bundle.rows.some(r=>r.group===s));
    const sources=new Map();
    for(const {ref,link} of bundle.rows) sources.set(ref+'|'+link,{ref,link});
    const match=t=>bundle.topics.has(t);
    const primary=states.find(value=>value!=='scope')||'future';
    const item={id:def.id,title:def.title,date:def.date,when:def.when,action:def.action(a,match,bundle.rows),group:primary,groups:[...new Set([primary,...states])],sources:[...sources.values()],citations:citationsFor(bundle.rows),rows:bundle.rows};
    const documents=assignments.get(def.id);
    if(documents){
      item.action=documentAction(item,documents,a);
      const activity=activityDetails[def.id];
      if(activity){
        item.title=def.id==='manufacture'&&a.documentProgress?.technical==='ready'&&['missing','started'].includes(a.documentProgress?.declaration)
          ?bi('核对技术文件并完成符合性声明','Review the technical file and complete the declaration'):activity[0];
        const date=new Date(def.date+'T00:00:00Z');
        item.when=bi(activity[1][0]+' · 自'+activityDates[0].format(date)+'起',activity[1][1]+' · from '+activityDates[1].format(date));
      }
    }
    const year=documents?'transaction':def.date?.slice(0,4)||'transaction';
    if(!sections.has(year))sections.set(year,{id:year,title:year==='transaction'?bi('本次业务','This transaction'):bi(year+'年',year),items:[]});
    sections.get(year).items.push(item);
  }
  for(const section of sections.values())if(section.id!=='transaction')section.items.sort((left,right)=>(left.date||'').localeCompare(right.date||''));
  const undated=sections.get('transaction');
  sections.delete('transaction');
  const years=[...sections.values()].sort((a,b)=>a.id.localeCompare(b.id));
  return undated?[undated,...years]:years;
}
