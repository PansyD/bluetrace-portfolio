// Evaluate active branch answers for one packaging unit and destination.
// Pass inclusive ISO date bounds to classify fixed placement milestones.
const law = 'https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng';
const euStates = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '));
const guidance = 'https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng';
const bilingual = (zh, en) => [zh, en];
const asList = value => Array.isArray(value) ? value : value ? [value] : [];

export function supplementary(a = {}, { placementStart, placementEnd } = {}) {
  const rows = [];
  function add(group, title, action, ref, article, link = law + '#art_' + article) {
    rows.push({ group, title, action, ref, article, link });
  }
  function atPlacement(start) {
    if (placementEnd && placementEnd < start) return 'future';
    if (placementStart && placementStart >= start) return 'action';
    return 'check';
  }
  const services = asList(a.B8services);
  if (services.length) {
    const count = ['warehouse', 'pack', 'address', 'dispatch'].filter(s => services.includes(s)).length;
    const excluded = a.B8owner === 'own' || (services.includes('carrier') && !count) || (count < 2 && !services.includes('unknown'));
    const ambiguous = services.includes('carrier') && count > 0;
    if (ambiguous || !excluded && (count < 2 || a.B8owner !== 'other')) {
      add('check', bilingual('核实服务范围和货权', 'Confirm the services and ownership'),
        bilingual('对照合同，确定是否为他人提供仓储、包装、写址和发运中的至少两项。单纯邮政、包裹递送或货运服务另行判断。', 'Use the contract to confirm ownership and which of the four qualifying services you offer. Isolate postal, parcel delivery and freight-only services.'),
        'Article 3(2) · Regulation (EU) 2019/1020, Article 3(11)', 3, 'https://eur-lex.europa.eu/eli/reg/2019/1020/oj/eng#art_3');
    } else if (excluded) {
      add('scope', bilingual('这项服务未满足履约服务商的识别条件', 'This service does not meet the fulfilment-provider test'),
        bilingual('按所填服务和货权，这项业务未同时满足为他人提供至少两项规定服务的条件。另按实际进口、销售或装填活动判断相应责任。', 'The reported ownership or services do not meet the test for at least two qualifying services without ownership. Assess any separate import, sale or filling activity.'),
        'Article 3(2) · Regulation (EU) 2019/1020, Article 3(11)', 3, 'https://eur-lex.europa.eu/eli/reg/2019/1020/oj/eng#art_3');
    } else {
      add('action', bilingual('核对仓储和发运条件', 'Check storage and dispatch conditions'),
        bilingual('你为他人提供至少两项规定服务。检查仓储、包装、写址和发运条件，确保操作不影响包装满足第 5 至 12 条的适用要求。若生产者向欧盟消费者供货，签约时还应尽力核验其登记及自我声明资料。', 'You identified at least two qualifying services for goods owned by others. Check that handling preserves conformity with applicable Articles 5–12. For producers offering goods to EU consumers, make best efforts at contracting to verify registration and self-certification information.'),
        'Articles 20 and 45(4), (7)–(8)', 20);
    }
  }

  if (a.B26) {
    const manufacturer = ['both', 'manufacturer'].includes(a.B26);
    const epr = ['both', 'epr'].includes(a.B26);
    if (manufacturer) {
      const euBase = euStates.has(a.Q4);
      add(euBase ? 'scope' : 'check', bilingual('确认制造商授权代表的资格与职责', 'Check the manufacturer’s mandate'),
        bilingual('代表须设在欧盟，并持有书面授权。核对保管声明、配合监管与提供文件等约定。制造商按第 15(1) 条承担的义务及附件 VII 技术文件的编制，仍由制造商负责。', 'The representative must be EU-established and have a written mandate. Check the terms for keeping declarations, providing documents and cooperating with authorities. The Article 15(1) duty and preparation of the Annex VII technical file remain with the manufacturer.'),
        'Articles 3(1)(19) and 17', 17);
    }
    if (epr) {
      const local = euStates.has(a.Q4) && a.Q4 === a.Q1dest;
      add(local ? 'scope' : 'check', bilingual('核对目的国的 EPR 授权', 'Check the destination-country EPR mandate'),
        bilingual('核对委托的生产者、书面授权范围，以及代表是否设在该目的成员国。按当地制度确认由谁办理登记、申报等事项。', 'Verify the producer, written scope and the representative’s establishment in the destination Member State. Check the local arrangements for registration and reporting.'),
        'Articles 3(1)(20), 44 and 45(3)', 45);
    }
    if (!manufacturer && !epr) {
      add('check', bilingual('确认委托方与书面授权范围', 'Identify the principal and the written mandate'),
        bilingual('查明由制造商还是生产者委托，确认代表设立地、授权事项和适用国家，再确定可代办的工作。', 'Identify the manufacturer or producer, the representative’s establishment, written tasks and countries covered before allocating work.'),
        'Articles 17 and 45(3)', 17);
    }
  }

  if (['permeable', 'soft', 'sticker'].includes(a.B14)) {
    add(atPlacement('2028-02-12'), bilingual('核对工业堆肥标准', 'Check industrial compostability'),
      bilingual('可渗透饮料袋、使用后为软质且随内容物丢弃的单份饮料单元，以及果蔬粘贴标签，最迟自 2028 年 2 月 12 日起须与工业堆肥标准兼容。核对该包装的测试资料和成员国可能要求的家庭堆肥标准。', 'By 12 February 2028, the relevant beverage bags, soft-after-use units disposed of with their contents, and produce stickers must be compatible with the industrial composting standard. Check technical evidence and any home-composting standard required by the Member State.'),
      'Article 9(1), (4) · Article 3(1)(1)(f)', 9);
  } else if (a.B14 === 'machine') {
    add('check', bilingual('按目的国核实机器用单份饮料单元', 'Check rules for machine single-serve units'),
      bilingual('确认单元是否为非金属。具备规定收集和处理条件的成员国可要求非金属、不可渗透且随内容物丢弃的机器用单元可堆肥。查当地规定和实际处置路径。', 'Verify whether the unit is non-metal. With the required collection and treatment arrangements, a Member State can require compostability for non-metal, non-permeable machine units discarded with their contents. Check local rules.'),
      'Article 9(2)(a) · Article 3(1)(1)(g)', 9);
  } else if (a.B14 === 'outer') {
    add('scope', bilingual('普通外包装按自身用途判断', 'Assess the ordinary outer pack separately'),
      bilingual('外盒不因内装茶包或单份饮料单元而承担第 9(1) 条的堆肥要求。按外盒本身核查材料回收设计，并确认目的国是否已有适用的堆肥规定。', 'An ordinary outer carton does not acquire the compostability duty of the sachet inside. Assess its own design for material recycling and any applicable pre-existing national compostability requirement.'),
      'Article 9(1)–(3)', 9);
  } else if (a.B14 === 'unknown') {
    add('check', bilingual('确认饮料包装或标签的形式', 'Identify the beverage format or label'),
      bilingual('确认本次识别的是外包装、可渗透饮料袋、单份单元，还是直接贴在果蔬上的标签。单份单元还需确认材料及使用后的形态。', 'Identify the outer pack, permeable bag, single-serve unit or produce sticker. For a single-serve unit, confirm the material and form after use.'),
      'Articles 3(1)(1)(f)–(g) and 9', 9);
  }

  if (a.B21container || a.B21beverage || a.B21size) {
    const { B21container: container, B21size: size, B21beverage: drink } = a;
    let group = 'check';
    let body;
    if (container === 'reuse' || container === 'other' || size === 'large') {
      group = 'scope';
      body = bilingual('按所填事实，容器不属于第 50(1) 条列出的两种不超过 3 L 的一次性容器。成员国制度可以覆盖更多容器，仍需按当地押金和回收安排办理。', 'On the facts given, the container falls outside the two single-use formats up to 3 L in Article 50(1). Check the destination scheme, which may cover additional containers.');
    } else if (!['bottle', 'metal'].includes(container) || !['small', 'standard'].includes(size)) {
      body = bilingual('确认是否为一次性塑料饮料瓶或一次性金属饮料容器，并核对单个容器容量。恰好 3 L 属于第 50(1) 条的容量范围。', 'Confirm a single-use plastic beverage bottle or single-use metal beverage container and its individual capacity. Exactly 3 L is within the Article 50(1) size range.');
    } else {
      const product = {
        listedMilk: bilingual('按已核实的列明乳或乳制品归类，核对第50(4)(d)条和目的国实际收取押金的范围。','Check Article 50(4)(d) and the actual national scheme for this listed milk or milk product.'),
        listedAnalogue: bilingual('第29条对指定乳替代品的处理不能直接用于押金。按容器和目的国制度另查。','The Article 29 dairy-analogue exclusion does not establish a deposit exemption. Check this container and the national scheme.'),
        listedWine: bilingual('按具体品类和编码单独核对第50(4)(a)–(b)条及当地押金制度。','Check the exact classification against Article 50(4)(a)–(b) and the local deposit scheme independently.'),
        milk: bilingual('乳或列明的乳制品可适用第 50(4)(d) 条。须核对具体品类，乳替代品或高度易腐本身不足以作为该条依据。', 'Verify the specific listed milk or milk product under Article 50(4)(d). A dairy analogue or highly perishable drink does not qualify on that basis alone.'),
        wine: bilingual('按具体葡萄酒品类、芳香葡萄酒定义或相应发酵饮料商品编码核对第 50(4)(a)–(b) 条。', 'Check the exact grapevine category, aromatised wine definition or relevant fermented beverage classification under Article 50(4)(a)–(b).'),
        spirits: bilingual('核对烈酒是否属于 CN 2208，以及目的国押金制度的具体范围。', 'Check whether the spirit is classified under CN heading 2208 and how the destination scheme treats it.'),
        spirits2208: bilingual('按所报 CN 2208 归类，核对第 50(4)(c) 条及当地制度是否另行纳入烈酒。保存归类依据。', 'For the reported CN 2208 classification, check Article 50(4)(c) and any local inclusion. Keep the classification evidence.'),
        perishable: bilingual('高度易腐只回答了饮料再用目标的问题。按实际品类另查第 50(4) 条及该国押金范围。', 'Perishability resolves the beverage reuse test. Check the actual beverage against Article 50(4) and the national deposit scheme.'),
        ordinary: bilingual('所选水、软饮或啤酒通常应核对目的国押金、标识和回收安排。', 'For the selected water, soft drink or beer, check the destination’s deposit, marking and return arrangements.'),
      }[drink] || bilingual('先核实饮料品类及商品编码，再对照第 50(4) 条的例外。', 'Identify the beverage and commodity code before applying Article 50(4) exclusions.');
      const volume = size === 'small'
        ? bilingual('不足 0.1 L 仍在容量范围内。只有成员国在技术上不可行时才可给予相应豁免。', 'Below 0.1 L remains within the size range. A Member State may exempt these containers where participation is technically infeasible.')
        : bilingual('0.1 L 和 3 L 两个边界均计入。', 'Both 0.1 L and 3 L are included.');
      body = bilingual(product[0] + volume[0] + '欧盟收集目标节点为 2029 年 1 月 1 日。', product[1] + ' ' + volume[1] + ' The Union collection milestone is 1 January 2029.');
    }
    add(group, bilingual('核对目的国饮料容器押金制度', 'Check the destination beverage deposit scheme'), body, 'Article 50(1)–(8)', 50);
  }

  const claims = asList(a.B25claims);
  if (a.Q10?.includes('claims') || claims.length) {
    const claimKinds = { recycle: ['可回收', 'recyclable'], recycled: ['含再生材料', 'recycled content'], reuse: ['可重复使用', 'reusable'], compost: ['可堆肥', 'compostable'] };
    const labels = (table, ids, lang, separator) => ids.filter(id => table[id]).map(id => table[id][lang]).join(separator);
    const what = bilingual(labels(claimKinds, claims, 0, '、') || '包装属性', labels(claimKinds, claims, 1, ', ') || 'packaging properties');
    const scopeNotes = {
      unit: bilingual('留存整件包装的依据。', 'Keep evidence for the whole packaging unit.'),
      part: bilingual('写明具体部件，并留存该部件的依据。', 'Name the component and keep evidence for that component.'),
      all: bilingual('核实资料能覆盖本企业投放市场的全部包装。', 'Verify that the evidence covers all packaging placed on the market by your business.'),
      range: bilingual('某类产品线与企业投放市场的全部包装范围不同。逐一明确所指包装单元、部件，或核实证据确实覆盖全部包装。', 'A product range and all packaging placed on the market have different scopes. Identify the units or parts covered, or substantiate a claim about all your packaging.'),
    };
    const scope = a.claimObject==='clear'?bilingual('保留覆盖各项声明对象的依据。','Keep evidence for the identified scope of each claim.'):scopeNotes[a.B25scope] || bilingual('补充注明所指的包装单元、部件或本企业投放市场的全部包装。', 'Specify the packaging unit, component or all packaging placed on the market by your business.');
    const unknown = a.claimObject!=='clear'&&!['unit','part','all'].includes(a.B25scope);
    const claimGroup = placementEnd && placementEnd < '2026-08-12' ? 'scope' : unknown ? 'check' : atPlacement('2026-08-12');
    add(claimGroup, bilingual('核对包装环境声明的范围和依据', 'Verify the scope and evidence for packaging claims'),
      bilingual('核对已发布或拟发布的' + what[0] + '声明。第 14 条从 2026 年 8 月 12 日起一般适用。' + scope[0] + '对 PPWR 已规定的属性，按适用方法证明其超过法定最低要求，证据记入附件 VII 技术文件。',
        'Review claims about ' + what[1] + ' wherever published. Article 14 generally applies from 12 August 2026. ' + scope[1] + ' For properties regulated by the PPWR, use its applicable methods to show performance above the applicable minimum and document the evidence in the Annex VII technical file.'),
      'Article 14(a)–(b) · Annex VII', 14);
  }

  if (a.B13wall) {
    const wall = {
      thin: bilingual('袋壁不足 15 μm。2030 年 1 月 1 日起的附件 V 第 6 项限制有两种例外：卫生需要，或盛装散装食品且有助于防止食物浪费。核对实际用途和证据。目的国还可能要求此类袋可堆肥。', 'The wall is below 15 μm. From 1 January 2030, Annex V point 6 has exceptions for hygiene or loose-food sales packaging that helps prevent food waste. Verify the use and evidence. The destination may also require compostability.'),
      light: bilingual('袋壁为 15 至不足 50 μm，属于轻型购物袋，超出附件 V 第 6 项所指的超轻型范围。核对目的国减量措施及其是否要求可堆肥。', 'At 15 to under 50 μm, this is a lightweight bag outside the very lightweight class in Annex V point 6. Check national reduction measures and any compostability requirement.'),
      thick: bilingual('袋壁达到 50 μm，超出第 9(2)(a) 条轻型购物袋及附件 V 第 6 项超轻型购物袋的厚度范围。核查该国对其他购物袋的措施。', 'At 50 μm or above, the bag is outside the lightweight and very lightweight categories in Article 9(2)(a) and Annex V point 6. Check national measures for other bags.'),
    };
    add(a.B13wall === 'thick' ? 'scope' : 'check', bilingual('按购物袋厚度核对适用措施', 'Check carrier bag rules by wall thickness'),
      wall[a.B13wall] || bilingual('取得单层袋壁厚度。低于 15 μm 与低于 50 μm 对应不同范围，同时核实卫生、食品用途和目的国措施。', 'Obtain the single-wall thickness. The under-15 μm and under-50 μm classes have different rules. Verify the use, hygiene and destination measures.'),
      'Articles 9(2)(a), 25 and 34 · Annex V, point 6', 25);
  }

  if (a.B13purpose && (a.B13purpose === 'handling' || a.B13build !== 'noPlastic')) {
    const handling = a.B13purpose === 'handling';
    add(handling ? 'scope' : 'check', bilingual('区分搬运必需与促销组合包装', 'Distinguish necessary handling from convenience grouping'),
      handling ? bilingual('附件 V 第 1 项排除搬运所必需的组合包装。保存产品、搬运工序及为何需要组合的记录。', 'Annex V point 1 excludes grouping necessary for handling. Document the goods, handling process and why grouping is necessary.') :
        bilingual('自 2030 年 1 月 1 日起，对照附件 V 第 1 项，核实是否在销售点用一次性塑料包装把列明形式的商品组合销售，且仅为方便或鼓励多件购买。', 'For the 1 January 2030 restriction, verify the listed product formats, point-of-sale use, single-use plastic construction and whether the grouping serves only to facilitate or encourage multi-buy purchases.'),
      'Article 25(1) · Annex V, point 1', 25);
  }

  if (a.B13pct) {
    const band=a.compositeShare;
    let body;
    if (!band||band==='unknown') {
      body = bilingual('称量该复合包装中的塑料及整个包装形式，再计算总塑料占比。此处用于附件 V 第 1 至 4 项判断。', 'Weigh the plastic and the whole composite format to calculate its total plastic share for Annex V points 1–4.');
    } else if (band==='equal') {
      body = bilingual('总塑料占比恰好 5%。欧委会指引第 16、17 节对这个边界的表述不一致。保留称重记录并核对主管机关意见，暂不据此认定适用或豁免。', 'Total plastic is exactly 5%. Sections 16–17 of the Commission guidance use inconsistent wording at this boundary. Retain weights and verify the interpretation before applying an inclusion or exclusion.');
    } else if (band==='below') {
      body = bilingual('总塑料占比低于5%。另查一次性塑料指令及目的国规定。', 'Total plastic is below 5%. Check the separate Single-Use Plastics Directive and destination rules.');
    } else {
      body = bilingual('总塑料占比高于5%。继续核对一次性用途、具体场景及附件V的例外。', 'Total plastic exceeds 5%. Check single-use status, the actual use and Annex V exceptions.');
    }
    add(band==='below' ? 'scope' : 'check', bilingual('核对复合包装的总塑料占比', 'Check the total plastic share of the composite format'), body,
      'Commission Notice C/2026/3084, §§16–17 · Annex V, points 1–4', 25, guidance);
  }

  const exceptions = asList(a.B11);
  const materials = asList(a.Q7);
  const plasticPossible = !materials.length || materials.includes('plastic') || materials.includes('unknown');
  if (plasticPossible && exceptions.length && !exceptions.every(id => id === 'none')) {
    const categories = {
      immediate: ['药品直接包装', 'immediate medicinal packaging'],
      outer: ['为保持药品质量所必需的外包装', 'outer packaging needed to preserve medicine quality'],
      medSupply: ['为符合药品质量要求的生产物料或组件包装', 'packaging for medicinal manufacturing supplies or components required for quality'],
      device: ['医疗器械或体外诊断器械的接触敏感包装', 'contact-sensitive medical or IVD device packaging'],
      infant: ['指定婴幼儿食品或特殊医学用途食品包装', 'specified infant or special medical-purpose food packaging'],
      danger: ['按指令 2008/68/EC 运输危险货物的包装', 'packaging used to transport dangerous goods in accordance with Directive 2008/68/EC'],
      compost: ['可堆肥塑料包装', 'compostable plastic packaging'],
      foodRisk: ['再生塑料可能导致食品接触安全不合规', 'recycled content posing a food-contact health and conformity risk'],
    };
    const chosen = exceptions.filter(id => categories[id]);
    const emphasis = exceptions.includes('foodRisk')
      ? bilingual('以具体聚合物、预期用途及回收技术证据证明健康风险与食品接触不合规同时成立。', 'Substantiate both the health risk and food-contact non-conformity for the actual polymer and use, including available recycling technology.')
      : bilingual('用规格、法规分类及实际用途，对照所选包装层逐项留证。', 'Document the specification, legal classification and intended use of this specific packaging layer.');
    const what = n => chosen.map(id => categories[id][n]).join(n ? ', ' : '、');
    const lead = chosen.length ? bilingual('你选中了' + what(0) + '。', 'You selected ' + what(1) + '. ') : bilingual('特殊用途的具体条件仍待确认。', 'The exact conditions for this special use are still open. ');
    add('check', bilingual('逐项核实再生塑料含量例外', 'Substantiate the recycled-content exception'),
      bilingual(lead[0] + emphasis[0] + '这些例外仅针对第 7(1) 和 (2) 条。第 6(11) 条的可回收性例外须另外核对。', lead[1] + emphasis[1] + ' These exceptions affect Article 7(1) and (2) only. Check the separate recyclability exceptions in Article 6(11).'),
      'Article 7(4)–(6) · Article 6(11)', 7);
  }

  if (Array.isArray(a.B9) && a.B9.length) {
    const names = (parts, language) => parts.map(({ part, index }) => String(part.name || '').trim() || (language ? 'part ' : '部件 ') + (index + 1)).join(language ? ', ' : '、');
    const parts = a.B9.map((part, index) => ({ part, index })).filter(({part}) => part && typeof part === 'object');
    const buckets = [
      { key: 'low', zh: '占比低于 5%，按所填重量可适用该部件的最低再生含量例外', en: 'below 5%, within the part-specific minimum recycled-content exception on the reported weights' },
      { key: 'high', zh: '占比达到或超过 5%，继续核对类别及其他法定条件', en: 'at least 5%, check the packaging category and other statutory conditions' },
      { key: 'unknown', zh: '尚待补全部件及整件空包装的称重资料', en: 'obtain part and empty packaging unit weights' },
    ];
    const messages = [[], []];
    let unresolved = false;
    for (const bucket of buckets) {
      const match = parts.filter(({part}) => (['low', 'high'].includes(part.share) ? part.share : 'unknown') === bucket.key);
      if (!match.length) continue;
      unresolved ||= bucket.key === 'unknown';
      messages[0].push(names(match, 0) + '（' + bucket.zh + '）');
      messages[1].push(names(match, 1) + ' (' + bucket.en + ')');
    }
    if (messages[0].length) {
      add(unresolved ? 'check' : 'scope', bilingual('按部件核对 5% 重量门槛', 'Review the 5% threshold for each plastic part'),
        bilingual(messages[0].join('。') + '。分母为整个空包装单元重量，保留部件及整件称重记录。', messages[1].join('. ') + '. Retain each part weight and the weight of the whole empty packaging unit used as the denominator.'),
        'Article 7(5)(b) · Commission Notice C/2026/3084, §7', 7);
    }
  }
  return rows;
}
