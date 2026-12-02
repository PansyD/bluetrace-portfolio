import {documentProgressField,cleanProgress} from './document-preparation.mjs';
import {branchCopy} from './branch-copy.mjs';
import {countries,countryName} from './screening.mjs';

export const groups=[['包装范围','Packaging scope'],['企业、市场与供货','Business, market and supply'],['材料与用途','Materials and use'],['经营场景','Business activities']];
const o=(id,zh,en)=>({id,label:[zh,en]});
const unknown=o('unknown','暂不确定','Not sure yet');
const none=o('none','以上均不涉及','None of these');
const f=(id,title,hint,options=[],type='single')=>({id,title,hint,options,type});
const q={
 Q1:f('Q1',['包装会进入欧盟市场吗？','Will the packaging enter the EU market?'],['包括空包装、随商品交付的包装，以及免费提供的包装。已知下游会在欧盟供货，也选第一项。','Include empty packaging, packaging supplied with goods, and free supply. Include known downstream EU supply.'],[o('yes','会，或正在规划进入欧盟','Yes, or there are plans to enter'),o('outside','仅在欧盟以外提供','Only supplied outside the EU'),unknown]),
 Q1dest:f('Q1dest',['这批包装的欧盟目的国是哪里？','Which EU country is this batch of packaging going to?'],['选择这批包装实际或计划供应的一个欧盟国家。如果供应多个国家，请分别填写。','Choose one EU country where this batch is or will be supplied. If you supply several countries, complete one assessment per country.'],[],'country'),
 Q2:f('Q2',['这件物品承担什么功能？','What function does this item perform?'],['只看同一件物品。完整包装可兼有多种用途，如用销售包装直接寄送。一般运输和网购寄送按下列说明选择。','Assess one item. A sales pack can also be the e-commerce pack if shipped on its own. Distinguish ordinary transport from delivery to an online customer.'],[
 o('sales','与商品组成一个销售单元','Forms one sales unit with the product'),o('group','组合多个销售单元的包装','Groups multiple sales units'),o('transport','一般搬运或运输（不含送达网购客户）','Ordinary handling or transport, excluding delivery to an online customer'),o('ecom','邮寄或配送给网购最终客户','Ships an online order to the end user'),o('service','销售点装货用的服务包装','Filled at the point of sale'),o('primary','盛装未经加工初级产品的包装','Holds unprocessed primary products'),o('material','作为材料或部件单独交付，需确认包装功能','Supplied separately as a material or part; check its packaging function'),o('nonpack','产品本身，没有包装功能','The product itself, with no packaging function'),o('unknown','其他或暂不确定','Other or not sure yet')],'multi'),
 Q3:f('Q3',['这批包装何时首次投放欧盟市场？','When is this batch first placed on the EU market?'],['按这批包装第一次在欧盟供货的时间填写。尚未供货可填预计时间。','Enter the date this batch was first supplied in the EU, or its expected date if supply is planned.'],[o('date','具体日期','Date'),o('month','月份','Month'),o('period','时间段','Date range'),unknown]),
 Q4:f('Q4',['这家企业设立在哪里？','Where is this legal entity established?'],['按本次承担交易的法律实体填写。','Use the legal entity involved in this transaction.'],[],'establishment'),
 Q5:f('Q5',['在这笔业务中，你的企业做了什么？','What does your business do in this transaction?'],['只选本企业实际参与的环节。一家企业可以同时生产、进口和转售。','Select every activity your business performs for this unit. One business can manufacture, import and resell it.'],[
 o('supply','向客户供应空包装、包材或部件','Supply empty packaging, materials or components to a customer'),
 o('production','自行生产、受托加工或委托生产包装或带包装商品','Make packaging or packed goods, manufacture them for a client, or commission their production'),
 o('import','作为欧盟进口方，将境外包装或带包装商品首次投放欧盟市场','As the EU importer, first place packaging or packed goods from outside the EU on the EU market'),
 o('resell','转售或分销','Resell or distribute'),
 o('operate','装填、拆包或用包装运货','Fill, unpack or use packaging to move goods'),
 o('alter','进口或转售时使用自己的品牌，或改动已投放的包装','Use our own brand when importing or reselling, or modify packaging already on the market'),
 o('service','受托提供物流服务或代办合规事项','Provide logistics or act as a compliance representative for others'),
 o('unknown','其他业务或暂不确定','Another activity or not sure yet')],'multi'),
 Q6:f('Q6',['这件包装在目的国怎样供给下一方？','How is this packaging supplied in the destination country?'],['按当前包装单元和这笔交易选择。如同时在目的国拆包，请按实际交易分别填写。','Answer for this packaging unit and transaction. If you also unpack in the destination, record that activity separately.'],[]),
 unpack:f('unpack',['本企业是否在目的国拆除这件包装，再处理其中的商品？','Does your business remove this packaging in the destination country before handling the goods?'],['例如在本地仓库拆去运输外箱后分销里面的商品。','For example, removing a shipping carton at a local warehouse before distributing its contents.'],[o('yes','是','Yes'),o('no','否','No'),unknown]),
 Q7:f('Q7',['这件包装由哪些材料组成？','Which materials make up this packaging?'],['可多选，包括盖、标签和涂层。例如，带塑料淋膜的纸杯同时选择纸和塑料。','Select all materials, including closures, labels and coatings. A plastic-lined paper cup contains both paper and plastic.'],[
 o('paper','纸或纸板','Paper or cardboard'),o('plastic','塑料（含可堆肥塑料）','Plastic, including compostable plastic'),o('glass','玻璃','Glass'),o('steel','钢（含马口铁、不锈钢）','Steel, including tinplate and stainless steel'),o('aluminium','铝','Aluminium'),o('wood','木材','Wood'),o('cork','软木','Cork'),o('textile','纺织材料','Textile'),o('ceramic','陶瓷（含瓷质炻器）','Ceramic, including porcelain stoneware'),o('other','其他材料','Other materials'),o('unknown','部分材料暂不确定','Some materials are not yet known')],'multi'),
 Q8:f('Q8',['这件包装会接触什么产品，或用于什么特殊用途？','What is the packaging used for or in contact with?'],['食品接触包括直接接触、合理预期会接触或成分可能迁移到食品。危险货物运输可与产品用途同时勾选。','Food contact includes direct or reasonably foreseeable contact or transfer of constituents into food. Dangerous-goods transport can coexist with a product use.'],[o('food','食品、饮料或膳食补充剂的接触包装（下项特殊食品另选）','Food, drink or food-supplement contact packaging, excluding the special foods below'),o('infant','婴幼儿食品或特殊医学用途食品','Infant or special medical foods'),o('drug','人用或兽用药品','Human or veterinary medicines'),o('device','医疗器械或体外诊断器械','Medical or in-vitro diagnostic devices'),o('cosmetic','化妆品','Cosmetics'),o('feed','饲料、饲料添加剂或其他有接触要求的非食品产品','Feed, feed additives or other non-food products with contact requirements'),o('danger','危险货物运输','Transport of dangerous goods'),none,o('unknown','部分用途暂不确定','Some uses are not yet known')],'multi'),
 Q9:f('Q9',['这件包装是一次使用，还是按同一用途反复使用？','How is this packaging used?'],['按实际周转方式选择。','Answer for the actual circulation arrangement.'],[o('once','一次性使用','Single use'),o('system','在再用系统内多次周转','Multiple rotations in a re-use system'),o('intent','计划重复使用，系统或周转条件待确认','Re-use intended, system or rotations unconfirmed'),unknown]),
 Q10:f('Q10',['以下哪些经营场景与你有关？','Which of these business activities apply?'],['仅选择与这件包装和本次业务有关的场景。','Select all scenarios relevant to this unit and transaction.'],[o('retail','零售组合、生鲜、餐饮、酒店或购物袋','Retail multipacks, fresh produce, food service, hotels or carrier bags'),o('tea','茶或咖啡单元、果蔬贴纸','Tea or coffee units, or sticky produce labels'),o('beverage','饮料销售或饮料容器','Beverage sales or beverage containers'),o('sup','发泡餐饮容器、站场行李包膜、塑料缓冲颗粒或组合环','Foamed food-service containers, station luggage wraps, plastic packing chips or multipack rings'),o('claims','对外作出包装环境声明','Environmental claims about packaging'),none,o('unknown','部分场景暂不确定','Some scenarios are not yet known')],'multi'),
 B13value:f('B13value',['塑料占复合包装重量的百分比是多少？','What is the plastic share of the composite pack by weight?'],['按整个复合包装计算，填写 0 至 100。没有可靠数据时可选择暂不清楚。','Enter 0 to 100 for the composite pack as a whole, or select Not sure yet.'],[],'percentOrUnknown'),
 finalDrink:f('finalDrink',['本企业是否直接向消费者提供这种饮料？','Does your business supply this beverage directly to consumers?'],['用于识别饮料最终分销商的再用要求。','Used to identify the re-use obligations of final distributors.'],[o('yes','是','Yes'),o('no','否','No'),unknown]),
};
for(const [id,v] of Object.entries(branchCopy))q[id]={id,...v};
for(const [id,title,type] of [['whenDate',['首次投放日期','First placement date'],'date'],['whenMonth',['首次投放月份','First placement month'],'month'],['whenRange',['首次投放期间','First placement period'],'range'],['opDate',['经营活动日期','Activity date'],'date'],['opRange',['经营活动期间','Activity period'],'range']]) q[id]=f(id,title,['填写实际或预计时间。','Enter the actual or expected timing.'],[],type);
q.B9={...q.B9,type:'parts'};
q.transportUser=f('transportUser',['这家企业是否用这件包装组合或运输商品？','Does this business use this unit to group or transport products?'],['只看本企业实际使用这件包装的业务。供应空包装和实际使用包装运输商品是不同的活动。','Consider who actually uses this unit to group or transport products, including on a particular transport leg.'],[o('yes','是，由本企业使用','Yes, our business uses it'),o('no','否，由其他企业使用','No, another business uses it'),unknown]);
q.microBasis=f('microBasis',['两个时点的企业规模能否沿用同一判断？','Can the same size assessment be used at both dates?'],['核对法律实体、适用会计期和伙伴或关联企业关系。若期间发生变化，请分别判断。','Check the legal entity, applicable accounting period and partner or linked enterprise relationships. Assess the dates separately if the basis changed.'],[o('same','是，法律实体、适用会计期和企业关系一致','Yes, the entity, applicable accounting period and enterprise relationships are the same'),o('different','否，需要按经营活动时间另行判断','No, assess size separately for the operating date'),unknown]);
q.B8services={...q.B8services,hint:['可多选。已有一项或多项服务、其余服务范围待确认时，可同时选择“暂不确定”。','Select all applicable services. Choose “Not sure yet” as well if additional services remain unconfirmed.']};

q.infantContact=f('infantContact',['这层包装会接触这些食品吗？','Does this layer come into contact with these foods?'],['包括合理预期会接触或成分可能迁移到食品的情形。','Include reasonably foreseeable contact or transfer of constituents into food.'],[o('yes','会','Yes'),o('no','不会，仅为外包装','No, it is an outer pack only'),unknown]);
q.B11scope=f('B11scope',['已确认的特殊用途覆盖哪些塑料部件？','Which plastic parts does the evidence cover?'],['只看占整件空包装重量达到 5% 或占比尚未确认的塑料部件。','Consider parts representing 5% or more of the empty unit and parts whose share is still unknown.'],[o('all','覆盖这些部件的全部','All of these parts'),o('some','只覆盖其中一部分','Some parts only'),unknown]);
q.serviceKinds=f('serviceKinds',['受托办理哪类业务？','What are you engaged to do?'],['同一项委托涉及两类业务时可以都选。','Select both if your contract covers both activities.'],[
 o('fulfil','仓储、包装、写址、发运或货运','Warehousing, packing, addressing, dispatch or carriage'),
 o('mandate','代表另一家企业办理包装合规或登记','Represent another business on packaging compliance or registration'),unknown],'multi');
q.resellHandling=f('resellHandling',['这件包装是按原样转售的吗？','Do you resell this packaging as received?'],['按这一层包装判断。运输未开封的纸箱，也可以是原样转售。','Consider this layer of packaging. Moving an unopened carton can still be resale as received.'],[
 o('unchanged','是，原样转售，没有拆包、装填、换牌或改动','Yes. No unpacking, filling, rebranding or changes'),
 o('handled','否，本企业或受托方处理过这件包装','No. We or our contractor handled or changed this pack'),unknown]);
q.B21beverage={...q.B21beverage,options:[
 o('milk','乳、乳制品或乳替代饮料','Milk, dairy or dairy-alternative drinks'),
 o('spirits','烈酒','Spirits'),o('wine','葡萄酒、芳香葡萄酒或其他发酵饮料（啤酒除外）','Wine, aromatised wine or other fermented drinks excluding beer'),
 o('ordinary','水、啤酒或其他软饮（乳及乳替代饮料除外）','Water, beer or other soft drinks excluding dairy and dairy alternatives'),o('other','其他饮料','Another beverage'),unknown]};
q.B21code=f('B21code',['这款烈酒的商品编码是 CN 2208 吗？','Are these spirits classified under CN 2208?'],['可查看这款产品的报关归类记录。','Check the tariff classification used for this product.'],[o('yes','已确认是','Confirmed yes'),o('no','已确认不是','Confirmed no'),unknown]);
q.B21perishable=f('B21perishable',['这种饮料是否属于高度易腐食品？','Is this beverage classified as highly perishable?'],['查看食品分类和保质期资料。这里指从微生物学角度高度易腐、短时间内可能危害健康的食品。','Use food classification and shelf-life records. This means microbiologically highly perishable food likely to present an immediate danger to health after a short period.'],[o('yes','已确认属于','Confirmed yes'),o('no','已确认不属于','Confirmed no'),unknown]);
q.opMicro={...q.B4,id:'opMicro',title:['在这个经营年度，你的企业属于微型企业吗？','Does your business qualify as a micro-enterprise in this operating year?'],hint:['这会影响该年度的包装再用义务。按该年度的企业规模判断。','Business size in this operating year can change the reuse obligations that apply.']};
const legacyActivities=['resell','operate','service'];
const handlingActivities=['fillOwn','fillThird','strip','carry'];
q.Q5.hint=['可多选。以本企业在这笔交易中实际做的事为准。例如，由欧盟客户进口时，你可以选择自己的生产或销售环节。','Select every activity your business performs in this transaction. If your EU customer imports the goods, choose your own production or sales activities.'];
q.Q5.options.splice(3,0,
 o('distribute','采购成品包装或带包装商品后转售（含跨境销售）','Buy finished packaging or packed goods for resale, including cross-border sales'),
 o('fillOwn','本企业把商品装进包装','Fill the packaging ourselves'),
 o('fillThird','委托其他企业装填','Commission another business to fill it'),
 o('strip','在目的国拆除这件包装，使用、转售或重新包装其中的商品','Unpack the goods in the destination country for use, resale or repacking'),
 o('carry','使用这件包装集货或运货','Use this packaging to group or transport goods'),
 o('logisticsSvc','为客户提供仓储、打包、发运或运输服务','Provide warehousing, packing, dispatch or carriage for a client'),
 o('repSvc','受另一家企业授权代办合规或登记','Represent another business on compliance or registration'));
q.Q5.options.push(o('pending','其他业务，或有环节暂不确定','Other activities, or some details are still uncertain'));
q.Q2.options.splice(-2,0,o('unfinished','单独供应、仍需加工或装到包装上的材料或部件','Supply a material or part that still needs processing or fitting to a pack'));
q.Q8.options.find(v=>v.id==='feed').label=['饲料、饲料添加剂或药物饲料的接触包装','Contact packaging for feed, feed additives or medicated feed'];
q.Q8.options.splice(-2,0,o('otherContact','其他产品有接触要求，法定类别待核实','Another product has contact requirements; its legal category needs checking'));
q.Q10.options.find(v=>v.id==='sup').label=['特定一次性塑料制品（如行李包膜）','Specific single-use plastic formats, such as luggage wrap'];
q.Q3.hint=['填写这批包装第一次在欧盟供货的月份。尚未供货，可以填预计月份。','Enter the month this batch was first supplied in the EU. If supply is planned, enter the expected month.'];
q.B11.options.find(v=>v.id==='infant').label=['属于法规指定婴幼儿食品或特殊医学用途食品的接触敏感塑料包装','Contact-sensitive plastic packaging for the infant or special medical foods specified by the Regulation'];
q.clientScope=f('clientScope',['客户以自己的名称或商标委托你供应的是什么？','What does the client commission under its own name or trademark?'],['按这个包装单元和委托合同判断。','Check the order for this specific packaging unit.'],[
 o('pack','本企业向客户供应其委托生产的这件包装','We supply this packaging under the client’s commission'),o('goods','仅生产带包装产品，未确认该包装的供应关系','We make the packaged goods; the packaging supply relationship is unconfirmed'),unknown]);
q.clientMicro={...q.B4,id:'clientMicro',title:['委托这件包装的客户属于微型企业吗？','Is the client commissioning this packaging a micro-enterprise?'],hint:['按委托客户的规模判断。未取得客户确认，可选择暂不确定。','Use the commissioning client’s size. Choose Not sure yet if the client has not confirmed its status.']};
q.clientPlace=f('clientPlace',['委托客户与本企业设在同一个欧盟国家吗？','Is the commissioning client established in the same EU Member State as your business?'],['比较委托方与供应这件包装的本企业的设立地。','Compare the establishments of the commissioner and your packaging supply entity.'],[o('same','在同一个欧盟国家','In the same EU Member State'),o('different','不在同一个欧盟国家','Not in the same EU Member State'),unknown]);
q.B6user.options=[o('endUser','收货人自己使用（个人或企业）','For the recipient’s own use, as an individual or business'),...q.B6user.options.filter(o=>o.id==='resale'||o.id==='unknown')];
q.compositeShare=f('compositeShare',['塑料合计占整件复合包装重量的多少？','What share of this composite pack’s weight is plastic in total?'],['同一包装里的塑料合计计算。','Count all plastic in this packaging unit together.'],[o('below','低于 5%','Below 5%'),o('equal','恰好 5%','Exactly 5%'),o('above','高于 5%','Above 5%'),unknown]);
q.claimObject=f('claimObject',['对外声明是否写清了指哪件包装或哪个部件？','Does each claim identify the packaging or part it refers to?'],['也可以说明适用于本企业投放市场的全部包装。多项声明请逐项判断。','A claim can also cover all packaging you place on the market. Check each statement separately.'],[o('clear','每项都已明确说明','Yes, each claim identifies its scope'),o('unclear','有声明未写清，或范围有待核对','At least one claim has an unclear scope'),unknown]);
q.B25claims={...q.B25claims,optional:true,title:['声明涉及哪些属性？（选填）','Which properties are claimed? (optional)']};
q.Q2.options.find(v=>v.id==='material').label=['单独供应的物品，尚不清楚它能否独立作为包装','Supplied separately; uncertain whether the item functions as packaging on its own'];
q.drinkSubtype=f('drinkSubtype',['能确认这款饮料的法定分类吗？','Can you confirm the legal product category?'],['可按产品规格或商品编码确认。还不清楚时可直接继续。','Use the product specification or tariff classification, or continue with Not sure yet.'],[
 o('listedMilk','已确认属于欧盟列明的乳或乳制品','Milk or milk products confirmed as listed in Part XVI of Annex I to Regulation 1308/2013'),
 o('listedAnalogue','已确认乳替代饮料编码为 2202 99 11 或 2202 99 15','Dairy analogue confirmed under CN 2202 99 11 or 2202 99 15'),
 o('listedWine','属于第29(7)(b)至(d)条列明的葡萄酒、芳香葡萄酒或发酵饮料','A grapevine, aromatised wine or fermented product listed in Article 29(7)(b)–(d)'),
 o('other','已确认不属于上述类别','Confirmed outside the listed categories'),unknown]);
q.Q1.options.splice(0,0,o('supplied','已在欧盟市场供货','Already supplied on the EU market'),o('planned','计划进入欧盟市场，尚未首次供货','Planned EU supply; this batch has not yet been supplied'));
q.Q1.options.find(o=>o.id==='yes').label=['确定涉及欧盟，但批次进度不一或尚待确认','EU supply is confirmed, but batch status varies or is unconfirmed'];
q.Q1.options=q.Q1.options.map(option=>option.id==='unknown'?o('unknown','尚不确定是否会进入欧盟市场','Not sure whether it will enter the EU market'):option);
q.Q1.hint=['按这批包装填写，包括空包装、随商品交付或免费提供的包装，以及已知的下游供货。','Answer for this batch, including empty, filled or freely supplied packaging and known downstream supply.'];
q.Q8.options.splice(q.Q8.options.findIndex(x=>x.id==='otherContact'),0,o('hygiene','指定吸收性卫生用品或可重复使用月经杯的接触包装','Contact packaging for specified absorbent hygiene products or reusable menstrual cups'));
q.B21container.title=['本次填写的这件包装，是哪种饮料容器？','Which beverage container is the packaging unit being assessed?'];
q.B21container.hint=['只选这件包装本身。装着饮料瓶的外箱请选择“其他”。','Classify this unit itself. For an outer containing beverage bottles, choose Other.'];
q.B25claims.options=q.B25claims.options.map(o=>o.id==='unknown'?{...o,label:['部分声明类型尚不清楚','Some claim types are not yet known']}:o);
q.documentProgress=documentProgressField([]);
q.customMedical=f('customMedical',['这是为可配置医疗器械或医疗系统定制的运输包装吗？','Is this custom-made transport packaging for configurable medical devices or systems?'],['仅指用于工业和医疗环境的可配置器械或系统。一般医疗器械的运输箱不属于这一例外。','Only for configurable medical devices or systems used in industrial and healthcare environments. Ordinary medical-device shipping boxes do not qualify.'],[o('yes','符合上述全部条件','All of these conditions apply'),o('no','不符合','The conditions do not apply'),unknown]);
q.foamMaterial=f('foamMaterial',['这件容器或杯由哪种聚苯乙烯制成？','Which type of polystyrene is used for this item?'],['按材料规格填写。','Check the material specification.'],[o('eps','发泡聚苯乙烯（EPS）','Expanded polystyrene (EPS)'),o('xps','挤塑聚苯乙烯（XPS）','Extruded polystyrene (XPS)'),unknown]);
export const excludedDrinkCategory=k=>['listedMilk','listedAnalogue','listedWine','spirits2208'].includes(k);
export function customerRole(a){
 if(a.B2!=='customer'||a.Q4==='outside'||a.clientMicro==='regular')return null;
 if(a.clientScope!=='pack'||a.clientMicro!=='micro'||!countries.includes(a.Q4))return 'verify';
 return a.clientPlace==='same'?'manufacturer':a.clientPlace==='different'?'duties':'dutiesCheckPlace';
}
export const supplierHasManufacturerDuties=a=>['manufacturer','duties','dutiesCheckPlace'].includes(customerRole(a));
const has=(a,k,...ids)=>ids.some(v=>a[k]===v||Array.isArray(a[k])&&a[k].includes(v));
export const euImporter=a=>has(a,'Q5','import')&&countries.includes(a.Q4);
export const changeCapacity=a=>euImporter(a)||has(a,'Q5','resell','resellOnly');
export const confirmedMaker=a=>a.B2==='self'||customerRole(a)==='manufacturer'||a.B2==='own'&&(a.B4==='regular'||a.B4==='micro'&&['eu','outside'].includes(a.B5));
export const materialOnly=a=>has(a,'Q2','unfinished')||(has(a,'Q2','material','unknown'))&&['material','component'].includes(a.B1)&&!a.Q2.some(v=>!['material','unknown'].includes(v));
export const scopeEnd=a=>a.Q1==='outside'||has(a,'Q2','nonpack')||a.B1==='product'&&a.Q2?.length===1;
const firstSupply=o('first','本企业设在目的国，首次在当地供货','Our business is established here and first supplies the packaging locally');
const later=o('later','上游已在目的国供过这层包装，本企业后续供货或自用','It has already been supplied in the destination; we supply it onward or use it');
const direct=o('direct','本企业设在目的国以外，首次直接供给当地消费者或自用企业','From an establishment abroad, we first supply directly to local consumers or business end users');
const buyer=o('buyer','本企业设在目的国以外，首次供给当地买方转售','From an establishment abroad, we first supply a local buyer for resale');
const only=o('only','仅提供材料或服务，没有向下一方供应这件包装','We provide materials or services without supplying this unit onward');
// Ordinary answers can coexist on multiple-axis questions; these sentinel answers close a selection.
const exclusiveByQuestion={
 Q2:['material','unfinished','nonpack','unknown'], Q5:['unknown'], Q7:[], Q8:['none'], Q10:['none'],
 B3:['logistics','unknown'], B8services:['carrier'], B11:['none'], B12:[], B20:['none'],
 B25claims:[],B25media:['unknown'],serviceKinds:['unknown']
};
const incompatiblePairs={
 B3:[['modify','impactUnknown']], B11:[['immediate','outer']],
 B12:[['dine','takeaway'],['foamFood','foamDrink'],['foamFood','foamCup'],['foamDrink','foamCup'],...['foamFood','foamDrink','foamCup'].map(k=>['foam',k])]
};
function clashes(field,left,right){
 if(left===right)return false;
 const whole=exclusiveByQuestion[field.id]||['none','unknown'];
 return whole.includes(left)||whole.includes(right)||(incompatiblePairs[field.id]||[]).some(pair=>pair.includes(left)&&pair.includes(right));
}
export function partWeightConflict(parts,materials){
 if(!Array.isArray(parts)||!parts.length)return false;
 const high=parts.filter(p=>p?.share==='high').length;
 const hasOther=materials?.some(k=>!['plastic','unknown'].includes(k));
 return high>20||high===20&&(parts.length>20||hasOther)||materials?.length===1&&materials[0]==='plastic'&&parts.length<=20&&parts.every(p=>p?.share==='low');
}
function consistent(field,values){return !values.some((v,i)=>values.slice(i+1).some(w=>clashes(field,v,w)));}
export function toggle(field,prev,id,checked){
 if(!checked)return prev.filter(x=>x!==id);
 const values=[...prev.filter(v=>v!==id&&!clashes(field,v,id)),id];
 return field.options.filter(o=>values.includes(o.id)).map(o=>o.id);
}
const validDate=s=>{if(!/^\d{4}-\d\d-\d\d$/.test(s)||s<'1900-01-01'||s>'2100-12-31')return false;const d=new Date(s+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s;};
export function placementConflict(f,v){
 if(!['supplied','planned'].includes(f.marketStage)||!v)return false;
 const now=new Date(),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
 const bound=f.type==='month'?today.slice(0,7):today;
 const edge=f.type==='range'?(f.marketStage==='supplied'?v.end:v.start):v;
 return !!edge&&(f.marketStage==='supplied'?edge>bound:edge<bound);
}
export function valid(f,a){const v=a[f.id];if(placementConflict(f,v))return false;if(f.type==='country'||f.type==='establishment')return countries.includes(v)||v==='unknown'||f.type==='establishment'&&v==='outside';
 if(f.type==='month')return /^\d{4}-(0[1-9]|1[012])$/.test(v)&&v>='1900-01'&&v<='2100-12';
 if(f.type==='date')return validDate(v);if(f.type==='range')return validDate(v?.start)&&validDate(v?.end)&&v.start<=v.end;
 if(f.type==='percentOrUnknown')return v==='unknown'||(typeof v==='number'||typeof v==='string')&&String(v).trim()!==''&&Number.isFinite(Number(v))&&+v>=0&&+v<=100;
 if(f.type==='progress')return v!=null&&Object.keys(cleanProgress(f,v)).length>0;
 const ids=f.options.map(x=>x.id);
 if(f.type==='parts')return Array.isArray(v)&&v.length>0&&v.every(p=>ids.includes(p?.share))&&!partWeightConflict(v,f.materials||a.Q7);
 if(f.type==='multi')return Array.isArray(v)&&v.length>0&&new Set(v).size===v.length&&v.every(x=>ids.includes(x))&&consistent(f,v);
 return ids.includes(v);
}
export function valueText(f,a,lang){const v=a[f.id],n=lang==='en'?1:0;if(!valid(f,a))return '';
 if(f.type==='country'||f.type==='establishment')return v==='outside'?['欧盟以外','Outside the EU'][n]:countryName(v,lang);
 if(f.type==='range')return v.start+' – '+v.end;if(f.type==='percentOrUnknown')return v==='unknown'?['暂不清楚','Not sure yet'][n]:v+'%';if(['date','month'].includes(f.type))return v;
 if(f.type==='progress')return f.records.filter(r=>f.options.some(o=>o.id===v[r.id])).map(r=>r.label[n]+' · '+f.options.find(o=>o.id===v[r.id]).label[n]).join(' / ');
 if(f.type==='parts')return v.map((p,i)=>(p.name||['部件 ','Part '][n]+(i+1))+' · '+f.options.find(x=>x.id===p.share).label[n]).join(' / ');
 return f.options.filter(x=>Array.isArray(v)?v.includes(x.id):v===x.id).map(x=>x.label[n]).join(n?', ':'、');
}
export {q as fields};

const resolved=Symbol('resolved-checker-answers');
const dateFields={date:'whenDate',month:'whenMonth',period:'whenRange'};
const operationalUses=['sales','transport','group','ecom'];
const transportUses=['transport','group','ecom'];
const sensitiveUses=['food','drug','device','cosmetic','feed','hygiene'];
const annexFormats=['bundle','produce','dine','portion'];
const retailFormats=[...annexFormats,'hotel','bag','takeaway'];
export const foamFormats=['foamFood','foamDrink','foamCup'];
const supFormats=[...foamFormats,'wrap','chips','rings'];

function timeSpan(a,operation=false){
 if(operation){
  if(a.B24==='same')return timeSpan(a);
  if(a.B24==='date'&&valid(q.opDate,a))return [a.opDate,a.opDate];
  if(['period','multiple'].includes(a.B24)&&valid(q.opRange,a))return [a.opRange.start,a.opRange.end];
  return null;
 }
 if(a.precision==='date'&&valid(q.whenDate,a))return [a.whenDate,a.whenDate];
 if(a.precision==='month'&&valid(q.whenMonth,a)){
  const [y,m]=a.whenMonth.split('-').map(Number);
  return [a.whenMonth+'-01',new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)];
 }
 if(a.precision==='period'&&valid(q.whenRange,a))return [a.whenRange.start,a.whenRange.end];
 return null;
}
const singleYear=span=>span&&span[0].slice(0,4)===span[1].slice(0,4)?span[0].slice(0,4):null;
const present=(v)=>v!==undefined&&v!==null&&v!=='';

export function recordsFor(a){
 if(!a.Q1||!a.Q2?.length||scopeEnd(a))return [];
 if(materialOnly(a))return ['spec','evidence'];
 const role=(...ids)=>ids.some(id=>a.Q5?.includes(id));
 const supplier=role('supply','oemCustomer','oem')||a.B2==='customer';
 const produces=role('brand','make','selfMake','oemCustomer')||!!a.B2;
 const ids=supplier||produces?['spec','evidence']:[];
 const end=timeSpan(a)?.[1];
 if(end&&end<'2026-08-12')return ids;
 const eu=countries.includes(a.Q4);
 const change=changeCapacity(a)&&has(a,'B3','brand','modify');
 const liable=supplierHasManufacturerDuties(a)||a.B2==='self'||((a.B2==='own'||a.B2==='bothOwn'||change)&&(a.B4==='regular'||a.B4==='micro'&&a.B5==='outside'));
 if(liable)ids.push('spec','evidence');
 const possibleCustom=['yes','unknown'].includes(a.customMedical);
 if(liable&&!possibleCustom)ids.push('technical','declaration');
 if(!liable&&eu&&role('import')&&!possibleCustom)ids.push('access','copy');
 if(!liable&&!confirmedMaker(a)&&!euImporter(a)&&role('resell','resellOnly'))ids.push('distribution');
 if(role('mandate')&&has(a,'B26','manufacturer','epr','both'))ids.push('mandate');
 return [...new Set(ids)];
}

function certainFoodUse(a){
 return has(a,'B21container','bottle','metal')||has(a,'B14','permeable','soft','machine','sticker')||has(a,'B12','foamFood','foamDrink','foamCup');
}
function route(input,knownFood=false){
 const raw=upgradeAliases(input||{});
 const visible=[],a={},rawValues={};
 let group=0;
 function add(id,allowed,defaultValue){
  const field=q[id];
  const options=allowed?field.options.filter(o=>allowed.includes(o.id)):field.options;
  const block={...field,options,group};
  if(['whenDate','whenMonth','whenRange'].includes(id))block.marketStage=a.marketStage;
  if(id==='B9')block.materials=a.Q7;
  visible.push(block);
  let value=raw[id]??defaultValue;
  if(id==='B13value'&&!present(value)&&raw.B13pct==='unknown')value='unknown';
  if(block.type==='multi'&&Array.isArray(value)){
   value=[...new Set(value)].filter(v=>options.some(o=>o.id===v));
   if(!value.length||!consistent(block,value))return;
  }
  if(!present(value))return;
  if(block.type==='single'&&!options.some(o=>o.id===value))return;
  rawValues[id]=value;
  if(valid(block,{[id]:value}))a[id]=value;
 }
 function put(id,v){if(present(v))a[id]=v;}
 function end(){
   if(!knownFood&&a.Q8&&!has(a,'Q8','food')&&certainFoodUse(a))return route(input,true);
   const records=recordsFor(a);
   if(records.length){
    const field={...documentProgressField(records),group};
    visible.push(field);
    const progress=cleanProgress(field,raw.documentProgress);
    if(Object.keys(progress).length)rawValues.documentProgress=a.documentProgress=progress;
   }
   return {visible,a,rawValues};
 }
 function placement(){
  add('Q3',undefined,raw.whenDate?'date':'month');if(!a.Q3)return;
  put('precision',a.Q3);if(dateFields[a.precision])add(dateFields[a.precision]);
 }
 function site(){if(!visible.some(f=>f.id==='Q4'))add('Q4');}
 function destination(){if(!visible.some(f=>f.id==='Q1dest'))add('Q1dest');}
 function percent(){
  add('compositeShare');
  if(a.compositeShare)put('B13pct',a.compositeShare==='unknown'?'unknown':'known');
  if(raw.compositeWeightConflict&&a.compositeShare==='unknown'){put('compositeWeightConflict',true);rawValues.compositeWeightConflict=true;}
 }
 function operationDate(){
  if(visible.some(f=>f.id==='B24'))return;
  const options=q.B24.options.filter(o=>o.id!=='same'||timeSpan(a)).map(o=>o.id);
  add('B24',options);if(a.B24==='date')add('opDate');
  if(has(a,'B24','period','multiple'))add('opRange');
 }
 function annual(target,outlet){
  if(!target&&!outlet)return;
  const p=timeSpan(a),op=timeSpan(a,true),year=singleYear(op);
  const reuseTargetInPeriod=target&&year&&op[1]>='2030-01-01';
  const takeawayInPeriod=outlet&&year&&op[1]>='2028-02-12';
  if(!reuseTargetInPeriod&&!takeawayInPeriod)return;
  const initial=has(a,'B4','micro','regular');
  const reuse=initial&&singleYear(p)===year&&(a.B24==='same'||(p[0]===p[1]&&p[0]===op[0]&&p[0]===op[1]));
  if(reuse)put('opMicro',a.B4);
  else add('opMicro');
  if(reuseTargetInPeriod&&a.opMicro==='micro'&&countries.includes(a.Q1dest))add('B23');
 }

 add('Q1');
 if(a.Q1==='outside')return end();
 if(['supplied','planned'].includes(a.Q1)){put('marketStage',a.Q1);put('Q1','yes');}
 add('Q2');if(has(a,'Q2','nonpack'))return end();
 if(has(a,'Q2','material','unknown'))add('B1');
 if(scopeEnd(a)||materialOnly(a))return end();
 group=1;
 const allowedActivities=q.Q5.options.filter(o=>!legacyActivities.includes(o.id)&&o.id!=='unknown'||raw.Q5?.includes(o.id)).map(o=>o.id);
 add('Q5',allowedActivities);if(!a.Q5)return end();
 const selection=a.Q5;
 const explicit=raw.activityChecklist===true||selection.some(k=>[...handlingActivities,'distribute','logisticsSvc','repSvc','pending'].includes(k));
 if(explicit)rawValues.activityChecklist=true;
 const completeActivities=explicit&&!has(a,'Q5','pending','unknown');
 if(selection.includes('production'))add('B2');
 if(selection.includes('service'))add('serviceKinds');
 const flexibleResale=selection.includes('resell')&&!selection.includes('alter')&&!selection.includes('production')&&
  (!selection.includes('service')||a.serviceKinds?.every(k=>k==='mandate'));
 if(flexibleResale)add('resellHandling');
 const roleKeys={distribute:'resell',fillOwn:'operate',fillThird:'operate',strip:'operate',carry:'operate',logisticsSvc:'fulfil',repSvc:'mandate',pending:'unknown'};
 const roles=[...new Set(selection.filter(k=>k!=='production'&&k!=='service').map(k=>roleKeys[k]||k))];
 if(selection.includes('production'))roles.push(({own:'brand',customer:'oemCustomer',self:'selfMake'})[a.B2]||'make');
 if(selection.includes('service')){
  const serviceKinds=a.serviceKinds||['unknown'];
  if(serviceKinds.includes('unknown'))roles.push('serviceUnknown');
  else roles.push(...serviceKinds);
 }
 const role=(...keys)=>keys.some(k=>roles.includes(k)),allRoles=(...keys)=>roles.every(k=>keys.includes(k));
 const servicesOnly=allRoles('fulfil','mandate','serviceUnknown'),emptySupplier=allRoles('supply');
 const unchanged=a.resellHandling==='unchanged'||completeActivities&&selection.includes('distribute')&&!selection.some(k=>['fillOwn','fillThird','strip','alter','production','logisticsSvc'].includes(k));
 put('Q5',roles);
 if(!servicesOnly)placement();
 if(role('fulfil')){
  add('B8services');
  const services=a.B8services||[];
  if(services.includes('unknown')||services.filter(k=>['warehouse','pack','address','dispatch'].includes(k)).length>=2)add('B8owner');
 }
 if(role('mandate'))add('B26');
 const handsOn=role('fulfil')&&has(a,'B8services','warehouse','pack','dispatch','unknown');
 const canPack=role('fulfil')&&has(a,'B8services','pack','unknown');
 if(servicesOnly){
  put('Q6','only');
  if(role('mandate'))site();
  if(role('mandate')&&has(a,'B26','epr','both','unclear','unknown')||handsOn)destination();
 }else{
  if(!allRoles('operate')){site();destination();}
  else destination();
  if(role('alter')||a.resellHandling==='handled')add('B3');
  // A later modification can fall under Article 21 only in the relevant capacity.
  const placedThrough=timeSpan(a)?.[1];
  const commissioned=has(a,'B2','own','bothOwn')&&(!placedThrough||placedThrough>='2026-08-12');
  const subsequentChange=role('import','resell')&&a.B3&&!has(a,'B3','logistics');
  if(commissioned||subsequentChange){
   add('B4');
   if(has(a,'B4','micro','unknown'))add('B5',q.B5.options.filter(o=>o.id!=='same'||a.Q4!=='outside').map(o=>o.id));
  }
  if(a.B2==='customer'&&a.Q4&&a.Q4!=='outside'&&(!placedThrough||placedThrough>='2026-08-12')){
   add('clientScope');
   if(a.clientScope==='pack'){add('clientMicro');if(a.clientMicro==='micro'&&countries.includes(a.Q4))add('clientPlace');}
  }
  if(!allRoles('operate','fulfil','mandate','serviceUnknown')){
   const local=countries.includes(a.Q4)&&a.Q4===a.Q1dest;
   const cross=a.Q4==='outside'||countries.includes(a.Q4)&&countries.includes(a.Q1dest)&&!local;
   const options=[...(cross?[]:[firstSupply]),...(local?[]:[direct,buyer]),later,...(role('resell','import')?[]:[only]),unknown];
   // Q6 options depend on the legal entity and the Member State.
   const block={...q.Q6,group,options};visible.push(block);
   if(options.some(o=>o.id===raw.Q6))rawValues.Q6=a.Q6=raw.Q6;
   if(emptySupplier)put('B6shape','empty');
   else if(has(a,'Q6','first','direct','buyer','unknown'))add('B6shape',a.B1==='unknown'?undefined:['empty','filled','unknown']);
   if(has(a,'Q6','first','unknown')&&!local&&a.B6shape!=='material')add('B6user');
  }else put('Q6','only');
 }
 const possibleUnpack=!emptySupplier&&!unchanged&&(handsOn||role('import','resell','alter','operate','make','selfMake','oem','oemCustomer','unknown')||a.B6shape==='filled'||has(a,'Q6','later','unknown'));
 if(possibleUnpack){
  if(selection.includes('strip'))put('unpack','yes');
  else if(completeActivities&&!handsOn)put('unpack','no');
  else add('unpack');
  if(has(a,'unpack','yes','unknown'))site();
  if(a.unpack==='yes'){add('B7use');add('B7prior');}
 }
 else if(unchanged||emptySupplier)put('unpack','no');

 const eligibleFilling=has(a,'Q2',...operationalUses)&&!emptySupplier&&!unchanged&&(!servicesOnly||canPack);
 const eligibleTransport=has(a,'Q2',...transportUses)&&!emptySupplier&&(!servicesOnly||handsOn);
 let transportTarget=false;
 function operations(){
  if(eligibleFilling){
   if(selection.includes('fillOwn')){
    put('B16','yes');
    if(selection.includes('fillThird'))put('sharedFilling',true);
   }
   else if(selection.includes('fillThird'))put('B16','contractor');
   else if(completeActivities&&!canPack)put('B16','no');
   else add('B16');
  }else if(emptySupplier||unchanged)put('B16','no');
  if(has(a,'Q2','sales')&&has(a,'Q2','ecom')&&eligibleFilling&&has(a,'B16','yes','contractor','unknown'))add('B17');
  if(!eligibleTransport)return;
  if(selection.includes('carry'))put('transportUser','yes');
  else if(completeActivities&&!handsOn)put('transportUser','no');
  else add('transportUser');
  if(!has(a,'transportUser','yes','unknown'))return;
  add('B18',q.B18.options.filter(o=>o.id!=='cardboard'||!a.Q7?.length||has(a,'Q7','paper','unknown')).map(o=>o.id));
  const alsoTransport=a.B18==='groupBox'&&has(a,'Q2','transport','ecom');
  if(alsoTransport)put('groupAlsoTransport',true);
  if(a.B18&&(!has(a,'B18','cardboard','groupBox')||alsoTransport)){
   add('B19');if(a.B19&&a.B19!=='outside'){if(has(a,'B11','danger')&&a.B11scope==='all')put('B20',['danger']);
    else {
     const materialContactPossible=!a.Q8||has(a,'Q8','food','feed','unknown')||has(a,'Q8','infant')&&a.infantContact!=='no';
     const dangerPossible=(!a.Q8||has(a,'Q8','danger','unknown'))&&(!a.B11||has(a,'B11','unknown','danger'));
     const options=q.B20.options.filter(option=>{
      if(option.id==='danger')return dangerPossible;
      if(option.id==='foodFlex')return materialContactPossible&&!has(a,'B18','pallet','groupBox');
      return true;
     });
     add('B20',options.map(o=>o.id));
    }}
  }
  transportTarget=a.B18==='groupBox'||!!a.B18&&a.B18!=='cardboard'&&a.B19!=='outside'&&!has(a,'B20','machine','foodFlex','danger');
 }
 if(servicesOnly){
  group=3;operations();
  if(transportTarget||has(a,'B16','yes','contractor','unknown')){operationDate();annual(transportTarget,false);}
  return end();
 }

 group=2;add('Q7');add('Q8');
 if(knownFood&&a.Q8){visible.at(-1).foodFromFormat=true;put('foodFromFormat',true);put('Q8',[...new Set([...a.Q8.filter(k=>k!=='none'),'food'])]);}
 if(has(a,'Q8','infant'))add('infantContact');add('Q9');
 if(has(a,'Q2','transport','ecom')&&has(a,'Q8','device')&&(has(a,'Q5','import','make','selfMake','brand','resell','oemCustomer')||supplierHasManufacturerDuties(a)))add('customMedical');
 const material=(...keys)=>has(a,'Q7',...keys),use=(...keys)=>has(a,'Q8',...keys);
 const allKnown=!!a.Q7?.length&&!material('unknown'),noPlastic=allKnown&&!material('plastic');
 const isPlasticOnly=allKnown&&a.Q7.length===1&&material('plastic');
 const art7=material('plastic');
 let deepPlastic=false;
 if(art7){
  add('B9');deepPlastic=a.B9?.some(p=>p.share!=='low');
 }

 group=3;
 const scenarios=q.Q10.options.map(o=>o.id).filter(k=>k!=='sup'||!noPlastic&&a.Q9!=='system');
 add('Q10',scenarios);
 if(has(a,'Q10','retail','sup')){
  const choices=['other','unknown',...(has(a,'Q10','retail')?retailFormats:[]),...(has(a,'Q10','sup')?supFormats:[])];
  if(raw.B12?.includes('foam')&&has(a,'Q10','sup'))choices.push('foam');
  add('B12',choices.filter(k=>k!=='bag'||!noPlastic));
  if(has(a,'B12',...foamFormats,'foam'))add('foamMaterial');
 }
 const disposable=a.Q9!=='system',annex=disposable&&has(a,'B12',...annexFormats);
 if(annex){
  if(noPlastic)put('B13build','noPlastic');else if(isPlasticOnly)put('B13build','pure');else {const knownMaterials=a.Q7||[];const multiple=knownMaterials.some(k=>!['plastic','unknown'].includes(k));add('B13build',q.B13build.options.filter(o=>!(o.id==='pure'&&multiple)&&!(o.id==='noPlastic'&&material('plastic'))).map(o=>o.id));}
  if(a.B13build==='composite')percent();
 }
 const possibleAnnex=annex&&a.B13build!=='noPlastic'&&a.compositeShare!=='below';
 if(possibleAnnex&&has(a,'B12','bundle'))add('B13purpose');
 if(has(a,'B12','bag')&&disposable)add('B13wall');
 if(has(a,'Q10','tea'))add('B14');
 if(has(a,'B12','takeaway')){
  if(emptySupplier)put('B15','supplier');else add('B15');
 }

 let drinkCandidate=false;
 if(has(a,'Q10','beverage')){
  if(a.Q9==='system')put('B21container','reuse');
  else if(a.Q9==='once'&&noPlastic&&!material('steel','aluminium','other'))put('B21container','other');
  else{
   const opts=q.B21container.options.filter(o=>!(a.Q9==='once'&&o.id==='reuse')&&!(noPlastic&&o.id==='bottle')&&!(allKnown&&!material('steel','aluminium','other')&&o.id==='metal'));
   add('B21container',opts.map(o=>o.id));
  }
  if(a.B21container==='bottle')put('B10bottle','yes');
  if(has(a,'B21container','metal','other','reuse'))put('B10bottle','no');
  if(a.B21container==='unknown')put('B10bottle','unknown');
  const deposit=has(a,'B21container','bottle','metal','unknown');
  if(deposit)add('B21size');
  if(!emptySupplier)add('finalDrink');else put('finalDrink','no');
  const potentialSeller=has(a,'finalDrink','yes','unknown');
  if(potentialSeller)operationDate();
  const activity=timeSpan(a,true);
  const targetPossible=potentialSeller&&(!activity||activity[1]>='2030-01-01');
  if(targetPossible||deposit&&a.B21size!=='large')add('B21beverage');
  if(has(a,'B21beverage','milk','wine')){
   add('drinkSubtype',a.B21beverage==='milk'?['listedMilk',...(targetPossible?['listedAnalogue']:[]),'other','unknown']:['listedWine','other','unknown']);
   if(a.drinkSubtype?.startsWith('listed'))put('B21beverage',a.drinkSubtype);
  }
  if(a.B21beverage==='spirits'){add('B21code');if(a.B21code==='yes')put('B21beverage','spirits2208');}
  if(targetPossible&&a.finalDrink==='yes'&&a.B21beverage&&!excludedDrinkCategory(a.B21beverage))add('B21perishable');
  drinkCandidate=targetPossible&&a.finalDrink==='yes'&&!excludedDrinkCategory(a.B21beverage)&&a.B21perishable!=='yes';
 }
 // Concrete food and beverage formats determine which exceptions can be selected.
 if(deepPlastic){
  const broad=use('unknown')||!a.Q8;
  const scoped=['compost','none','unknown'];
  if(broad||use('drug'))scoped.push('immediate','outer','medSupply');
  if(broad||use('device'))scoped.push('device');
  if(broad||use('danger'))scoped.push('danger');
  if(broad||use('infant')&&a.infantContact!=='no')scoped.push('infant');
  if(broad||use('food')||use('infant')&&a.infantContact!=='no')scoped.push('foodRisk');
  add('B11',scoped);
  if(a.B11?.some(k=>!['none','unknown'].includes(k))){
   const covered=a.B9.filter(part=>part.share!=='low');
   if(covered.length>1||covered.some(part=>part.share==='unmeasured'))add('B11scope');
   else put('B11scope','all');
  }
 }
 operations();
 if(deepPlastic&&!(a.B11scope==='all'&&a.B11?.some(k=>!['unknown','none'].includes(k)))){
  if(!a.B10bottle){
   if(a.Q9==='system'||a.Q10&&!has(a,'Q10','beverage','unknown'))put('B10bottle','no');
   else add('B10bottle');
  }
  if(a.B10bottle!=='yes'&&(use(...sensitiveUses)||use('infant')&&a.infantContact==='yes'))add('B10poly',isPlasticOnly?['pet','other','unknown']:undefined);
 }
 const outlet=has(a,'B15','outlet','unknown');
 if(transportTarget||drinkCandidate||outlet||has(a,'B16','yes','contractor','unknown')){
  operationDate();
  if(drinkCandidate&&singleYear(timeSpan(a,true))&&timeSpan(a,true)[0]>='2030-01-01')add('B22');
  annual(transportTarget||drinkCandidate&&a.B22!=='small',outlet);
 }
 if(has(a,'Q10','claims')){add('claimObject');add('B25claims');}
 return end();
}

export function active(raw){return route(raw).visible;}
export function normalized(raw){
 if(raw?.[resolved])return raw;
 const {a}=route(raw);
 if(Array.isArray(a.Q2))a.Q2=q.Q2.options.map(o=>o.id).filter(k=>a.Q2.includes(k));
 if(has(a,'Q8','infant')&&a.infantContact==='yes'||has(a,'B11','infant','foodRisk'))a.Q8=[...new Set([...(a.Q8||[]).filter(k=>k!=='none'),'food'])];
 if(has(a,'B20','danger')&&has(a,'Q7','plastic')&&a.B9?.some(part=>part.share!=='low')){
  a.B11=[...new Set([...(a.B11||[]).filter(k=>k!=='none'),'danger'])];
  a.B11scope='all';
 }
 if(a.Q5?.includes('resellOnly'))a.Q5=a.Q5.map(k=>k==='resellOnly'?'resell':k);
 if(a.B11?.includes('other'))a.B11=[...new Set(a.B11.map(k=>k==='other'?'unknown':k))];
 if(has(a,'Q10','claims')&&Array.isArray(raw.B25media))a.B25media=raw.B25media.filter(k=>q.B25media.options.some(o=>o.id===k));
 Object.defineProperty(a,resolved,{value:true});
 return a;
}
export function prune(raw){
 const {rawValues}=route(raw);
 const media=raw.B25media;
 for(const key of Object.keys(raw))if(!Object.hasOwn(rawValues,key))delete raw[key];
 Object.assign(raw,rawValues);
 if(has(raw,'Q10','claims')&&Array.isArray(media))raw.B25media=media.filter(k=>q.B25media.options.some(o=>o.id===k));
}
// Reconstruct only facts explicitly recorded in the old questionnaire. Contradictory old
// combinations are reopened rather than silently awarding a role or exemption.
function upgradeAliases(previous={}){
 const a={...previous};
 if(['business','consumer'].includes(a.B6user))a.B6user='endUser';
 if(!a.claimObject&&a.B25scope)a.claimObject=['unit','part','all'].includes(a.B25scope)?'clear':a.B25scope==='unknown'?'unknown':'unclear';
 if(!a.compositeShare&&(present(a.B13value)||a.B13pct==='unknown')){
  const n=Number(a.B13value);
  const hasNumber=present(a.B13value)&&a.B13value!=='unknown'&&Number.isFinite(n);
  a.compositeWeightConflict=hasNumber&&(n===0||n===100);
  a.compositeShare=!hasNumber||n<=0||n>=100?'unknown':n<5?'below':n>5?'above':'equal';
 }
 if(Array.isArray(a.Q5)){
  const legacy=a.Q5;
  const production=legacy.filter(k=>['make','oem','brand','selfMake','oemCustomer'].includes(k));
  const services=legacy.filter(k=>['fulfil','mandate'].includes(k));
  if(production.length||services.length||legacy.includes('resellOnly')){
   a.Q5=[...new Set(legacy.map(k=>production.includes(k)?'production':services.includes(k)?'service':k==='resellOnly'?'resell':k))];
   if(production.length===1&&!a.B2)a.B2=({selfMake:'self',oemCustomer:'customer',brand:'own'})[production[0]];
   if(services.length)a.serviceKinds=services;
   if(legacy.includes('resellOnly')&&legacy.length===1)a.resellHandling='unchanged';
  }
 }
 if(Array.isArray(a.B9))a.B9=a.B9.map(p=>p?.share==='unclassified'?{...p,share:'unmeasured'}:p);
 if(a.B1==='component')a.B1='material';
 if(a.B2==='bothOwn')a.B2='own';
 if(a.B2==='bothCustomer')a.B2='customer';
 if(a.B2==='unbranded')a.B2='unknown';
 if(a.Q3==='actual'||a.Q3==='planned')a.Q3=a.precision;
 if(a.B24==='multiple')a.B24='period';
 if(a.B21beverage==='spirits2208'){a.B21beverage='spirits';a.B21code='yes';}
 if(a.B21beverage==='perishable'){a.B21beverage='unknown';a.B21perishable='yes';}
 if(Array.isArray(a.B11)&&a.B11.includes('other'))a.B11=[...new Set(a.B11.map(k=>k==='other'?'unknown':k))];
 return a;
}
export function migrateV28Answers(previous={}){
 const a=upgradeAliases(previous);
 if(previous.B21beverage==='milk')delete a.B21beverage; // The old label also covered other perishable drinks.
 if(has(previous,'Q8','infant')&&has(previous,'Q8','food'))a.infantContact='yes';
 if(has(previous,'Q8','feed')){
  a.Q8=[...new Set(previous.Q8.filter(x=>x!=='feed').concat('unknown'))];
 }
 if(has(previous,'Q2','material')&&previous.Q2.length>1)delete a.Q2;
 return a;
}
export function migrateV35Answers(previous={}){
 const a=upgradeAliases(previous), selected=new Set(a.Q5||[]);
 const openHandling=active(a).some(f=>['unpack','B16','transportUser','resellHandling'].includes(f.id)&&!valid(f,a));
 if(has(a,'Q2','material')&&a.B1==='material')a.Q2=['unfinished'];
 if(has(a,'Q8','feed'))a.Q8=[...new Set(a.Q8.map(k=>k==='feed'?'otherContact':k))];
 if(selected.delete('service')){
  for(const k of a.serviceKinds||['unknown'])selected.add(({fulfil:'logisticsSvc',mandate:'repSvc'})[k]||'pending');
 }
 if(selected.delete('resell'))selected.add('distribute');
 const handled=selected.delete('operate')||a.resellHandling==='handled';
 if(a.B16==='yes')selected.add('fillOwn');
 if(a.B16==='contractor')selected.add('fillThird');
 if(a.unpack==='yes')selected.add('strip');
 if(a.transportUser==='yes')selected.add('carry');
 if(a.B3?.some(k=>['brand','modify','impactUnknown'].includes(k)))selected.add('alter');
 if(openHandling||handled&&!handlingActivities.some(k=>selected.has(k))&&!selected.has('alter')||
    ['unpack','B16','transportUser','resellHandling'].some(k=>a[k]==='unknown')||
    selected.has('distribute')&&!a.resellHandling&&!a.Q5?.includes('production')&&!selected.has('alter'))selected.add('pending');
 if(selected.has('unknown')&&selected.size>1){selected.delete('unknown');selected.add('pending');}
 if(a.Q5)a.Q5=[...selected];
 if(selected.size&&!selected.has('unknown'))a.activityChecklist=true;
 if(a.microBasis==='same'&&!a.opMicro&&['regular','micro'].includes(a.B4))a.opMicro=a.B4;
 if(a.Q3==null&&a.whenDate)a.Q3='date';
 prune(a);
 return a;
}
export function migrateReviewedAnswers(previous){
 const a={...previous};
 if(a.B13pct==='unknown')a.B13value='unknown';
 if(Array.isArray(a.Q5)){
  // Old OEM/self-manufacture choices did not specify whose name was used.
  a.Q5=[...a.Q5];
  if(a.Q5.includes('oem')&&has(a,'B2','customer'))a.Q5=a.Q5.map(k=>k==='oem'?'oemCustomer':k);
  if(a.Q5.includes('make')&&a.B2==='self')a.Q5=a.Q5.map(k=>k==='make'?'selfMake':k);
  if(a.Q5.includes('brand')&&a.B2&&a.B2!=='own')a.commissionReview=[...a.Q5].sort().join('|');
 }
 if(a.B18&&!a.transportUser)a.transportUser='unknown';
 // Recover formerly explicit answers when new selection filters are more precise.
 if(a.Q10?.includes('beverage')&&a.B10bottle==='yes'&&!a.B21container)a.B21container='bottle';
 return a;
}
