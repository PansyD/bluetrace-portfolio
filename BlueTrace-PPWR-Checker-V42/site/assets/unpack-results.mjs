const law = 'https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng#art_3';
const memberStates = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '));

const priorSupply = {
  local: [
    '核对当地上游首次提供的是否正是拆下的这层包装、其包装类别及上游身份，再判断是否已有 (a) 或 (b) 项生产者。',
    'Check that the local supplier first supplied this same packaging layer, its category and the supplier’s role before identifying a producer under point (a) or (b).'
  ],
  direct: [
    '核对境外卖方是否将同一包装或带包装商品直接首次供给当地最终用户。单独确认买家、自用者和代拆包方是否为同一主体。',
    'Verify whether the seller abroad first supplied this packaging or the packaged product directly to a local end user. Identify the buyer, the user and anyone unpacking for them.'
  ],
  intermediary: [
    '查明当地中间商随后如何供货。先核对 (a) 至 (d) 项下是否已有生产者，再判断拆包方的角色。',
    'Trace the local intermediary’s onward supply. Check for an existing producer under points (a)–(d) before assessing the unpacker.'
  ],
  unknown: [
    '取得这层包装的订单及收货记录，查清首次供货方、收货方和用途，再核对 (a) 至 (d) 项。',
    'Use orders and receipts for this layer to identify the first supplier, recipient and use, then check points (a)–(d).'
  ]
};

const use = {
  resell: {
    title: ['拆包后按原样转售，核对拆包方责任', 'Check the unpacker’s role when goods are resold as received'],
    action: ['商品按收到时的形态继续供货，拆包方可能属于非最终用户。', 'As the goods are supplied onward in the form received, the unpacker may be acting as a non-end user.']
  },
  repack: {
    title: ['分别核对拆下的包装和新增包装', 'Assess the removed pack and the replacement separately'],
    action: ['仅更换外包装继续供货，不能据此认定企业自用商品。追踪留在当地的原包装。新增包装按其首次供货另行判断。', 'Repacking goods for onward supply does not establish own use of the goods. Trace the original packaging left locally and assess the replacement packaging on its own first supply.']
  },
  own: {
    title: ['商品供企业自用，核对最终用户身份', 'Check professional end use of the goods'],
    action: ['若该欧盟企业收到商品后自用或消耗，且未按收到时的形态继续供货，则属于该商品的最终用户，单凭这次拆包不会触发 (e) 项。', 'If the EU business receives and uses or consumes the goods without supplying them onward in the form received, it is an end user of those goods. That unpacking alone does not trigger point (e).']
  },
  unknown: {
    title: ['核实拆包后商品的实际去向', 'Confirm what happens to the goods after unpacking'],
    action: ['核实商品是本企业自用、按原样继续供货，还是经加工成为另一件商品。区分商品去向与拆下包装的去向。', 'Check whether the enterprise uses the goods, supplies them onward as received, or transforms them into a different product. Track the goods and their removed packaging separately.']
  }
};

function row(group, title, action) {
  return { group, title, action, ref: 'Article 3(1)(15)(a)–(e), (23) · Articles 44–45 · Recital 123', article: 3, link: law };
}

// Evaluate one unpacked layer in one Member State. External scope checks are handled by the caller.
export function unpackResult(a = {}) {
  if (!a.unpack || a.unpack === 'no') return null;
  if (a.unpack !== 'yes') {
    return row('check', ['确认谁在目的国拆包', 'Identify who unpacks in the destination country'], [
      '先查收货、拆包和发运记录，区分本企业、客户和受托仓库。确认发生拆包后，再核对商品去向及是否已有承担责任的生产者。',
      'Use receipt, unpacking and dispatch records to distinguish your business from the customer or contracted warehouse. If unpacking took place, check where the goods went and whether a producer is already identified.'
    ]);
  }

  if (a.Q4 === 'outside') {
    return row('check', ['核实在欧盟实际拆包的主体', 'Identify the EU-established unpacking operator'], [
      '本次填写的企业设在欧盟以外。第 (e) 项针对设在欧盟成员国的制造商、进口商或分销商。查明实际拆包的法律实体、设立地及前序供货，另核对本企业是否直接向当地最终用户供货。',
      'The business entered is established outside the EU. Point (e) concerns an EU-established manufacturer, importer or distributor. Identify the entity that actually unpacked, its establishment and the supply chain. Check any separate direct supply to local end users.'
    ]);
  }

  const selected = use[a.B7use] || use.unknown;
  const prior = priorSupply[a.B7prior] || priorSupply.unknown;
  const note = ['', ''];
  if (!memberStates.has(a.Q4) || !memberStates.has(a.Q1dest)) {
    note[0] = '先确认拆包实体的欧盟设立地和实际拆包国家。';
    note[1] = 'Confirm the EU establishment of the unpacking entity and the country of unpacking. ';
  } else if (a.Q4 !== a.Q1dest) {
    note[0] = '企业设立国与所选目的国不同，先核对在哪国由哪家实体实施拆包。';
    note[1] = 'The establishment and destination differ. Verify the country where unpacking took place and the legal entity involved. ';
  }
  const fallback = ['resell', 'repack'].includes(a.B7use) ? [
    '仅在符合制造商、进口商或分销商身份且没有其他 (a) 至 (d) 项生产者时，才适用拆包路径。',
    'The unpacker route requires a manufacturer, importer or distributor and no other producer under points (a)–(d).'
  ] : ['', ''];
  const ownUse = a.B7use === 'own' && memberStates.has(a.Q4) && a.Q4 === a.Q1dest;
  const action = [
    note[0] + selected.action[0] + prior[0] + fallback[0],
    [note[1].trim(), selected.action[1], prior[1], fallback[1]].filter(Boolean).join(' ')
  ];
  return row(ownUse ? 'scope' : 'check', selected.title, action);
}
