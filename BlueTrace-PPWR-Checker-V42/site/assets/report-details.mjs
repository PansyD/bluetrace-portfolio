// Display context and suggested working records. All classifications and legal conditions come from assess().
import { questions, valid, answerText } from './screening.mjs';

const profile = (fields, zh, en) => ({fields: fields.split(' '), evidence: [zh,en]});
const scope = profile('market item', '物品及用途说明、包装照片、目的市场与供货记录', 'Item description and photos, intended use, destination and supply records');
const roles = profile('activities site micro route', '交易主体信息、委托或供货协议、带品牌标识的包装样稿', 'Trading entities, commissioning or supply agreements, and branded packaging artwork');
const substances = profile('type materials', '部件清单、材料与涂层规格、注明所涵盖物质及部件的声明或检测资料', 'Component list, material and coating specifications, and declarations or test evidence identifying the substances and parts covered');
const recycling = profile('type materials special', '部件清单、材料规格、连接或拆分方式、分选及回收依据', 'Component and material specifications, joining or separation method, and sorting and recycling evidence');
const reduction = profile('type materials', '尺寸与重量、保护需求、结构方案及验证记录', 'Dimensions and weights, protection needs, design alternatives and validation records');
const epr = profile('country site route type', '目的国供货流程、交易凭证、当地生产者登记或授权资料', 'Destination supply flow, transaction records, and local producer registration or representation records');
const distribution = profile('activities site route', '经营者身份、包装标识、随附文件、交易记录', 'Operator identities, packaging markings, accompanying documents and supply records');
const formats = profile('formats materials composite use', '包装形式与用途、产品照片、材料组成及适用例外的依据', 'Packaging format and use, photographs, material composition and supporting evidence for any exception');
const reuseTargets = profile('type transport transportFormat formats reuseSize reuseMass', '包装形式和使用路线、年度使用量、再用系统及相关例外依据', 'Packaging formats and routes, annual use, re-use system records and evidence for any exception');
const takeaway = profile('formats outlet', '门店经营主体与规模、外带服务流程、售点告知与价格记录', 'Outlet operator and size, takeaway service procedures, customer notices and pricing records');
const byArticle = {
  2:scope, 3:roles, 5:substances, 6:recycling,
  7:profile('materials plastic special','各塑料部件的材质、重量、用途和再生料来源记录','Plastic material, weight, use and recycled-content sourcing records for each part'),
  9:profile('formats materials country','包装形式、堆肥性能资料、目的国收集与处理要求','Format, compostability evidence, and destination collection and treatment specifications'),
  10:reduction, 11:profile('use type placement','包装设计规格、周转记录、再用系统及整备流程','Design specifications, rotation records, re-use system and reconditioning procedures'),
  12:profile('type use formats country','标签样稿、材料组成、制造或进口日期及批次记录','Label artwork, material composition, manufacture or import dates and batch records'),
  14:profile('formats type materials','环境声称原文、覆盖范围、计算依据和验证资料','Claim wording, coverage, calculations and supporting evidence'),
  15:profile('activities site micro use','包装识别信息、技术文件、适用的符合性评估记录与欧盟符合性声明','Packaging identification, technical file, relevant conformity assessment records and EU declaration of conformity'),
  16:profile('activities materials','材料或部件规格、供应商声明、对应包装版本','Material or component specifications, supplier declarations and corresponding packaging version'),
  18:distribution, 19:distribution, 20:distribution, 21:roles,
  24:profile('fill type use','填充时的尺寸、产品与包装体积、填充物及保护需求记录','Dimensions at filling, product and packaging volumes, void fillers and protection requirements'),
  25:formats, 29:reuseTargets, 32:takeaway, 33:takeaway, 44:epr, 45:epr,
  50:profile('formats type country','饮料与容器规格、容量、目的国押金系统及标识资料','Beverage and container specifications, volume, local deposit scheme and marking information'),
  67:formats, 70:reduction, 71:profile('placement date market','首次供货凭证、交付记录、相关批次及包装版本','First supply evidence, delivery records, batch and packaging version')
};
const food = profile('special materials', '食品接触用途说明、接触层与涂层规格、覆盖该包装的 PFAS 声明或检测资料', 'Food-contact use, contact-layer and coating specifications, and PFAS declarations or test evidence covering this packaging');
const exact = {
 'Art. 5(5)–(6)':food, 'Art. 5(5)':food,
 'Art. 5–7, 12':profile('special type', '产品用途、实际接触部位及材料规格','Product use, contact surfaces and material specifications'),
 'Art. 15–16, 38–39, 44 · Annex VII':profile('evidence activities', '本次回答列出的缺项、对应包装版本和资料来源','Outstanding records identified above, with the packaging version and evidence source'),
 'Art. 29(6)–(14), 30–31':profile('formats drinkArea reuseSize reuseMass','饮料类别、销售面积、年度供货数量、再用系统记录','Beverage categories, sales area, annual volumes supplied and re-use system records'),
 'Art. 3(1)(36), 29(10)':profile('formats drinkArea','营业面积测算、场地资料及相应年度记录','Sales area calculation, premises details and records for the year'),
 'Art. 29(13)(a)–(b)':profile('country reuseSize reuseMass','规模证明、该成员国当年全部包装重量及供货明细','Size evidence, total annual packaging weight and supply records for the Member State'),
 'Art. 29(13), 33(4)':profile('outlet reuseSize','门店与经营主体的规模记录、所属年度及集团关系资料','Outlet and operator size, reference year and group structure'),
 'Art. 29(4)(a)':profile('transport transportFormat special','运输分类、货物属性及包装规格','Transport classification, goods description and packaging specification'),
 'Art. 29(4)(b)–(c)':profile('transport transportFormat transportException','运输凭证、货物与包装规格、用途说明','Shipping records, goods and packaging specifications, and intended use')
};
const field = new Map(questions.map(q => [q.id,q]));
export function displayedAnswer(id, answers, lang) {
 const q=field.get(id);
 return q && q.when(answers) && valid(q,answers) ? answerText(q,answers,lang) : '';
}
export function taskDetails(row,answers,lang) {
 const index=lang==='en'?1:0;
 const item=exact[row.ref] || byArticle[row.article] || scope;
 let ids=item.fields;
 if (row.ref==='Art. 3, 15, 38–39') {
   ids=questions.filter(q=>q.when(answers)&&[answers[q.id]].flat().includes('unknown')).map(q=>q.id);
 }
 if (row.group==='check') {
   const uncertain=['market','item','placement'].filter(id=>answers[id]==='unknown');
   ids=[...new Set([...ids,...uncertain])];
 }
 const facts=ids.map(id=>({label:field.get(id).title[index],value:displayedAnswer(id,answers,lang)})).filter(x=>x.value);
 const placement=displayedAnswer('date',answers,lang) || displayedAnswer('placement',answers,lang);
 let timing='';
 if(row.basis==='operation') {
   const activity=answers.operationWhen==='same' ? placement : displayedAnswer('operationDate',answers,lang)||displayedAnswer('operationWhen',answers,lang);
   if(activity) timing=[`本次填充、使用或供货时间为 ${activity}。`,`Reported filling, use or supply time: ${activity}.`][index];
 } else if(row.basis==='placement' && placement) {
   timing=[`本次首次投放时间为 ${placement}。`,`Reported first EU placement: ${placement}.`][index];
 } else if(row.ref==='Art. 5(5)–(6)') {
   timing=['食品接触包装的这项限值自 2026 年 8 月 12 日起适用。','These food-contact packaging limits apply from 12 August 2026.'][index];
 }
 const evidence=row.ref==='Art. 3, 15, 38–39'
   ? ['对应待确认项的供货、包装或用途记录','Supply, packaging or use records for the outstanding answers'][index] : item.evidence[index];
 return {facts,timing,evidence:row.missingEvidence?.map(label=>label[index]).join(index?' · ':'、') || evidence};
}

// Short action prompts. The expanded text preserves the rule's exact qualifications.
const nextByArticle = {
 2:['核对这件物品的用途，以及它将在哪个市场提供。','Confirm what the item is used for and where it is supplied.'],
 3:['理清这笔交易的参与方、委托关系和实际供货路径。','Identify the parties, commissioning arrangements and supply route.'],
 5:['按部件核对材料组成，并把相关物质资料与包装版本对应。','Match material composition and substance records to each component and packaging version.'],
 6:['逐项核对材料、部件以及适用于这件包装的条件。','Review the materials, components and conditions that apply to this packaging unit.'],
 7:['按塑料部件整理材质、用途、重量和适用的计算口径。','Classify each plastic part by material, use and weight, then check the calculation basis.'],
 9:['确认包装的具体形式、堆肥性能和目的国要求。','Verify the packaging format, compostability and destination requirements.'],
 10:['记录保护产品所需的尺寸、结构和材料用量。','Document the dimensions, construction and material needed to protect the product.'],
 11:['把设计用途与实际周转、回收和整备安排对应起来。','Match the intended design to the arrangements for return, reconditioning and further rotations.'],
 12:['先确认包装用途，再核对标签样稿、适用时间与过渡条件。','Check the use of the pack, label artwork, applicable dates and transitional conditions.'],
 14:['将声称的具体内容与覆盖该包装的证据对应起来。','Match the exact claim to evidence covering the packaging concerned.'],
 15:['把责任主体、适用文件和对应的包装版本核对清楚。','Match the responsible entity and relevant documents to the packaging version.'],
 16:['整理能覆盖所供材料或部件的规格和证明资料。','Collect specifications and supporting records for the supplied components or materials.'],
 18:['确认欧盟进口主体，以及本次进口对应的包装文件。','Identify the EU importer and the documentation covering this shipment.'],
 19:['核对这批包装的标识、经营者信息及目的国登记情况。','Check markings, operator details and registration in the destination country.'],
 20:['确认第三方实际提供哪些履约服务、如何处理这件包装。','Check which fulfilment services are provided and how the packaging is handled.'],
 21:['核实谁重新贴牌或改动了包装，并记录改动前后的版本。','Identify the party that rebranded or modified the packaging and record both versions.'],
 24:['按实际填充的包装层级记录尺寸、产品体积和所需空间。','Record the packaging layer being filled, dimensions, product volume and necessary space.'],
 25:['将实际销售或使用方式与附件 V 所列的具体情形逐项核对。','Match the actual sale or use to the specific format listed in Annex V.'],
 29:['按实际业务、目的国和活动年度核对这项再用条件。','Check this re-use condition against the activity, destination and year concerned.'],
 32:['确认谁在门店向顾客提供外带食品或饮料。','Identify the outlet operator supplying takeaway food or drinks.'],
 33:['核对门店经营主体、规模和提供再用包装的安排。','Check the outlet operator, business size and the arrangements for offering reusable packaging.'],
 44:['按这笔交易确认谁在目的国首次供货或拆包。','Establish who first supplies or unpacks the packaging in the destination country.'],
 45:['按设立地和销售路径核查目的国的授权与登记安排。','Check destination representation and registration against establishment and sales route.'],
 50:['结合饮料类型、容器容量和目的国制度核对。','Check the beverage type and container volume against the destination scheme.'],
 67:['核实容器、材质和用途是否属于相关指令所列情形。','Check the container, material and use against the formats listed in the relevant directive.'],
 70:['保留说明包装重量、体积及保护需要的记录。','Keep records explaining packaging weight, volume and protection needs.'],
 71:['将第一笔欧盟供货的日期与对应的交易凭证关联。','Link the date of first EU supply to evidence of that transaction.']
};
const nextByRef = {
 'Art. 3(1)(13), 15, 21, 38–39 · Annex VII–VIII':['结合委托关系和商标使用方式，确认谁负责符合性评估和声明。','Use the commissioning and branding arrangements to identify who assesses conformity and issues the declaration.'],
 'Art. 15(3)–(6), (11), 39':['核对包装识别信息、制造商联系方式，以及对应版本的声明和保存期限。','Check the packaging identifier, manufacturer contact details, corresponding declaration and retention period.'],
 'Art. 5(5)–(6)':['确认食品接触部位、材料及涂层，再核查覆盖该包装的 PFAS 资料。','Identify the food-contact surfaces, materials and coatings, then check the PFAS evidence for this pack.'],
 'Art. 5(1), (4), (6), (8), 70(3)':['收集能覆盖各部件的铅、镉、汞和六价铬资料。','Collect evidence for lead, cadmium, mercury and hexavalent chromium covering the components.'],
 'Art. 6 · Annex II':['记录各部件如何连接、能否分离，以及它们对分选和回收的影响。','Document how components are joined and separated and how they affect sorting and recycling.'],
 'Art. 6(2)(b), (5), (9)–(11)':['分别核对分类收集和分选条件，以及规模化回收的判断依据。','Check separate collection and sorting conditions alongside the evidence for recycling at scale.'],
 'Art. 6(3), (10)–(11) · Annex II':['查看这件包装的设计等级及适用例外。','Check the design grade and any relevant exception for this pack.'],
 'Art. 7(5)(b)':['用整个包装单元的重量核算该塑料部件的占比。','Calculate the plastic part’s weight as a share of the whole packaging unit.'],
 'Art. 7(1)–(6) · Annex II':['按所选塑料类别核对再生料比例、计算范围及起算条件。','Review the target, calculation scope and start conditions for the selected plastic category.'],
 'Art. 15–16, 38–39, 44 · Annex VII':['把尚缺的资料对应到具体包装版本，逐项记录来源和覆盖范围。','Match the outstanding records to this pack version and identify their source and coverage.'],
 'Art. 3, 15, 38–39':['回看选择了「暂不确定」的回答，补充事实后可重新识别。','Review the answers marked “Not sure yet” and update the screening when the facts are available.'],
 'Art. 12, 44–45':['确认最终供货的成员国，再核对当地办理要求。','Identify the destination Member State before checking national procedures.'],
 'Art. 12(12)':['用制造或进口日期及批次判断库存是否符合过渡条件。','Use the manufacture or import date and batch to check whether stock qualifies for the transition.'],
 'Art. 29(13), 33(4)':['核对两处规模回答是否对应同一法律实体和同一年度。','Check whether the two size answers refer to the same legal entity and year.']
};
export const taskPrompt = (row,lang) => (nextByRef[row.ref] || nextByArticle[row.article] || row.action)[lang==='en'?1:0];
