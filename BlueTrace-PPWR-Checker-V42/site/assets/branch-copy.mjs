// Bilingual wording for conditional questions in the BlueTrace PPWR checker.
const option = (id, zh, en) => ({ id, label: [zh, en] });
const unknown = option('unknown', '暂不确定', 'Not sure yet');
const none = option('none', '以上均不涉及', 'None of these');
const question = (title, hint, options, type = 'single') => ({ title, hint, options, type });

export const microHelp = {
  title: ['什么是微型企业？', 'What is a micro-enterprise?'],
  sections: [
    { title: ['判断标准', 'Size thresholds'], body: ['全年折算用工人数少于 10 人，且年营业额或年度资产负债表总额至少一项不超过 200 万欧元。涉及伙伴或关联企业时，应按规定合计数据。', 'The business has fewer than 10 annual work units and either annual turnover or an annual balance sheet total of no more than €2 million. Include the relevant figures for partner and linked enterprises.'] },
    { title: ['用工人数', 'Staff headcount'], body: ['全年全职工作的一人计为 1 个年度工作单位。兼职、季节性工作或工作不足一年按比例折算。参与经营的所有者兼管理人员也计入。', 'A person working full time for the full year counts as one annual work unit. Part-time, seasonal and part-year work count proportionally. Include owner-managers who work in the business.'] },
    { title: ['财务和企业关系', 'Financial figures and ownership'], body: ['一般采用最近已批准会计期的全年数据。营业额扣除增值税及其他间接税。独立企业使用自身数据。伙伴企业一般按股本或表决权比例中较高者计入，直接或间接关联企业通常全额计入。已合并的数据只计算一次。', 'Use the latest approved annual accounts. Exclude VAT and other indirect taxes from turnover. Autonomous enterprises use their own figures. Generally, include partner enterprises proportionally using the higher of the equity and voting-rights shares, and linked enterprises in full. Count consolidated figures only once.'] },
    { title: ['新设企业与规模变化', 'New businesses and changes in size'], body: ['新设企业尚无已批准报表时，使用本财年的善意估算。因正常经营变化跨过规模门槛，一般须连续两个会计期才改变资格。股权或控制关系变化时应单独核实。', 'New enterprises without approved accounts use a good-faith estimate for the financial year. Changes in headcount or financial thresholds through ordinary growth or decline generally need to persist for two consecutive accounting periods before status changes. Check changes in ownership or control separately.'] },
    { title: ['示例', 'Example'], body: ['一家独立企业有 8 个年度工作单位，年营业额 230 万欧元，年度资产总额 170 万欧元。其人数和资产符合规模门槛。人数恰好 10 时不满足人数条件，金额恰好 200 万欧元满足对应的财务条件。', 'An autonomous enterprise has 8 annual work units, turnover of €2.3 million and a balance sheet total of €1.7 million. It meets the headcount and balance sheet thresholds. Exactly 10 annual work units falls outside the headcount threshold. Exactly €2 million meets the corresponding financial threshold.'] },
  ],
  ref: 'Commission Recommendation 2003/361/EC · Annex, Articles 2–6',
  url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32003H0361',
};

export const branchCopy = {
  B1: question(['你交付的物品将怎样使用？', 'How will the item you supply be used?'],
    ['按交付时的状态选择。例如，纸板可继续加工成纸箱，已经成形的纸箱可直接用于包装。', 'Consider the item as supplied. Board can be converted into a box, while a finished box may already serve as packaging.'], [
      option('material', '需进一步加工成包装，或作为部件装到包装上', 'Needs further conversion into packaging or is fitted to a packaging unit as a part'),
      option('pack', '交付时已能独立盛装、保护、搬运、交付或展示产品', 'It can already contain, protect, handle, deliver or present a product as a packaging unit'),
      option('product', '仅作为商品或商品的组成部分，没有包装功能', 'It is the product or part of the product and has no packaging function'), unknown,
    ]),
  B2: question(['这件包装或带包装产品是谁生产或委托生产的？', 'Who made or commissioned this packaging or packaged product?'],
    ['有委托时，按以自己名称或商标委托的一方选择。双方标识都出现时，查看实际委托合同。','For commissioned work, identify who placed the order under their own name or trademark. If both names appear, check the commissioning agreement.'],[
      option('self','本企业自行生产，没有其他企业以其名义委托','We manufacture it independently, without another business commissioning under its name'),
      option('own','本企业以自己的名称或商标委托生产','We commission production under our name or trademark'),
      option('customer','其他企业以其名称或商标委托本企业生产','Another business commissions our work under its name or trademark'),
      option('unknown','其他安排，或还不能确认','Another arrangement or not yet known')
    ]),
  B3: question(['你用谁的品牌投放包装，或对已投放的包装做了什么改动？', 'Whose brand did you use to place the pack on the market, or what did you change after placement?'],
    ['可多选。请分别考虑投放时使用的品牌，以及投放后进行的改动。', 'Select all that apply. Adding a shipping label and placing packaging on the market under your own name are distinct activities.'], [
      option('brand', '以本企业的名称或商标投放包装', 'Placed it on the market under our own name or trademark'),
      option('modify', '改动已投放包装的材料、结构、用途或标识，可能影响其符合 PPWR 要求', 'Changed the materials, design, use or markings of a pack already on the market in a way that could affect PPWR compliance'),
      option('logistics', '只作一般物流处理，未作上述变更', 'Only routine logistics handling'),
      option('impactUnknown', '改动了已投放的包装，尚不清楚是否影响其符合 PPWR 要求', 'Changed packaging already on the market; the effect on PPWR compliance is unclear'), unknown,
    ], 'multi'),
  B4: question(['这笔业务中，你的企业属于微型企业吗？', 'Does your business qualify as a micro-enterprise for this transaction?'],
    ['企业规模和包装供应商所在地，会影响谁承担制造商义务。','Your business size and the packaging supplier’s location can affect who is responsible for manufacturer obligations.'], [
      option('micro', '已核实，符合条件', 'Verified and qualifies'),
      option('regular', '已核实，不符合条件', 'Verified and does not qualify'), unknown,
    ]),
  B5: question(['向该企业供应包装的企业设在哪里？', 'Where is the business supplying the packaging established?'],
    ['按包装供应企业的设立地选择。仓储和发货地点可与企业设立地不同。', 'Use the packaging supplier’s place of establishment. Its warehouse or dispatch location may differ.'], [
      option('same', '与该企业在同一欧盟成员国', 'In the same EU Member State as the business being assessed'),
      option('eu', '在另一个欧盟成员国', 'In another EU Member State'),
      option('outside', '在欧盟以外', 'Outside the EU'), unknown,
    ]),
  B6shape: question(['首次交给目的国客户的是什么？', 'What was first supplied to the customer in the destination country?'],
    ['按所选包装和这笔交易填写。', 'Answer for the selected packaging and transaction.'], [
      option('empty', '空包装', 'Empty packaging'), option('filled', '带包装产品', 'A packaged product'),
      option('material', '仅包装材料或部件', 'Packaging materials or components only'), unknown,
    ]),
  B6user: question(['客户收到商品后，会自用还是转售？', 'Will the customer use the product or resell it?'],
    ['企业也可以是最终用户，例如购买设备供自己使用的工厂。', 'A business can be an end user, such as a factory buying equipment for its own use.'], [
      option('consumer', '消费者自用', 'A consumer uses it'),
      option('business', '企业自用，不按原样转售', 'A business uses it and does not resell it as supplied'),
      option('resale', '按收到时的形式继续供应', 'It is supplied onward in the form received'), unknown,
    ]),
  B7use: question(['本企业在当地拆掉包装后，商品去了哪里？', 'What happens to the goods after your business unpacks them locally?'],
    ['请按这次拆包后的实际处理方式选择。', 'Choose what happens after this unpacking operation.'], [
      option('resell', '拆掉这层包装后直接转售商品，没有换新包装', 'We sell the goods onward after removing this layer, without repacking them'),
      option('repack', '换上新包装后继续销售', 'We repackage and sell the goods'),
      option('own', '本企业自用或消耗', 'We use or consume the goods ourselves'),
      option('other', '其他去向', 'Another destination or use'), unknown,
    ]),
  B7prior: question(['拆包前，这件包装最早由谁供给当地市场？', 'Who first supplied this packaging in the country before unpacking?'],
    ['可参考前序订单、收货记录及供货方设立地。', 'Check earlier orders, receipt records and the supplier’s country of establishment.'], [
      option('local', '本地上游企业供货', 'A local upstream business'),
      option('direct', '境外上游直接供给当地最终用户', 'A supplier abroad supplied a local end user directly'),
      option('intermediary', '境外上游供给当地中间商', 'A supplier abroad supplied a local intermediary'), unknown,
    ]),
  B8services: question(['你为其他企业提供哪些服务？', 'Which services do you provide for other businesses?'],
    ['按这份合同勾选。', 'Select all the services you provide under the arrangement.'], [
      option('warehouse', '仓储', 'Warehousing'), option('pack', '包装', 'Packaging'),
      option('address', '写址或粘贴收件地址', 'Addressing parcels'), option('dispatch', '发运', 'Dispatching'),
      option('carrier', '仅提供邮政、包裹递送或货运服务', 'Postal, parcel delivery or freight services only'), unknown,
    ], 'multi'),
  B8owner: question(['这些货物归谁所有？', 'Who owns these goods?'],
    ['按提供上述服务期间的货权选择。', 'Consider ownership while the services are being provided.'], [
      option('own', '本企业', 'Our business'), option('other', '其他企业或个人', 'Another business or person'), unknown,
    ]),
  B9: question(['这个塑料部件占整件空包装重量的多少？', 'What share of the empty packaging unit’s weight does this plastic part represent?'],
    ['分别看每个部件，如瓶盖或塑料窗。分母是整个空包装单元的重量，不含商品。恰好 5%，或整件空包装就是一个塑料部件，选“达到或超过 5%”。', 'Consider each part, such as a cap or window. Divide its weight by the weight of the whole empty packaging unit, excluding the product. Choose “5% or more” for exactly 5% or when one plastic part makes up the whole empty pack.'], [
      option('low', '低于 5%', 'Less than 5%'), option('high', '达到或超过 5%', '5% or more'),
      option('unmeasured', '不清楚，或还没确认部件', 'Unknown share or component not yet identified'),
    ]),
  B10bottle: question(['这是一只一次性塑料饮料瓶吗？', 'Is this a single-use plastic beverage bottle?'],
    ['按盛装饮料的瓶体及其预期使用方式判断。', 'Consider the beverage container and how it is intended to be used.'], [
      option('yes', '是', 'Yes'), option('no', '否', 'No'), unknown,
    ]),
  B10poly: question(['这件包装的主要成分是什么？', 'What is the main material of the packaging unit?'],
    ['请查看整件包装的材料规格。例如，瓶盖使用 PET，并不能单独说明整件包装以 PET 为主。', 'Use the material specification for the whole packaging unit. A PET component alone does not establish PET as the main material.'], [
      option('pet', '主要成分是 PET 塑料', 'PET is the main material'),
      option('other', '主要成分是其他塑料', 'Another plastic is the main material'),
      option('nonPlastic', '主要成分是其他材料，另含塑料部件', 'The main material is non-plastic and there are plastic parts'),
      option('unknown', '尚未确认材料规格', 'Material specifications are unconfirmed'),
    ]),
  B11: question(['关于这一层包装，有哪些特殊用途？', 'Which of these facts can you confirm for this packaging unit?'],
    ['按这件包装的实际用途和已有依据选择。可多选。', 'Select all that apply based on the specific use and evidence available.'], [
      option('immediate', '是人用药或兽药的直接包装', 'It is the immediate packaging of a human or veterinary medicine'),
      option('outer', '是为保持药品质量所必需的外包装', 'It is outer packaging necessary to preserve medicinal product quality'),
      option('medSupply', '是为符合药品质量标准所需的药品生产物料或组件包装', 'It packages supplies or components used to make medicines, where needed to meet medicinal quality standards'),
      option('device', '属于医疗器械或体外诊断器械的接触敏感包装', 'It is contact-sensitive packaging for a medical or in vitro diagnostic device'),
      option('infant', '直接接触法规指定的婴幼儿食品或特殊医学用途食品', 'It directly contacts specified infant, young-child or medical-purpose foods'),
      option('compost', '有资料证明属于可堆肥塑料包装', 'We have supporting evidence that this plastic packaging is compostable'),
      option('danger', '已确认这层包装按欧盟危险货物内陆运输规则（2008/68/EC）使用', 'This packaging is used for dangerous-goods carriage covered by Directive 2008/68/EC'),
      option('foodRisk', '有依据表明规定比例的再生塑料会危及健康并使其无法满足食品接触要求', 'Evidence shows that the required recycled content would pose a health risk and prevent compliance with food-contact rules'),
      none, unknown,
    ], 'multi'),
  B12: question(['具体用在哪个场景？', 'Which specific use applies?'],
    ['按这笔业务选择。同一包装版本既用于堂食也用于外带时，分开识别。', 'Select all uses in this transaction. Assess on-premises service and takeaway sales of the same model separately.'], [
      option('bundle', '售点用来方便或鼓励一次购买多件商品的组合包装', 'Point-of-sale grouping intended to enable or encourage buying several products together'),
      option('produce', '低于 1.5 kg 的预包装未加工鲜果蔬', 'Pre-packed, unprocessed fresh fruit or vegetables weighing less than 1.5 kg'),
      option('dine', '餐饮场所现场装填并在场内消费', 'Food or drink filled and consumed on hospitality premises'),
      option('portion', '餐饮用单份调味品、酱料、糖或奶精等', 'Single portions of condiments, sauces, sugar or creamer in hospitality'),
      option('hotel', '住宿场所单次预订用洗护、卫生或化妆用品包装', 'Cosmetic, hygiene or toiletry packs for a single accommodation booking'),
      option('bag', '销售点提供的塑料购物袋', 'Plastic carrier bags supplied at the point of sale'),
      option('takeaway', '即食食品或冷热饮外带', 'Takeaway ready-prepared food or hot or cold drinks'),
      option('foamFood','EPS／XPS 即食食品容器（通常从中直接食用，无需再加工。餐盘、袋和裹包除外）','EPS/XPS container for food intended for immediate consumption, typically eaten from it without further preparation, excluding plates, packets and wrappers'),
      option('foamDrink','EPS／XPS 饮料容器及其盖（饮料杯另选）','EPS/XPS beverage container and its cap or lid, excluding drinking cups'),
      option('foamCup','EPS／XPS 饮料杯及其盖','EPS/XPS drinking cup and its cover or lid'),
      option('foam', '发泡或挤塑聚苯乙烯的特定餐饮容器、饮料杯或其盖子', 'Specified food and beverage containers, cups or lids made of expanded or extruded polystyrene'),
      option('wrap', '机场或火车站的行李收缩膜', 'Shrink wrap for luggage at airports or rail stations'),
      option('chips', '用于运输保护的塑料散装缓冲颗粒', 'Loose-fill plastic cushioning chips used in transport'),
      option('rings', '用于组合包装的塑料环', 'Plastic multipack rings used for grouped packaging'),
      option('other', '其他具体用途', 'Another use'), unknown,
    ], 'multi'),
  B13build: question(['这件包装本身由什么材料构成？', 'How is this packaging format constructed?'],
    ['针对前面选中的具体包装形式填写。例如，用于组合商品的收缩膜可单独判断。', 'Assess the specific format selected above, such as shrink wrap used to group products.'], [
      option('pure', '整件只有塑料', 'Plastic only'), option('composite', '含塑料，有多种材料且不能手工分开', 'Contains plastic and other materials that cannot be separated by hand'),
      option('parts', '含塑料，各种材料均可手工分开', 'Contains plastic and all different materials separate by hand'),
      option('mixed', '含塑料，一部分材料能手工分开，另一部分不能', 'Contains plastic, with both separable and inseparable materials'), option('noPlastic', '不含塑料', 'Contains no plastic'), unknown,
    ]),
  B13wall: question(['购物袋的袋壁厚度是多少？', 'What is the wall thickness of the carrier bag?'],
    ['可查包装规格中的单层厚度，单位为微米（μm）。', 'Check the single-wall thickness in the specifications, in micrometres (μm).'], [
      option('thin', '低于 15 μm', 'Less than 15 μm'), option('light', '15 μm 至不足 50 μm', 'At least 15 μm and less than 50 μm'),
      option('thick', '50 μm 或以上', '50 μm or more'), unknown,
    ]),
  B13purpose: question(['这层组合包装是商品搬运所必需的吗？', 'Is this grouping necessary for handling the goods?'],
    ['按这件组合包装的实际用途选择。', 'Choose the purpose of this grouped packaging.'], [
      option('promo', '否，主要用来方便或鼓励多件购买', 'No, it mainly makes or encourages a multi-buy purchase'),
      option('handling', '是，搬运这些商品必须使用', 'Necessary for handling the goods'), unknown,
    ]),
  B13pct: question(['知道复合包装中塑料所占的重量比例吗？', 'Is the share of plastic by weight in the composite packaging known?'],
    ['按所识别的复合包装形式本身计算。', 'Use the weight of the composite format being assessed.'], [
      option('known', '知道，可填写百分比', 'Yes, enter the percentage'), option('unknown', '尚未掌握数据', 'Data not yet available'),
    ]),
  B14: question(['你提供的是哪一种？', 'Which item do you supply?'],
    ['按直接使用的饮料袋、单份单元或标签选择。', 'Identify the beverage bag, single-serve unit or label itself.'], [
      option('permeable', '可渗透的饮料袋（如茶包），与内容物一起使用并丢弃', 'A permeable tea, coffee or other beverage bag used and discarded with its contents'),
      option('soft', '其他使用后为软质、随内容物一起丢弃的单份饮料包装', 'Another single-serve unit that is soft after use and discarded with its contents'),
      option('machine', '其他机器用、不可渗透且随内容物丢弃的单份饮料包装', 'Another non-permeable machine single-serve unit discarded with its contents'),
      option('sticker', '直接贴在果蔬上的粘贴标签', 'A sticky label attached directly to fruit or vegetables'),
      option('outer', '仅是上述产品的普通外包装', 'Only the ordinary outer packaging of these items'), unknown,
    ]),
  B15: question(['谁在有人服务的销售点装入即食餐饮并直接交给顾客？', 'Who fills and supplies the takeaway food or drink at the staffed point of sale?'],
    ['考虑由哪家企业经营销售点，以及食品是否还需进一步制作。', 'Consider who operates the outlet and whether the food needs further preparation.'], [
      option('outlet', '本企业经营的门店', 'An outlet operated by our business'),
      option('supplier', '客户经营门店，本企业只供包装或产品', 'Our customer operates the outlet and we only supply packaging or products'),
      option('other', '食品仍需进一步制作，或不属于上述售卖方式', 'The food needs further preparation or this sales format does not apply'), unknown,
    ]),
  B16: question(['谁把商品装进这一层包装？', 'Who fills this packaging unit?'],
    ['按实际装填方选择。', 'Identify the business that physically fills the packaging.'], [
      option('yes', '本企业', 'Our business'), option('contractor', '本企业委托的工厂、仓库或服务商', 'A factory, warehouse or service provider engaged by our business'),
      option('no', '客户或其他企业自行安排', 'The customer or another business acting independently'), unknown,
    ]),
  B17: question(['寄送时还会加一层外包装吗？', 'Is an outer package added for delivery?'],
    ['例如彩盒可以直接贴单寄送，也可以装进单独的快递箱。', 'For example, a retail carton may ship with a delivery label or inside a separate parcel box.'], [
      option('direct', '直接用销售包装寄出', 'The sales packaging ships on its own'), option('outer', '另加快递箱或快递袋', 'A separate box or mailer is added'),
      option('both', '两种方式都有，分别识别', 'Both routes are used and can be assessed separately'), unknown,
    ]),
  B18: question(['运输或配送时用的是什么包装？', 'Which packaging format is used for transport or distribution?'],
    ['按本次识别的包装单元选择。例如托盘和固定货物的缠绕膜可以分别识别。', 'Choose the unit under assessment. A pallet and its stabilising wrap can be assessed separately.'], [
      option('cardboard', '纸板箱', 'Cardboard box'),
      option('pallet', '托盘或托盘延伸件', 'Pallet or pallet extension'),
      option('wrap', '固定托盘货物的缠绕膜或捆带', 'Wrap or straps used to stabilise palletised goods'),
      option('listed', '其他用于运输的周转箱、筐、托盘盒、桶、罐或中型散装容器（不含纸板箱和下项组合箱）', 'Other transport boxes, crates, trays, pails, drums, canisters or IBCs, excluding cardboard boxes and the grouped boxes below'),
      option('groupBox', '用于库存或配送单元的非纸板组合箱', 'Non-cardboard grouping box used to form a stock or distribution unit'),
      option('other', '其他包装形式', 'Another packaging format'), unknown,
    ]),
  B19: question(['这件包装用在哪段运输？', 'Which transport leg uses this packaging?'],
    ['若同一批货经历多段运输，请按本次需要识别的一段填写。', 'If goods travel in several legs, select the leg being assessed.'], [
      option('sites', '欧盟内本企业、关联或伙伴企业的场址之间', 'Between sites of our business or linked or partner enterprises in the EU'),
      option('b2b', '同一成员国内交给其他经营者（上项场址间运输除外）', 'To another operator in the same Member State outside the site-to-site case above'),
      option('eu', '其他欧盟境内运输', 'Another transport leg within the EU'),
      option('border', '从欧盟外运入或从欧盟运出', 'A transport leg into or out of the EU'), option('outside', '全程在欧盟以外', 'Entirely outside the EU'), unknown,
    ]),
  B20: question(['这件运输包装是否用于以下情况？', 'Do any of these transport uses apply?'],
    ['按运输包装的实际设计和盛装用途选择。', 'Select the actual design and use of the transport packaging.'], [
      option('machine', '按订购方特殊要求为大型机械、设备或大宗货物专门设计', 'Custom-designed for large machinery, equipment or commodities to the ordering operator’s specific needs'),
      option('foodFlex', '柔性运输包装直接接触食品、饲料或食品配料', 'Flexible transport packaging in direct contact with food, feed or food ingredients'),
      option('danger', '这段运输已确认适用欧盟危险货物内陆运输规则（2008/68/EC）', 'This leg is covered by the EU inland dangerous-goods transport rules (2008/68/EC)'), none, unknown,
    ], 'multi'),
  B21beverage: question(['这件包装里装的是什么饮料？', 'Which beverage does the packaging contain?'],
    ['按实际产品选择。具体品类或商品编码可随后核实。', 'Choose the product supplied. Its precise category or commodity code can be verified later.'], [
      option('ordinary', '水、软饮或啤酒', 'Water, soft drinks or beer'),
      option('wine', '葡萄酒、芳香葡萄酒或其他发酵饮料', 'Wine, aromatised wine or another fermented drink'),
      option('spirits', '烈酒', 'Spirits'), option('milk', '乳品、特定乳替代品或高度易腐饮料', 'Dairy products, specified dairy alternatives or highly perishable beverages'),
      option('other', '其他饮料', 'Another beverage'), unknown,
    ]),
  B21container: question(['这种饮料用什么容器？', 'Which container holds the beverage?'],
    ['选择实际交付饮料的容器。', 'Select the container in which the beverage is supplied.'], [
      option('bottle', '一次性塑料瓶', 'Single-use plastic bottle'), option('metal', '一次性金属饮料容器', 'Single-use metal beverage container'),
      option('other', '其他一次性容器', 'Another single-use container'), option('reuse', '可重复使用容器', 'Reusable container'), unknown,
    ]),
  B21size: question(['单个饮料容器的容量是多少？', 'What is the capacity of each beverage container?'],
    ['按单个瓶或罐的容量填写。', 'Use the capacity of one bottle or container.'], [
      option('small', '不足 0.1 L', 'Under 0.1 L'), option('standard', '0.1 L 至 3 L（含 3 L）', '0.1 L to 3 L inclusive'),
      option('large', '超过 3 L', 'Over 3 L'), unknown,
    ]),
  B22: question(['这一年度，你的销售面积是多少？', 'What is your sales area for the year assessed?'],
    ['涉及电商业务时，按规定计入相关仓储和发运面积。', 'For e-commerce, include relevant storage and dispatch areas as required.'], [
      option('small', '不超过 100 平方米（含 100）', '100 m² or less'), option('large', '超过 100 平方米', 'Over 100 m²'), unknown,
    ]),
  B23: question(['这一日历年，企业在该成员国提供的全部包装共重多少？', 'How much packaging did the business supply in this Member State in that calendar year?'],
    ['汇总该企业在这个国家全年提供的全部包装。', 'Include all packaging supplied by this business in this Member State over the calendar year.'], [
      option('atMost1000', '不超过 1,000 kg（含 1,000）', '1,000 kg or less'), option('over1000', '超过 1,000 kg', 'Over 1,000 kg'),
      option('unknown', '全年总量尚未确定', 'Annual total not yet known'),
    ]),
  B24: question(['这次装填、运输使用或销售发生在什么时候？', 'When does this filling, transport use or sale take place?'],
    ['经营活动时间可能与这批包装首次在欧盟供货的时间不同。', 'The operating date may differ from the date the packaging was first supplied in the EU.'], [
      option('same', '与已填首次投放时间相同', 'Same as the first placement time entered'),
      option('date', '另填实际或预计日期', 'Enter a separate actual or planned date'),
      option('period', '另填起止期间（可涵盖多个日期）', 'Enter a different date range, including several dates'),
      unknown,
    ]),
  B25claims: question(['你对外作了哪些包装环境声明？', 'Which environmental claims do you make about the packaging?'],
    ['可多选。按标签、商品页或宣传材料上的实际表述填写。', 'Select all claims actually made on labels, product pages or promotional material.'], [
      option('recycle', '可回收', 'Recyclable'), option('recycled', '含再生材料', 'Contains recycled material'), option('reuse', '可重复使用', 'Reusable'),
      option('compost', '可堆肥', 'Compostable'), option('other', '其他声明', 'Another claim'), unknown,
    ], 'multi'),
  B25scope: question(['这项声明指的是哪一部分？', 'What does the claim cover?'],
    ['如已选择多项声明，只有范围相同时才选同一对象。', 'If you selected several claims, choose a common scope only if it applies to each one.'], [
      option('unit', '整件包装', 'The whole packaging unit'), option('part', '具体部件', 'A specific component'),
      option('all','本企业投放市场的全部包装','All packaging placed on the market by our business'), option('range', '本企业某类包装的整体情况', 'A range of our packaging'), option('unstated', '声明未注明对象', 'The claim does not specify its scope'),option('different','各项声明涉及的对象不同','Different claims cover different things'), unknown,
    ]),
  B25media: question(['声明出现在哪里？', 'Where does the claim appear?'],
    ['可多选。', 'Select all that apply.'], [
      option('label', '包装或标签', 'Packaging or label'), option('web', '商品页或官网', 'Product page or company website'),
      option('advert', '广告或其他渠道', 'Advertising or another channel'), unknown,
    ], 'multi'),
  B26: question(['谁给你书面授权？文件写明要办理哪些事？', 'Who gave you the written mandate and what tasks does it cover?'],
    ['请按授权文件写明的企业、事项和适用国家选择。', 'Check the principal, tasks and countries named in the mandate.'], [
      option('manufacturer', '仅代制造商办理包装合规事项', 'Manufacturer packaging-compliance mandate only'),
      option('epr', '仅代生产者办理目的国包装回收责任（EPR）事项', 'Producer EPR mandate for the destination country only'),
      option('both', '两类事项都已书面授权', 'Both mandates are in writing'), option('unclear', '已查过，没有明确的书面授权范围', 'We checked and found no clear written mandate'), unknown,
    ]),
};
