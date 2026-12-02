// Screening data and decision functions from BlueTrace PPWR Workspace V3.2.6.
const rules = [
  {
    "id": "R001",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": true }] },
    "result": {
      "article": "Article 5",
      "phase": "current",
      "title_zh": "包装物质限制基础核查",
      "title_en": "Packaging substance-restriction baseline",
      "why_zh": "该包装或包装产品拟进入欧盟市场。",
      "why_en": "The packaging or packaged product is intended for the EU market.",
      "task_zh": "确认各组件的材料成分，并收集铅、镉、汞、六价铬等限制物质证据。",
      "task_en": "Confirm each component's composition and collect evidence for lead, cadmium, mercury, hexavalent chromium and other restricted substances.",
      "timing_zh": "PPWR 自 2026年8月12日起一般适用；具体限制仍需结合材料、用途和条款核验。",
      "timing_en": "The PPWR generally applies from 12 August 2026; specific restrictions still require review by material, use and provision.",
      "required_data_zh": ["组件材料规格", "限制物质声明或检测依据", "供应商和规格版本"],
      "required_data_en": ["Component material specification", "Restricted-substance declaration or test basis", "Supplier and specification version"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 5",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R002",
    "condition": { "all": [{ "field": "special_uses", "operator": "includesAny", "value": ["food_contact"] }] },
    "result": {
      "article": "Article 5(5)",
      "phase": "current",
      "title_zh": "食品接触包装 PFAS 专项核查",
      "title_en": "PFAS check for food-contact packaging",
      "why_zh": "该包装用于食品接触，可能适用 PPWR 的 PFAS 阈值。",
      "why_en": "The packaging is for food contact and may be subject to the PPWR PFAS thresholds.",
      "task_zh": "确认食品接触范围、涂层和添加剂，并取得与当前规格对应的声明、方法和报告。",
      "task_en": "Confirm the food-contact scope, coatings and additives, and obtain declarations, methods and reports for the current specification.",
      "timing_zh": "自 2026年8月12日起适用；食品接触材料法规仍需并行核验。",
      "timing_en": "Applicable from 12 August 2026; food-contact-material legislation must be checked in parallel.",
      "required_data_zh": ["食品接触用途说明", "PFAS 声明或检测依据", "材料和涂层规格", "Regulation (EC) No 1935/2004 相关资料"],
      "required_data_en": ["Food-contact use statement", "PFAS declaration or test basis", "Material and coating specification", "Regulation (EC) No 1935/2004 evidence"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 5(5)",
      "related_source_url": "https://eur-lex.europa.eu/eli/reg/2004/1935/oj/eng",
      "related_source_label": "Regulation (EC) No 1935/2004",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R003",
    "condition": { "any": [{ "field": "roles", "operator": "includesAny", "value": ["manufacturer"] }, { "field": "manufacturer_status", "operator": "oneOf", "value": ["own_brand", "modifies", "both"] }] },
    "result": {
      "article": "Articles 15, 38 & 39; Annexes VII–VIII",
      "phase": "current",
      "title_zh": "制造商身份、技术文件与 EU DoC",
      "title_en": "Manufacturer status, technical file and EU DoC",
      "why_zh": "企业角色、自有品牌或改装行为可能触发制造商义务。",
      "why_en": "The company's role, own-brand activity or modification may trigger manufacturer duties.",
      "task_zh": "确认法律角色；按包装标识整理要求、设计、材料、测试和评估依据，并由责任主体审核 EU DoC。",
      "task_en": "Confirm the legal role; organise requirements, design, materials, tests and assessment evidence by packaging identifier, and have the EU DoC reviewed by the accountable party.",
      "timing_zh": "一般适用要求已生效；一次性包装记录通常保存5年，可重复使用包装保存10年。",
      "timing_en": "The general requirements are in effect; records are generally kept for five years for single-use packaging and ten years for reusable packaging.",
      "required_data_zh": ["法律角色和品牌关系", "包装唯一标识", "Annex VII 技术资料", "责任主体确认的 DoC 信息"],
      "required_data_en": ["Legal role and brand relationship", "Unique packaging identifier", "Annex VII technical-file inputs", "DoC information confirmed by the accountable party"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 15, 38, 39; Annexes VII–VIII",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R004",
    "condition": { "all": [{ "field": "roles", "operator": "includesAny", "value": ["importer"] }] },
    "result": {
      "article": "Article 18",
      "phase": "current",
      "title_zh": "进口商核验与联系信息",
      "title_en": "Importer verification and contact information",
      "why_zh": "企业从欧盟外进口包装或包装产品。",
      "why_en": "The company imports packaging or packaged products from outside the EU.",
      "task_zh": "投放前核验制造商评估、技术文件、标签和随附文件，并确认进口商联系信息。",
      "task_en": "Before placing on the market, verify the manufacturer's assessment, technical file, labels and accompanying documents, and confirm importer contact details.",
      "timing_zh": "随 PPWR 一般要求适用；如有理由怀疑不符合，应在纠正前暂停投放。",
      "timing_en": "Applies with the general PPWR requirements; where non-conformity is suspected, placing should pause until corrected.",
      "required_data_zh": ["制造商技术文件和 DoC", "标签和随附文件", "进口商名称、地址和联系方式", "供应链纠正流程"],
      "required_data_en": ["Manufacturer technical file and DoC", "Labels and accompanying documents", "Importer name, address and contact details", "Supply-chain corrective-action process"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 18",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R005",
    "condition": { "all": [{ "field": "roles", "operator": "includesAny", "value": ["distributor"] }] },
    "result": {
      "article": "Article 19",
      "phase": "current",
      "title_zh": "经销商尽职核验",
      "title_en": "Distributor due-diligence check",
      "why_zh": "企业承担经销或转售角色。",
      "why_en": "The company acts as a distributor or reseller.",
      "task_zh": "核验生产者注册、Article 12 标签和制造商/进口商信息；发现疑点时记录暂停和纠正。",
      "task_en": "Verify producer registration, Article 12 labelling and manufacturer/importer details; record holds and corrections where concerns arise.",
      "timing_zh": "随 PPWR 一般适用要求执行；具体生产者注册仍与成员国市场相关。",
      "timing_en": "Applies with the general PPWR obligations; producer registration remains market-specific by Member State.",
      "required_data_zh": ["生产者注册信息", "标签稿", "制造商/进口商信息", "异常和纠正记录"],
      "required_data_en": ["Producer-registration information", "Label artwork", "Manufacturer/importer details", "Exception and correction records"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 19",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R006",
    "condition": { "all": [{ "field": "roles", "operator": "includesAny", "value": ["packaging_supplier"] }] },
    "result": {
      "article": "Article 16",
      "phase": "current",
      "title_zh": "包装/材料供应商信息义务",
      "title_en": "Packaging/material supplier information duty",
      "why_zh": "企业提供包装、材料或组件。",
      "why_en": "The company supplies packaging, materials or components.",
      "task_zh": "整理可提供给制造商的规格、试验、声明和技术资料，并与供货版本对应。",
      "task_en": "Prepare specifications, tests, declarations and technical information for manufacturers, linked to the supplied version.",
      "timing_zh": "随 PPWR 一般适用要求执行；接触敏感包装还需包含适用的其他欧盟法律资料。",
      "timing_en": "Applies with the general PPWR obligations; contact-sensitive packaging also requires information under other applicable Union law.",
      "required_data_zh": ["供货规格和版本", "材料/组件声明", "试验和方法", "适用接触敏感法规资料"],
      "required_data_en": ["Supply specification and version", "Material/component declarations", "Tests and methods", "Applicable contact-sensitive-law evidence"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 16",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R007",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": true }] },
    "result": {
      "article": "Article 6; Annex II",
      "phase": "future",
      "title_zh": "可回收性设计与 2030 分级",
      "title_en": "Design for recycling and 2030 grading",
      "why_zh": "进入欧盟市场的包装需纳入可回收性评估。",
      "why_en": "Packaging entering the EU market requires recyclability assessment.",
      "task_zh": "建立组件、材料、涂层、胶黏剂、标签和连接方式的 BOM，并保留分选与回收依据。",
      "task_en": "Build a BOM covering components, materials, coatings, adhesives, labels and joins, and retain sorting and recycling evidence.",
      "timing_zh": "A/B/C 等级限制适用日为 2030年1月1日或相关授权法案生效后24个月，以较晚者为准；方法仍待跟踪。",
      "timing_en": "The A/B/C restriction applies on the later of 1 January 2030 or 24 months after the relevant delegated acts enter into force; the methodology remains to be tracked.",
      "required_data_zh": ["包装 BOM", "材料和连接方式", "分选与回收设计依据", "相关二级法案状态"],
      "required_data_en": ["Packaging BOM", "Materials and joining methods", "Sorting and recycling design basis", "Relevant secondary-act status"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 6; Annex II",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R008",
    "condition": { "all": [{ "field": "plastic_categories", "operator": "includesAny", "value": ["contact_pet", "contact_other", "beverage_bottle", "other_plastic"] }] },
    "result": {
      "article": "Article 7",
      "phase": "future",
      "title_zh": "塑料包装再生含量分类",
      "title_en": "Plastic-packaging recycled-content classification",
      "why_zh": "存在塑料部件；目标比例取决于材料类别、接触敏感性和适用例外。",
      "why_en": "Plastic parts are present; target percentages depend on material class, contact sensitivity and applicable exceptions.",
      "task_zh": "逐个部件确认聚合物、包装类型、接触敏感性、制造厂和再生成分来源，不套用统一比例。",
      "task_en": "For each part, confirm polymer, packaging type, contact sensitivity, manufacturing plant and recycled-content source; do not apply one generic percentage.",
      "timing_zh": "首批目标日期为 2030年1月1日或 Article 7(8) 实施法案生效后3年，以较晚者为准；2040 目标更高。",
      "timing_en": "The first target date is the later of 1 January 2030 or three years after the Article 7(8) implementing act enters into force; higher targets apply in 2040.",
      "required_data_zh": ["塑料部件和聚合物类别", "接触敏感分类", "再生成分和来源证明", "制造厂和年度口径", "例外条件依据"],
      "required_data_en": ["Plastic parts and polymer class", "Contact-sensitive classification", "Recycled-content and source evidence", "Plant and annual calculation basis", "Exception evidence"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 7",
      "related_source_url": "https://eur-lex.europa.eu/eli/reg/2022/1616/oj/eng",
      "related_source_label": "Regulation (EU) 2022/1616 (food-contact recycled plastic, where relevant)",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R009",
    "condition": { "any": [{ "field": "plastic_presence", "operator": "oneOf", "value": ["unknown"] }, { "field": "plastic_categories", "operator": "includesAny", "value": ["unknown"] }] },
    "result": {
      "article": "Article 7 scope check",
      "phase": "needs_facts",
      "title_zh": "塑料类别仍待确认",
      "title_en": "Plastic category remains unknown",
      "why_zh": "塑料部件的具体类别尚未确认。",
      "why_en": "The specific category of the plastic parts is not yet confirmed.",
      "task_zh": "先取得聚合物、用途和包装格式信息，再判断 Article 7 目标与例外。",
      "task_en": "Obtain polymer, use and packaging-format facts before determining Article 7 targets or exceptions.",
      "timing_zh": "当前列为待补事实，不输出再生含量比例或“不适用”结论。",
      "timing_en": "This remains an open fact; no recycled-content percentage or ‘not applicable’ conclusion is produced.",
      "required_data_zh": ["聚合物类型", "接触敏感用途", "包装类型与格式"],
      "required_data_en": ["Polymer type", "Contact-sensitive use", "Packaging type and format"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 7",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R010",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": true }] },
    "result": {
      "article": "Article 10; Annex IV",
      "phase": "future",
      "title_zh": "包装最小化评估",
      "title_en": "Packaging minimisation assessment",
      "why_zh": "进入欧盟市场的包装需说明其重量、体积和必要功能。",
      "why_en": "Packaging entering the EU market requires a basis for its weight, volume and necessary functions.",
      "task_zh": "记录尺寸、重量、性能标准和无法进一步减量的理由；营销或消费者接受度不能单独支持额外用量。",
      "task_en": "Record dimensions, weight, performance criteria and why further reduction is not possible; marketing or consumer acceptance alone cannot justify extra material.",
      "timing_zh": "制造商或进口商自 2030年1月1日起承担 Article 10 设计最小化要求。",
      "timing_en": "Article 10 design-minimisation duties apply to manufacturers or importers from 1 January 2030.",
      "required_data_zh": ["包装尺寸和重量", "Annex IV 性能标准", "减量方案和验证", "必要性说明"],
      "required_data_en": ["Packaging dimensions and weight", "Annex IV performance criteria", "Reduction options and verification", "Necessity rationale"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 10; Annex IV",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R011",
    "condition": { "all": [{ "field": "fills_packaging", "operator": "equals", "value": true }, { "field": "packaging_types", "operator": "includesAny", "value": ["Grouped", "Transport", "E-commerce"] }] },
    "result": {
      "article": "Article 24(1)–(3)",
      "phase": "conditional",
      "title_zh": "组合/运输/电商包装空隙率",
      "title_en": "Grouped/transport/e-commerce empty-space ratio",
      "why_zh": "企业填充组合、运输或电商包装。",
      "why_en": "The company fills grouped, transport or e-commerce packaging.",
      "task_zh": "记录总容积、内装体积和填充材料，并说明保护产品或满足法律要求所需的空间。",
      "task_en": "Record total volume, contained volume and filling material, and explain space needed for product protection or legal requirements.",
      "timing_zh": "50% 最大空隙率适用日为 2030年1月1日或相关实施法案生效后3年，以较晚者为准；计算方法仍待跟踪。",
      "timing_en": "The 50% maximum applies on the later of 1 January 2030 or three years after the relevant implementing act enters into force; the calculation method remains to be tracked.",
      "required_data_zh": ["填充时的包装层级", "总容积和内装体积", "填充材料", "必要空间依据", "实施法案状态"],
      "required_data_en": ["Packaging level at filling", "Total and contained volume", "Filling materials", "Necessary-space rationale", "Implementing-act status"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 24(1)–(3)",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R012",
    "condition": { "all": [{ "field": "fills_packaging", "operator": "equals", "value": true }, { "field": "packaging_types", "operator": "includesAny", "value": ["Sales"] }] },
    "result": {
      "article": "Article 24(4)",
      "phase": "future",
      "title_zh": "销售包装空隙最小化",
      "title_en": "Sales-packaging empty-space minimisation",
      "why_zh": "企业填充销售包装。",
      "why_en": "The company fills sales packaging.",
      "task_zh": "按填充状态记录产品体积、内部容积、保护需求及沉降或保护气体等情况。",
      "task_en": "At filling, record product volume, internal volume, protection needs and cases such as settling or protective gases.",
      "timing_zh": "自 2028年2月12日起，空隙应降至保障包装功能所必需的最低程度。",
      "timing_en": "From 12 February 2028, empty space must be reduced to the minimum necessary for packaging functionality.",
      "required_data_zh": ["填充时的内部容积", "产品体积", "保护功能依据", "沉降或保护气体说明"],
      "required_data_en": ["Internal volume at filling", "Product volume", "Protection-function basis", "Settling or protective-gas explanation"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 24(4)",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R013",
    "condition": { "all": [{ "field": "use_mode", "operator": "oneOf", "value": ["reuse_system"] }] },
    "result": {
      "article": "Articles 11, 26 & 27; Annex VI",
      "phase": "current",
      "title_zh": "可重复使用设计与系统",
      "title_en": "Reusable design and system",
      "why_zh": "已确认该包装纳入实际运行的重复使用系统。",
      "why_en": "The packaging is confirmed as part of an operational re-use system.",
      "task_zh": "确认轮转、耐久、再处理、收集机制、参与者和治理，并保留系统运行证据。",
      "task_en": "Confirm rotations, durability, reconditioning, collection, participants and governance, and retain evidence that the system operates.",
      "timing_zh": "以可重复使用包装投放时需核验 Article 11；相关系统还需满足 Articles 26–27 和 Annex VI。",
      "timing_en": "Article 11 requires review when packaging is placed on the market as reusable; the system must also meet Articles 26–27 and Annex VI.",
      "required_data_zh": ["预期轮转次数和耐久性", "再处理说明", "收集或返还机制", "系统参与者和治理", "成员国可用系统"],
      "required_data_en": ["Intended rotations and durability", "Reconditioning instructions", "Collection or return mechanism", "System participants and governance", "Available system in the Member State"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 11, 26, 27; Annex VI",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R014",
    "condition": { "all": [{ "field": "compostability_status", "operator": "oneOf", "value": ["claim_only", "specified_format"] }] },
    "result": {
      "article": "Article 9",
      "phase": "future",
      "title_zh": "可堆肥包装与声明核查",
      "title_en": "Compostable packaging and claim check",
      "why_zh": "包装带有可堆肥声明，或可能属于 Article 9 指定形式。",
      "why_en": "The packaging carries a compostability claim or may be a format specified by Article 9.",
      "task_zh": "确认是否属于指定渗透性单份包装或果蔬粘贴标签，并核对工业堆肥、成员国家庭堆肥和标签要求。",
      "task_en": "Confirm whether it is a specified permeable single-serve unit or fruit/vegetable label, and check industrial-composting, national home-composting and labelling requirements.",
      "timing_zh": "Article 9 指定包装自 2028年2月12日起适用；其他生物降解包装原则上仍按 Article 6 面向材料回收设计。",
      "timing_en": "Article 9 applies to specified packaging from 12 February 2028; other biodegradable packaging is generally still designed for material recycling under Article 6.",
      "required_data_zh": ["具体包装形式", "工业堆肥测试或标准", "目标成员国家庭堆肥要求", "标签稿", "其他包装的回收设计依据"],
      "required_data_en": ["Specific packaging format", "Industrial-composting test or standard", "Destination Member-State home-composting requirements", "Label artwork", "Recycling-design basis for other packaging"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 9",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R015",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": true }] },
    "result": {
      "article": "Article 12",
      "phase": "conditional",
      "title_zh": "协调标签与数字载体",
      "title_en": "Harmonised labelling and data carrier",
      "why_zh": "进入欧盟市场的包装需跟踪 Article 12 的材料、重复使用和协调标签要求。",
      "why_en": "Packaging entering the EU market must track Article 12 requirements for materials, reuse and harmonised labelling.",
      "task_zh": "建立包装标识、材料分类和标签版本，并区分固定日期、实施法案触发日期及行业例外。",
      "task_en": "Establish the packaging identifier, material class and label version, and distinguish fixed dates, implementing-act dates and sector exceptions.",
      "timing_zh": "主要标签适用日为 2028年8月12日或相关实施法案生效后24个月，以较晚者为准；重复使用标签另有条件日期。",
      "timing_en": "The main label date is the later of 12 August 2028 or 24 months after the relevant implementing acts enter into force; reuse labelling has a separate conditional date.",
      "required_data_zh": ["材料组成", "包装唯一标识", "标签稿和版本", "实施法案状态", "行业标签空间或安全依据"],
      "required_data_en": ["Material composition", "Unique packaging identifier", "Label artwork and version", "Implementing-act status", "Sector labelling-space or safety basis"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 12",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R016",
    "condition": { "all": [{ "field": "restricted_formats", "operator": "includesAny", "value": ["grouped_plastic", "fresh_produce_plastic", "horeca_on_premise", "horeca_portions", "accommodation_single_use", "very_light_bag"] }] },
    "result": {
      "article": "Article 25; Annex V",
      "phase": "future",
      "title_zh": "特定一次性包装形式限制",
      "title_en": "Restrictions on specified single-use formats",
      "why_zh": "该一次性包装场景可能属于 Annex V 范围。",
      "why_en": "The single-use packaging scenario may fall within Annex V.",
      "task_zh": "逐项核对包装形式、用途和例外，不仅按材料名称判断；保留替代方案或例外依据。",
      "task_en": "Check the format, use and exceptions item by item, not by material name alone; retain evidence for alternatives or exceptions.",
      "timing_zh": "限制自 2030年1月1日起适用；部分场景附有用途、卫生、食品浪费或成员国条件。",
      "timing_en": "Restrictions apply from 1 January 2030; some scenarios include use, hygiene, food-waste or Member-State conditions.",
      "required_data_zh": ["包装形式和用途", "一次性或重复使用状态", "目标成员国", "例外事实", "替代方案评估"],
      "required_data_en": ["Packaging format and use", "Single-use or reusable status", "Destination Member State", "Exception facts", "Alternative assessment"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 25; Annex V",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R017",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": true }] },
    "result": {
      "article": "Article 22",
      "phase": "current",
      "title_zh": "供应链经营者可追溯记录",
      "title_en": "Supply-chain operator traceability",
      "why_zh": "主管机关要求时，相关经营者需说明包装的上游和下游主体。",
      "why_en": "When requested by authorities, relevant operators must identify upstream and downstream parties.",
      "task_zh": "按包装和供货版本保存上下游身份、交易和日期记录。",
      "task_en": "Keep upstream and downstream identities, transactions and dates by packaging and supplied version.",
      "timing_zh": "一次性包装通常保留5年，可重复使用包装保留10年。",
      "timing_en": "Records are generally retained for five years for single-use packaging and ten years for reusable packaging.",
      "required_data_zh": ["上游供应商身份", "下游经营者身份", "供货日期和包装版本", "一次性或重复使用状态"],
      "required_data_en": ["Upstream supplier identity", "Downstream operator identity", "Supply date and packaging version", "Single-use or reusable status"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 22",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R018",
    "condition": { "all": [{ "field": "packaging_types", "operator": "includesAny", "value": ["Transport", "E-commerce"] }] },
    "result": {
      "article": "Article 29",
      "phase": "future",
      "title_zh": "运输包装重复使用目标",
      "title_en": "Transport-packaging reuse targets",
      "why_zh": "运输或电商配送包装可能适用特定重复使用目标。",
      "why_en": "Transport or e-commerce delivery packaging may be subject to specific reuse targets.",
      "task_zh": "确认托盘、箱、桶、周转容器、缠绕膜或捆扎带等格式，以及欧盟路线、关联企业和适用例外。",
      "task_en": "Confirm formats such as pallets, boxes, drums, returnable containers, wraps or straps, plus EU routes, linked undertakings and applicable exceptions.",
      "timing_zh": "首批目标自 2030年1月1日起；比例、约束方式和例外因格式及运输关系而异。",
      "timing_en": "Initial targets apply from 1 January 2030; percentages, binding effect and exceptions vary by format and transport relationship.",
      "required_data_zh": ["运输包装格式", "使用次数", "运输路线和关联企业", "重复使用系统", "例外条件"],
      "required_data_en": ["Transport-packaging format", "Number of uses", "Transport route and linked undertakings", "Re-use system", "Exception conditions"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 29",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R019",
    "condition": { "all": [{ "field": "special_uses", "operator": "includesAny", "value": ["medical_device", "medicinal", "veterinary", "infant_nutrition", "dangerous_goods"] }] },
    "result": {
      "article": "Articles 6, 7, 12 and sector-specific conditions",
      "phase": "conditional",
      "title_zh": "特殊用途例外与并行法规",
      "title_en": "Special-use exceptions and parallel law",
      "why_zh": "该包装涉及医疗器械、药品或兽药、婴幼儿或特殊医疗用途食品，或危险品运输。",
      "why_en": "The packaging concerns medical devices, medicinal or veterinary products, infant or special-medical-purpose food, or dangerous-goods transport.",
      "task_zh": "逐条核对 PPWR 例外范围，并保留相关产品安全、运输或接触敏感法规依据。",
      "task_en": "Check the scope of each PPWR exception and retain evidence under relevant product-safety, transport or contact-sensitive law.",
      "timing_zh": "仅在满足具体产品、包装层级、用途和证据条件时适用例外，不能仅按行业名称判断。",
      "timing_en": "An exception applies only when its product, packaging level, use and evidence conditions are met; sector name alone is insufficient.",
      "required_data_zh": ["产品法规分类", "包装层级和直接用途", "安全或质量必要性", "目标市场和例外依据"],
      "required_data_en": ["Product-law classification", "Packaging level and direct use", "Safety or quality necessity", "Destination market and exception basis"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · provision-specific exceptions",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R020",
    "condition": { "any": [{ "field": "market_timing", "operator": "oneOf", "value": ["unknown"] }, { "field": "pre_application_status", "operator": "oneOf", "value": ["unknown"] }, { "field": "roles", "operator": "includesAny", "value": ["unknown"] }, { "field": "manufacturer_status", "operator": "oneOf", "value": ["unknown"] }, { "field": "establishment_status", "operator": "oneOf", "value": ["unknown"] }, { "field": "epr_route", "operator": "oneOf", "value": ["unknown"] }] },
    "result": {
      "article": "Scope and operator-role review",
      "phase": "needs_facts",
      "title_zh": "时间、责任主体或市场仍待确认",
      "title_en": "Timing, accountable operator or market remains unknown",
      "why_zh": "首次投放时间、经营者角色、制造商身份、设立地或成员国路径仍有未知项。",
      "why_en": "The first-placing date, operator role, manufacturer status, establishment or Member-State route remains unknown.",
      "task_zh": "确认由谁、以何种身份、在何时向哪个欧盟市场投放或提供该包装。",
      "task_en": "Confirm who places or makes the packaging available, in which role, when and in which EU market.",
      "timing_zh": "先保留为待确认；不据此自动判定无义务或适用例外。",
      "timing_en": "Kept as an open fact; no absence of duty or exception is inferred.",
      "required_data_zh": ["首次投放或提供日期", "交易和品牌关系", "制造商、进口商、经销商等角色", "目标成员国"],
      "required_data_en": ["First placing or making-available date", "Transaction and brand relationship", "Manufacturer, importer and distributor roles", "Destination Member State"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 3, 15–21, 71",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R021",
    "condition": { "any": [{ "field": "packaging_types", "operator": "includesAny", "value": ["Unknown"] }, { "field": "plastic_presence", "operator": "oneOf", "value": ["unknown", "composite_or_possible"] }, { "field": "special_uses", "operator": "includesAny", "value": ["unknown"] }, { "field": "plastic_categories", "operator": "includesAny", "value": ["unknown"] }] },
    "result": {
      "article": "Articles 5–12 and 24 scope facts",
      "phase": "needs_facts",
      "title_zh": "组成、用途或装填信息待补充",
      "title_en": "Composition, use or filling information is incomplete",
      "why_zh": "包装层级、塑料组成、特殊用途或塑料类别仍有未知项。",
      "why_en": "The packaging level, plastic composition, special use or plastic category remains unknown.",
      "task_zh": "建立最小包装清单并指定资料责任人；未知项保持未知，不能填成 0 或“否”。",
      "task_en": "Create a minimum packaging inventory and assign data owners; unknown items remain unknown and are not converted to zero or ‘no’.",
      "timing_zh": "补充信息后，物质、再生含量、空隙、重复使用或标签结果可能变化。",
      "timing_en": "The substance, recycled-content, empty-space, reuse or labelling result may change when the facts are added.",
      "required_data_zh": ["最小组件清单", "材料、用途和装填信息", "数据来源和责任人"],
      "required_data_en": ["Minimum component inventory", "Material, use and filling facts", "Data source and owner"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 5–12, 24",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R022",
    "condition": { "any": [{ "field": "use_mode", "operator": "oneOf", "value": ["unknown", "reuse_intent"] }, { "field": "compostability_status", "operator": "oneOf", "value": ["unknown"] }, { "field": "restricted_formats", "operator": "includesAny", "value": ["unknown"] }, { "field": "sup_formats", "operator": "includesAny", "value": ["unknown"] }] },
    "result": {
      "article": "Articles 9, 11, 25 and Annex V; Directive (EU) 2019/904",
      "phase": "needs_facts",
      "title_zh": "环境声明或一次性包装格式待确认",
      "title_en": "Environmental claim or single-use format is unknown",
      "why_zh": "可堆肥、重复使用、Annex V 或 SUP 一次性包装场景尚未确认。",
      "why_en": "Compostability, reusability, an Annex V scenario or a SUP single-use format is not yet confirmed.",
      "task_zh": "取得包装形式、对外声明、重复使用系统和销售或使用场景后再判断。",
      "task_en": "Obtain the packaging format, external claims, re-use system and sales or use scenario before assessment.",
      "timing_zh": "未知项不自动视为“不适用”；相关 2028/2030 节点仍待确认。",
      "timing_en": "Unknown is not treated as ‘not applicable’; the relevant 2028/2030 milestones remain open.",
      "required_data_zh": ["包装实物或规格", "声明和标签稿", "重复使用系统", "销售和使用场景"],
      "required_data_en": ["Packaging sample or specification", "Claim and label artwork", "Re-use system", "Sales and use scenario"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 9, 11, 25; Annex V",
      "related_source_url": "https://eur-lex.europa.eu/eli/dir/2019/904/oj/eng",
      "related_source_label": "Directive (EU) 2019/904",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R031",
    "condition": { "all": [{ "field": "packaging_types", "operator": "includesAny", "value": ["Sales", "Grouped", "Transport", "E-commerce"] }, { "field": "fills_packaging", "operator": "equals", "value": null }] },
    "result": {
      "article": "Article 24",
      "phase": "needs_facts",
      "title_zh": "装填责任与空隙信息待确认",
      "title_en": "Filling responsibility and empty-space facts are unknown",
      "why_zh": "该配置包含可能受空隙要求影响的包装层级，但尚未确认被评估实体是否负责填充或装入。",
      "why_en": "The configuration includes a packaging level that may be affected by empty-space requirements, but it is not known whether the assessed entity fills or loads it.",
      "task_zh": "确认装填或装入责任，并收集包装尺寸、产品体积、填充方式及空隙计算依据。",
      "task_en": "Confirm responsibility for filling or loading and collect packaging dimensions, product volume, filling method and the basis for empty-space calculations.",
      "timing_zh": "未知项不自动视为“不适用”；销售包装与组合、运输或电商包装的具体要求和时间需分别核验。",
      "timing_en": "Unknown is not treated as ‘not applicable’; the requirements and timing for sales packaging and grouped, transport or e-commerce packaging require separate review.",
      "required_data_zh": ["装填或装入责任主体", "包装与产品尺寸", "填充方式", "空隙比计算依据"],
      "required_data_en": ["Party responsible for filling or loading", "Packaging and product dimensions", "Filling method", "Basis for empty-space calculation"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 24",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R023",
    "condition": { "all": [{ "field": "eu_market", "operator": "equals", "value": null }] },
    "result": {
      "article": "Articles 2–3 and 71 scope check",
      "phase": "needs_facts",
      "title_zh": "欧盟市场范围待确认",
      "title_en": "EU market scope is unresolved",
      "why_zh": "目前无法确认包装或包装产品是否会在欧盟市场投放或提供。",
      "why_en": "It is not yet clear whether the packaging or packaged product will be placed or made available on the EU market.",
      "task_zh": "确认目标市场、交易链、进口安排和首个接收方；确认前不输出“无义务”结论。",
      "task_en": "Confirm destination markets, the transaction chain, import arrangements and first recipient; do not infer no duty before confirmation.",
      "timing_zh": "PPWR 自 2026年8月12日起一般适用；范围取决于实际欧盟市场行为，不仅取决于企业所在地。",
      "timing_en": "The PPWR generally applies from 12 August 2026; scope depends on actual EU-market activity, not only the company's establishment.",
      "required_data_zh": ["目标国家或地区", "买卖和交付链", "进口或清关主体", "首次投放或提供安排"],
      "required_data_en": ["Destination country or region", "Sale and delivery chain", "Importer or customs party", "First placing or making-available arrangement"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 2–3, 71",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R024",
    "condition": { "all": [{ "field": "market_timing", "operator": "oneOf", "value": ["before_2026_08_12"] }, { "field": "pre_application_status", "operator": "oneOf", "value": ["documented_placed"] }] },
    "result": {
      "article": "Recital 14; Articles 70–71",
      "phase": "conditional",
      "title_zh": "适用日前投放的时间证据",
      "title_en": "Evidence of placing before the application date",
      "why_zh": "该包装据称已在 2026年8月12日前首次投放欧盟市场；这不同于仅生产、进口或持有库存。",
      "why_en": "The packaging was reportedly first placed on the EU market before 12 August 2026; this differs from manufacture, import or stockholding alone.",
      "task_zh": "保存所有权或占有转移、订单、交付、放行和版本证据，并逐项核验旧库存过渡，不能只看生产日期。",
      "task_en": "Keep ownership or possession transfer, order, delivery, release and version evidence, and verify old-stock treatment for each requirement rather than relying only on manufacture date.",
      "timing_zh": "在相关适用日前已投放并处于经销库存的包装通常无需满足后续可持续和标签要求；PFAS 等事项仍需按委员会指南核验实际投放时间。",
      "timing_en": "Packaging placed before the relevant application date and held in distribution stock generally need not meet later sustainability and labelling requirements; topics such as PFAS still require review of the actual placing date under Commission guidance.",
      "required_data_zh": ["首次投放证据", "包装和批次版本", "经销库存状态", "与各要求适用日的对照"],
      "required_data_en": ["First-placing evidence", "Packaging and batch version", "Distribution-stock status", "Comparison with each requirement's application date"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Recital 14; Articles 70–71",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R025",
    "condition": { "all": [{ "field": "market_timing", "operator": "oneOf", "value": ["before_2026_08_12"] }, { "field": "pre_application_status", "operator": "oneOf", "value": ["stock_only"] }] },
    "result": {
      "article": "Recital 14; Article 71",
      "phase": "current",
      "title_zh": "仅生产或持有库存不等于已投放市场",
      "title_en": "Manufacture or stock alone is not the same as placing on the market",
      "why_zh": "适用日前可能已生产、进口或入库，但尚未确认已首次投放欧盟市场。",
      "why_en": "The goods may have been manufactured, imported or stocked before the application date, but first placing on the EU market is not confirmed.",
      "task_zh": "按实际交易和海关路径确认首次投放时间；生产或入库日期不能自动作为旧库存依据。",
      "task_en": "Determine the first-placing date from the actual transaction and customs path; manufacture or warehouse dates are not automatically old-stock evidence.",
      "timing_zh": "若在 2026年8月12日后投放，提前生产本身不形成一般库存过渡；PFAS 指南也未为适用日前生产、之后投放的食品接触包装设置库存耗尽期。",
      "timing_en": "If first placing occurs after 12 August 2026, earlier manufacture alone does not create a general stock transition; PFAS guidance also provides no stock-exhaustion period for pre-produced food-contact packaging placed later.",
      "required_data_zh": ["生产日期", "进口或自由流通日期", "销售和交付凭证", "首次投放判断记录"],
      "required_data_en": ["Manufacture date", "Import or release-for-free-circulation date", "Sale and delivery evidence", "First-placing determination record"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Recital 14; Article 71",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R026",
    "condition": { "all": [{ "field": "roles", "operator": "includesAny", "value": ["fulfilment"] }] },
    "result": {
      "article": "Article 20",
      "phase": "current",
      "title_zh": "履约服务与包装符合性",
      "title_en": "Fulfilment services and packaging conformity",
      "why_zh": "企业提供仓储、处理、包装、寻址或发运等履约服务。",
      "why_en": "The company provides fulfilment services such as storage, handling, packaging, addressing or dispatch.",
      "task_zh": "记录储存、处理、再包装、贴标和发运条件，确认不会损害 Articles 5–12 的相关要求。",
      "task_en": "Document storage, handling, repacking, labelling and dispatch conditions, and confirm they do not impair relevant Articles 5–12 requirements.",
      "timing_zh": "随 PPWR 一般要求适用；如履约方改装包装或以自身品牌投放，还需核对 Article 21 身份。",
      "timing_en": "Applies with the general PPWR requirements; if the provider modifies packaging or markets it under its own brand, Article 21 status also requires review.",
      "required_data_zh": ["履约服务范围", "储存和处理条件", "再包装或贴标流程", "异常和纠正记录"],
      "required_data_en": ["Fulfilment-service scope", "Storage and handling conditions", "Repacking or labelling process", "Exception and corrective-action records"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 20",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R027",
    "condition": { "all": [{ "field": "epr_route", "operator": "oneOf", "value": ["same_state_first_supply", "cross_border_direct", "import_unpack_non_end_user", "independent_eu_importer"] }] },
    "result": {
      "article": "Articles 3(15), 44–46; Annex IX",
      "phase": "conditional",
      "title_zh": "成员国生产者注册与 EPR",
      "title_en": "Member-State producer registration and EPR",
      "why_zh": "销售或拆包路径可能使相关主体成为成员国的“生产者”；出口商与欧盟进口商之间的责任仍需确认。",
      "why_en": "The sales or unpacking route may make a party the ‘producer’ in a Member State; responsibility between exporter and EU importer still requires confirmation.",
      "task_zh": "逐个成员国确认 Article 3(15) 生产者、现行注册与 EPR 规则、注册号、PRO 或自行履责路径和年度重量。",
      "task_en": "For each Member State, determine the Article 3(15) producer, current registration and EPR rules, registration number, PRO or self-compliance route and annual weight.",
      "timing_zh": "Article 44 的统一注册和报告格式实施法案仍待跟踪；成员国应在首个实施法案生效后18个月内建立相应注册，但现行国家 EPR 义务仍需遵守。",
      "timing_en": "The Article 44 implementing act on common registration and reporting remains to be tracked; Member States establish registers within 18 months after the first act enters into force, while existing national EPR duties still apply.",
      "required_data_zh": ["目标成员国清单", "Article 3(15) 生产者判定", "国家注册号或 PRO", "包装类别和年度重量", "报告和付款责任"],
      "required_data_en": ["Destination Member-State list", "Article 3(15) producer determination", "National registration number or PRO", "Packaging categories and annual weight", "Reporting and payment responsibility"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Articles 3(15), 44–46; Annex IX",
      "related_source_url": "https://eur-lex.europa.eu/eli/C/2026/3084/oj/eng",
      "related_source_label": "Commission Notice C/2026/3084 · producer interpretation",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R028",
    "condition": { "all": [{ "field": "epr_route", "operator": "oneOf", "value": ["cross_border_direct"] }] },
    "result": {
      "article": "Article 45(3) legislative-status check",
      "phase": "conditional",
      "title_zh": "跨境直销的 EPR 代表要求",
      "title_en": "EPR representative requirements for cross-border sales",
      "why_zh": "企业设立地与目标成员国不同，并直接向当地最终用户销售。",
      "why_en": "The company is established outside the destination Member State and sells directly to local end users.",
      "task_zh": "逐国核对生产者身份、代表要求和国家规则，并在作出约束性安排前确认 COM(2025) 982 的进展。",
      "task_en": "Check producer status, representative requirements and national rules country by country, and confirm COM(2025) 982 progress before making a binding arrangement.",
      "timing_zh": "需核对 Article 45(3) 现行文本和成员国选项。委员会提议将部分代表要求暂停至2035年，但提案在正式通过和公布前不视为已生效。",
      "timing_en": "Review the current Article 45(3) text and Member-State options. The Commission proposes suspending part of the representative requirement until 2035, but the proposal is not law before adoption and publication.",
      "required_data_zh": ["企业设立地", "逐国最终用户销售路径", "书面代表或替代执行要求", "COM(2025) 982 最新程序状态"],
      "required_data_en": ["Place of establishment", "Direct-to-end-user route by country", "Written representative or alternative-enforcement requirement", "Latest COM(2025) 982 procedure status"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "source_label": "Regulation (EU) 2025/40 · Article 45(3)",
      "related_source_url": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52025PC0982",
      "related_source_label": "COM(2025) 982 · pending proposal",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R029",
    "condition": { "all": [{ "field": "sup_formats", "operator": "includesAny", "value": ["food_container", "cup", "beverage_container", "bottle", "packet_wrapper", "lightweight_bag"] }] },
    "result": {
      "article": "Directive (EU) 2019/904 parallel check",
      "phase": "current",
      "title_zh": "一次性塑料制品指令筛查",
      "title_en": "Single-Use Plastics Directive screening",
      "why_zh": "该包装形式可能属于 Directive (EU) 2019/904 的一次性塑料产品范围。",
      "why_en": "The packaging format may fall within the single-use plastic products covered by Directive (EU) 2019/904.",
      "task_zh": "结合产品定义、塑料组成和成员国规则，核对减量、限制、标识、生产者责任及饮料瓶要求；不能只按名称判断。",
      "task_en": "Use product definitions, plastic composition and national rules to check reduction, restrictions, marking, producer responsibility and bottle duties; do not decide by name alone.",
      "timing_zh": "该指令和成员国规则已分阶段适用；PPWR 对其作出修订，但未替代全部产品专项要求。",
      "timing_en": "The Directive and national rules already apply in stages; the PPWR amends it but does not replace all product-specific requirements.",
      "required_data_zh": ["产品格式和容量", "塑料或涂层组成", "目标成员国", "现有 SUP 标识、EPR 或减量依据"],
      "required_data_en": ["Product format and capacity", "Plastic or coating composition", "Destination Member State", "Existing SUP marking, EPR or reduction evidence"],
      "source_url": "https://eur-lex.europa.eu/eli/dir/2019/904/oj/eng",
      "source_label": "Directive (EU) 2019/904",
      "related_source_url": "https://eur-lex.europa.eu/eli/reg/2025/40/oj/eng",
      "related_source_label": "Regulation (EU) 2025/40 · amendments and parallel scope",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  },
  {
    "id": "R030",
    "condition": { "all": [{ "field": "special_uses", "operator": "includesAny", "value": ["food_contact"] }, { "field": "plastic_presence", "operator": "oneOf", "value": ["contains_plastic", "composite_or_possible", "unknown"] }] },
    "result": {
      "article": "Parallel food-contact plastics law",
      "phase": "current",
      "title_zh": "塑料食品接触材料法规核查",
      "title_en": "Plastic food-contact materials law check",
      "why_zh": "包装用于食品接触，且含有或可能含有塑料部件。",
      "why_en": "The packaging is for food contact and contains, or may contain, plastic parts.",
      "task_zh": "除 PPWR PFAS 外，核对塑料 FCM 的迁移、成分清单、符合性声明和支持文件，并检查双酚类过渡要求。",
      "task_en": "In addition to PPWR PFAS, check plastic-FCM migration, composition lists, the declaration of compliance and supporting documents, plus bisphenol transitions.",
      "timing_zh": "Regulation (EU) No 10/2011 持续适用；Regulation (EU) 2024/3190 的双酚类限制和过渡日期需按材料及首次投放情况核验。",
      "timing_en": "Regulation (EU) No 10/2011 continues to apply; the bisphenol restrictions and transitions in Regulation (EU) 2024/3190 require review by material and first-placing facts.",
      "required_data_zh": ["塑料 FCM 层结构和配方信息", "迁移测试和使用条件", "符合性声明和支持文件", "双酚类物质和过渡状态"],
      "required_data_en": ["Plastic-FCM layer structure and composition", "Migration tests and conditions of use", "Declaration of compliance and supporting documents", "Bisphenol substances and transition status"],
      "source_url": "https://eur-lex.europa.eu/eli/reg/2011/10/oj/eng",
      "source_label": "Regulation (EU) No 10/2011",
      "related_source_url": "https://eur-lex.europa.eu/eli/reg/2024/3190/oj/eng",
      "related_source_label": "Regulation (EU) 2024/3190",
      "review_status": "working_summary",
      "reviewed_at": "2026-10-20"
    }
  }
]
;
function matchesClause(answers, clause) {
    const actual = answers[clause.field];
    const expected = clause.value;
    switch(clause.operator){
        case "equals":
            return actual === expected;
        case "oneOf":
            return Array.isArray(expected) && expected.includes(actual);
        case "includesAny":
            return Array.isArray(actual) && Array.isArray(expected) && expected.some((value)=>actual.includes(value));
        case "includesAll":
            return Array.isArray(actual) && Array.isArray(expected) && expected.every((value)=>actual.includes(value));
        case "notIncludesAny":
            return Array.isArray(actual) && Array.isArray(expected) && !expected.some((value)=>actual.includes(value));
    }
}
function matchesRule(answers, rule) {
    const { all = [], any = [], none = [] } = rule.condition;
    return all.every((clause)=>matchesClause(answers, clause)) && (any.length === 0 || any.some((clause)=>matchesClause(answers, clause))) && none.every((clause)=>!matchesClause(answers, clause));
}
export function evaluatePpwrRules(answers) {
    if (answers.eu_market === false) return [];
    return rules.filter((rule)=>matchesRule(answers, rule)).map((rule)=>({
            id: rule.id,
            ...rule.result
        }));
}
export { rules as ppwrRules };
export const ASSESSMENT_ENUMS = {
    market_timing: [
        "before_2026_08_12",
        "2026_2028",
        "2028_2029",
        "2030_plus",
        "unknown"
    ],
    pre_application_status: [
        "",
        "documented_placed",
        "stock_only",
        "unknown"
    ],
    roles: [
        "manufacturer",
        "importer",
        "distributor",
        "packaging_supplier",
        "fulfilment",
        "unknown"
    ],
    manufacturer_status: [
        "",
        "own_brand",
        "modifies",
        "both",
        "neither",
        "unknown"
    ],
    establishment_status: [
        "inside_eu",
        "outside_eu",
        "unknown"
    ],
    epr_route: [
        "same_state_first_supply",
        "cross_border_direct",
        "import_unpack_non_end_user",
        "independent_eu_importer",
        "unknown"
    ],
    packaging_types: [
        "Sales",
        "Grouped",
        "Transport",
        "E-commerce",
        "Service",
        "Unknown"
    ],
    plastic_presence: [
        "contains_plastic",
        "composite_or_possible",
        "no_plastic",
        "unknown"
    ],
    special_uses: [
        "food_contact",
        "infant_nutrition",
        "medicinal",
        "veterinary",
        "medical_device",
        "dangerous_goods",
        "none",
        "unknown"
    ],
    plastic_categories: [
        "contact_pet",
        "contact_other",
        "beverage_bottle",
        "other_plastic",
        "unknown"
    ],
    use_mode: [
        "single_use",
        "reuse_system",
        "reuse_intent",
        "unknown"
    ],
    compostability_status: [
        "specified_format",
        "claim_only",
        "none",
        "unknown"
    ],
    restricted_formats: [
        "grouped_plastic",
        "fresh_produce_plastic",
        "horeca_on_premise",
        "horeca_portions",
        "accommodation_single_use",
        "very_light_bag",
        "none",
        "unknown"
    ],
    sup_formats: [
        "food_container",
        "cup",
        "beverage_container",
        "bottle",
        "packet_wrapper",
        "lightweight_bag",
        "none",
        "unknown"
    ],
    evidence_available: [
        "bom",
        "materials",
        "dimensions",
        "supplier",
        "tests",
        "labels",
        "reuse_system",
        "none",
        "unknown"
    ]
};
const REQUIRED_FIELDS = [
    "eu_market",
    "market_timing",
    "pre_application_status",
    "roles",
    "manufacturer_status",
    "establishment_status",
    "epr_route",
    "packaging_types",
    "plastic_presence",
    "special_uses",
    "plastic_categories",
    "fills_packaging",
    "use_mode",
    "compostability_status",
    "restricted_formats",
    "sup_formats",
    "evidence_available"
];
const MULTI_FIELDS = [
    "roles",
    "packaging_types",
    "special_uses",
    "plastic_categories",
    "restricted_formats",
    "sup_formats",
    "evidence_available"
];
const SINGLE_FIELDS = [
    "market_timing",
    "pre_application_status",
    "manufacturer_status",
    "establishment_status",
    "epr_route",
    "plastic_presence",
    "use_mode",
    "compostability_status"
];
const EXCLUSIVE_VALUES = {
    roles: [
        "unknown"
    ],
    packaging_types: [
        "Unknown"
    ],
    special_uses: [
        "none",
        "unknown"
    ],
    plastic_categories: [
        "unknown"
    ],
    restricted_formats: [
        "none",
        "unknown"
    ],
    sup_formats: [
        "none",
        "unknown"
    ],
    evidence_available: [
        "none",
        "unknown"
    ]
};
function isRecord(value) {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
function includesConcrete(values, exclusive) {
    return values.some((value)=>!exclusive.includes(value));
}
export function validateAssessmentAnswers(input) {
    const issues = [];
    if (!isRecord(input)) {
        return {
            success: false,
            issues: [
                {
                    path: "answers",
                    code: "invalid_type",
                    message: "answers must be an object"
                }
            ]
        };
    }
    const allowedFields = new Set(REQUIRED_FIELDS);
    for (const field of Object.keys(input)){
        if (!allowedFields.has(field)) issues.push({
            path: field,
            code: "unknown_field",
            message: `Unexpected assessment field: ${field}`
        });
    }
    const euMarket = input.eu_market;
    if (euMarket !== true && euMarket !== false && euMarket !== null) {
        issues.push({
            path: "eu_market",
            code: "invalid_type",
            message: "eu_market must be true, false or null"
        });
    }
    for (const field of [
        "fills_packaging"
    ]){
        const value = input[field];
        if (value !== true && value !== false && value !== null) {
            issues.push({
                path: field,
                code: "invalid_type",
                message: `${field} must be true, false or null`
            });
        }
    }
    for (const field of SINGLE_FIELDS){
        const value = input[field];
        if (typeof value !== "string") {
            issues.push({
                path: field,
                code: "invalid_type",
                message: `${field} must be a string`
            });
        } else if (!ASSESSMENT_ENUMS[field].includes(value)) {
            issues.push({
                path: field,
                code: "invalid_enum",
                message: `${field} contains an unsupported value`
            });
        }
    }
    for (const field of MULTI_FIELDS){
        const value = input[field];
        if (!Array.isArray(value)) {
            issues.push({
                path: field,
                code: "invalid_type",
                message: `${field} must be an array`
            });
            continue;
        }
        const conditionallyOptional = field === "plastic_categories" || field === "restricted_formats" || field === "sup_formats" || field === "evidence_available";
        if (value.length === 0 && !conditionallyOptional) issues.push({
            path: field,
            code: "empty_selection",
            message: `${field} requires at least one selection`
        });
        const seen = new Set();
        value.forEach((item, index)=>{
            if (typeof item !== "string") {
                issues.push({
                    path: `${field}[${index}]`,
                    code: "invalid_type",
                    message: `${field} values must be strings`
                });
                return;
            }
            if (!ASSESSMENT_ENUMS[field].includes(item)) {
                issues.push({
                    path: `${field}[${index}]`,
                    code: "invalid_enum",
                    message: `${field} contains an unsupported value`
                });
            }
            if (seen.has(item)) issues.push({
                path: `${field}[${index}]`,
                code: "duplicate_value",
                message: `${field} contains a duplicate value`
            });
            seen.add(item);
        });
        const exclusive = EXCLUSIVE_VALUES[field] ?? [];
        const selectedExclusive = value.filter((item)=>typeof item === "string" && exclusive.includes(item));
        if (selectedExclusive.length > 1 || selectedExclusive.length === 1 && includesConcrete(value.filter((item)=>typeof item === "string"), exclusive)) {
            issues.push({
                path: field,
                code: "exclusive_value",
                message: `${selectedExclusive.join("/")} cannot be combined with another selection`
            });
        }
    }
    const plasticCategories = Array.isArray(input.plastic_categories) ? input.plastic_categories : [];
    const supFormats = Array.isArray(input.sup_formats) ? input.sup_formats : [];
    const restrictedFormats = Array.isArray(input.restricted_formats) ? input.restricted_formats : [];
    const concreteSup = includesConcrete(supFormats.filter((value)=>typeof value === "string"), [
        "none",
        "unknown"
    ]);
    const concreteRestricted = includesConcrete(restrictedFormats.filter((value)=>typeof value === "string"), [
        "none",
        "unknown"
    ]);
    const asksPlasticDetails = input.plastic_presence !== "no_plastic";
    const asksSingleUseFormats = [
        "single_use",
        "reuse_intent",
        "unknown"
    ].includes(String(input.use_mode)) && asksPlasticDetails;
    const asksManufacturerStatus = Array.isArray(input.roles) && input.roles.some((role)=>[
            "importer",
            "distributor",
            "unknown"
        ].includes(String(role)));
    const asksFilling = Array.isArray(input.packaging_types) && input.packaging_types.some((type)=>[
            "Sales",
            "Grouped",
            "Transport",
            "E-commerce"
        ].includes(String(type)));
    if (input.market_timing === "before_2026_08_12" && ![
        "documented_placed",
        "stock_only",
        "unknown"
    ].includes(String(input.pre_application_status))) {
        issues.push({
            path: "pre_application_status",
            code: "empty_selection",
            message: "pre_application_status is required for pre-application timing"
        });
    }
    if (input.market_timing !== "before_2026_08_12" && input.pre_application_status !== "") {
        issues.push({
            path: "pre_application_status",
            code: "contradictory_answers",
            message: "pre_application_status only applies before 12 August 2026"
        });
    }
    if (asksManufacturerStatus && ![
        "own_brand",
        "modifies",
        "both",
        "neither",
        "unknown"
    ].includes(String(input.manufacturer_status))) {
        issues.push({
            path: "manufacturer_status",
            code: "empty_selection",
            message: "manufacturer_status is required for this role"
        });
    }
    if (!asksManufacturerStatus && input.manufacturer_status !== "") {
        issues.push({
            path: "manufacturer_status",
            code: "contradictory_answers",
            message: "manufacturer_status is not applicable to the selected role"
        });
    }
    if (asksPlasticDetails && plasticCategories.length === 0) {
        issues.push({
            path: "plastic_categories",
            code: "empty_selection",
            message: "plastic_categories is required when plastic may be present"
        });
    }
    if (!asksPlasticDetails && plasticCategories.length > 0) {
        issues.push({
            path: "plastic_categories",
            code: "contradictory_answers",
            message: "plastic_categories is not applicable when plastic_presence is no_plastic"
        });
    }
    if (input.plastic_presence === "no_plastic" && (concreteSup || concreteRestricted)) {
        issues.push({
            path: "plastic_presence",
            code: "contradictory_answers",
            message: "Plastic formats cannot be selected when plastic_presence is no_plastic"
        });
    }
    if (asksFilling && input.fills_packaging !== true && input.fills_packaging !== false && input.fills_packaging !== null) {
        issues.push({
            path: "fills_packaging",
            code: "invalid_type",
            message: "fills_packaging must be true, false or null"
        });
    }
    if (!asksFilling && input.fills_packaging !== null) {
        issues.push({
            path: "fills_packaging",
            code: "contradictory_answers",
            message: "fills_packaging is not applicable to the selected packaging type"
        });
    }
    if (input.establishment_status === "outside_eu" && input.epr_route === "same_state_first_supply") {
        issues.push({
            path: "epr_route",
            code: "contradictory_answers",
            message: "same_state_first_supply requires an EU Member State of establishment"
        });
    }
    if (asksSingleUseFormats && (restrictedFormats.length === 0 || supFormats.length === 0)) {
        issues.push({
            path: "restricted_formats",
            code: "empty_selection",
            message: "Both Annex V and SUP classifications require an answer"
        });
    }
    if (!asksSingleUseFormats && (restrictedFormats.length > 0 || supFormats.length > 0)) {
        issues.push({
            path: "restricted_formats",
            code: "contradictory_answers",
            message: "Single-use format classifications are not applicable to these answers"
        });
    }
    if (issues.length > 0) return {
        success: false,
        issues
    };
    return {
        success: true,
        data: input,
        issues: []
    };
}
const initialAnswers = {
    eu_market: null,
    market_timing: "",
    pre_application_status: "",
    establishment_status: "",
    roles: [],
    manufacturer_status: "",
    packaging_types: [],
    plastic_presence: "",
    special_uses: [],
    plastic_categories: [],
    fills_packaging: null,
    use_mode: "",
    compostability_status: "",
    restricted_formats: [],
    sup_formats: [],
    epr_route: "",
    evidence_available: []
};
const timingOptions = [
    {
        key: "before_2026_08_12",
        zh: "2026年8月12日前",
        en: "Before 12 Aug 2026"
    },
    {
        key: "2026_2028",
        zh: "2026年8月12日—2028年2月11日",
        en: "12 Aug 2026–11 Feb 2028"
    },
    {
        key: "2028_2029",
        zh: "2028年2月12日—2029年12月31日",
        en: "12 Feb 2028–31 Dec 2029"
    },
    {
        key: "2030_plus",
        zh: "2030年1月1日或以后",
        en: "1 Jan 2030 or later"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const preApplicationOptions = [
    {
        key: "documented_placed",
        zh: "已有首次投放欧盟市场的证据",
        en: "Evidence of first placing on the EU market is available"
    },
    {
        key: "stock_only",
        zh: "仅能证明已制造、进口或入库",
        en: "Only manufacture, import or stock can be evidenced"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const establishmentOptions = [
    {
        key: "inside_eu",
        zh: "欧盟内",
        en: "Inside the EU"
    },
    {
        key: "outside_eu",
        zh: "企业设立在欧盟以外",
        en: "Established outside the EU"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const roleOptions = [
    {
        key: "manufacturer",
        zh: "制造商：自行或委托制造，并以自身名称或商标投放",
        en: "Manufacturer: makes or commissions manufacture and markets under its own name or trade mark"
    },
    {
        key: "importer",
        zh: "从欧盟外进口",
        en: "Importer from outside the EU"
    },
    {
        key: "distributor",
        zh: "经销 / 转售",
        en: "Distributor / reseller"
    },
    {
        key: "packaging_supplier",
        zh: "供应包装、材料或组件",
        en: "Packaging/material supplier"
    },
    {
        key: "fulfilment",
        zh: "履约服务",
        en: "Fulfilment service"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const manufacturerOptions = [
    {
        key: "own_brand",
        zh: "以自身名称或商标投放",
        en: "Placed under our name or trade mark"
    },
    {
        key: "modifies",
        zh: "会改变可能影响符合性的包装",
        en: "We modify packaging in a way that may affect conformity"
    },
    {
        key: "both",
        zh: "两种情况都有",
        en: "Both"
    },
    {
        key: "neither",
        zh: "都不是",
        en: "Neither"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const packagingOptions = [
    {
        key: "Sales",
        zh: "销售包装",
        en: "Sales packaging"
    },
    {
        key: "Grouped",
        zh: "组合包装",
        en: "Grouped packaging"
    },
    {
        key: "Transport",
        zh: "非电商运输包装",
        en: "Non-e-commerce transport packaging"
    },
    {
        key: "E-commerce",
        zh: "电商运输包装",
        en: "E-commerce transport packaging"
    },
    {
        key: "Service",
        zh: "服务包装",
        en: "Service packaging"
    },
    {
        key: "Unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const plasticPresenceOptions = [
    {
        key: "contains_plastic",
        zh: "确认含塑料",
        en: "Plastic is confirmed"
    },
    {
        key: "composite_or_possible",
        zh: "复合材料，或可能含塑料涂层/部件",
        en: "Composite, or plastic coating/parts may be present"
    },
    {
        key: "no_plastic",
        zh: "确认无塑料",
        en: "No plastic confirmed"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const useOptions = [
    {
        key: "food_contact",
        zh: "直接或间接食品接触",
        en: "Direct or indirect food contact"
    },
    {
        key: "infant_nutrition",
        zh: "婴幼儿或特殊医疗用途食品",
        en: "Infant / special-medical-purpose food"
    },
    {
        key: "medicinal",
        zh: "人用药品",
        en: "Human medicinal product"
    },
    {
        key: "veterinary",
        zh: "兽药",
        en: "Veterinary medicinal product"
    },
    {
        key: "medical_device",
        zh: "医疗器械 / 体外诊断器械",
        en: "Medical / in-vitro diagnostic device"
    },
    {
        key: "dangerous_goods",
        zh: "危险品运输",
        en: "Dangerous-goods transport"
    },
    {
        key: "none",
        zh: "以上均无",
        en: "None of the above"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const plasticOptions = [
    {
        key: "contact_pet",
        zh: "接触敏感包装，主要成分为 PET",
        en: "Contact-sensitive, PET major component"
    },
    {
        key: "contact_other",
        zh: "其他接触敏感塑料",
        en: "Other contact-sensitive plastic"
    },
    {
        key: "beverage_bottle",
        zh: "一次性塑料饮料瓶",
        en: "Single-use plastic beverage bottle"
    },
    {
        key: "other_plastic",
        zh: "其他塑料包装/部件",
        en: "Other plastic packaging/part"
    },
    {
        key: "unknown",
        zh: "存在或可能存在塑料，但类别不确定",
        en: "Plastic exists/may exist, category unknown"
    }
];
const useModeOptions = [
    {
        key: "single_use",
        zh: "一次性使用",
        en: "Single use"
    },
    {
        key: "reuse_system",
        zh: "已有实际重复使用系统",
        en: "Operational re-use system exists"
    },
    {
        key: "reuse_intent",
        zh: "有重复使用意向，但系统未确认",
        en: "Re-use intended, but the system is not confirmed"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const compostOptions = [
    {
        key: "specified_format",
        zh: "属于或可能属于 Article 9 指定包装或果蔬粘贴标签",
        en: "Known or potential Article 9 specified format / produce label"
    },
    {
        key: "claim_only",
        zh: "计划作可堆肥声明，但不确定是否为指定包装",
        en: "Compostability claim planned; specified scope unknown"
    },
    {
        key: "none",
        zh: "不作可堆肥声明，也不是已知指定包装",
        en: "No claim and no known specified format"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const restrictedFormatOptions = [
    {
        key: "grouped_plastic",
        zh: "销售点便利性一次性塑料组合包装",
        en: "Convenience single-use plastic grouped packaging"
    },
    {
        key: "fresh_produce_plastic",
        zh: "小于 1.5kg 的未加工新鲜果蔬一次性塑料包装",
        en: "Single-use plastic for <1.5kg unprocessed fresh produce"
    },
    {
        key: "horeca_on_premise",
        zh: "HORECA 场内消费的一次性塑料食品/饮料包装",
        en: "On-premise HORECA single-use plastic food/drink packaging"
    },
    {
        key: "horeca_portions",
        zh: "HORECA 单份调味品、酱料等塑料包装",
        en: "HORECA single-portion condiment/sauce plastic packaging"
    },
    {
        key: "accommodation_single_use",
        zh: "单次住宿预订使用的一次性洗护包装",
        en: "Single-booking accommodation toiletry packaging"
    },
    {
        key: "very_light_bag",
        zh: "超轻塑料袋（壁厚低于 15 微米）",
        en: "Very lightweight plastic bag (<15 μm)"
    },
    {
        key: "none",
        zh: "以上均不涉及",
        en: "None of the above"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const supFormatOptions = [
    {
        key: "food_container",
        zh: "食品容器",
        en: "Food container"
    },
    {
        key: "cup",
        zh: "饮料杯（含杯盖）",
        en: "Beverage cup (including cover/lid)"
    },
    {
        key: "bottle",
        zh: "容量不超过 3L 的饮料瓶",
        en: "Beverage bottle up to 3 litres"
    },
    {
        key: "beverage_container",
        zh: "容量不超过 3L 的其他饮料容器",
        en: "Other beverage container up to 3 litres"
    },
    {
        key: "packet_wrapper",
        zh: "即食食品袋或包装膜",
        en: "Packet or wrapper for immediate-consumption food"
    },
    {
        key: "lightweight_bag",
        zh: "轻质塑料购物袋",
        en: "Lightweight plastic carrier bag"
    },
    {
        key: "none",
        zh: "以上均不涉及",
        en: "None of the above"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const eprRouteOptions = [
    {
        key: "same_state_first_supply",
        zh: "本企业在设立成员国首次提供",
        en: "First supplied by us in our Member State of establishment"
    },
    {
        key: "cross_border_direct",
        zh: "从另一成员国或第三国跨境直达最终用户",
        en: "Cross-border direct to end users from another Member State or third country"
    },
    {
        key: "import_unpack_non_end_user",
        zh: "进口后由非最终用户拆包",
        en: "Imported and unpacked by a party that is not the end user"
    },
    {
        key: "independent_eu_importer",
        zh: "通过独立欧盟进口商",
        en: "Through an independent EU importer"
    },
    {
        key: "unknown",
        zh: "主要路径尚不确定",
        en: "Main route not yet known"
    }
];
const evidenceOptions = [
    {
        key: "bom",
        zh: "组件 BOM",
        en: "Component BOM"
    },
    {
        key: "materials",
        zh: "材料/成分规格",
        en: "Material/composition specification"
    },
    {
        key: "dimensions",
        zh: "尺寸、重量与装填数据",
        en: "Dimensions, weight and filling data"
    },
    {
        key: "supplier",
        zh: "供应商声明/资料",
        en: "Supplier declarations/evidence"
    },
    {
        key: "tests",
        zh: "检测或试验报告",
        en: "Test reports"
    },
    {
        key: "labels",
        zh: "标签稿",
        en: "Label artwork"
    },
    {
        key: "reuse_system",
        zh: "重复使用系统资料",
        en: "Re-use system evidence"
    },
    {
        key: "none",
        zh: "目前均未取得",
        en: "None currently available"
    },
    {
        key: "unknown",
        zh: "尚不确定",
        en: "Not sure yet"
    }
];
const timingContextByKey = {
    before_2026_08_12: {
        zh: "适用日前状态需结合下一项证据判断；制造、进口或入库不等于首次投放市场。",
        en: "Pre-application status depends on the evidence selected next; manufacture, import or stock does not itself establish first placing."
    },
    "2026_2028": {
        zh: "该时段晚于 PPWR 一般适用日。应开展经营者义务、物质限制和技术资料工作，并跟踪 2028 年及二级法案触发的后续节点。",
        en: "This period is after the PPWR general application date. Operator duties, substance restrictions and technical-documentation work should begin, while 2028 milestones and dates triggered by secondary acts should be tracked."
    },
    "2028_2029": {
        zh: "一般要求已适用。部分可堆肥、标签和销售包装空隙要求自 2028 年起适用或条件适用；具体日期仍可能取决于实施法案和“较晚者”规则。",
        en: "General duties already apply. Some compostability, labelling and sales-packaging empty-space requirements apply, or apply conditionally, from 2028. Exact dates may still depend on implementing acts and ‘whichever is later’ clauses."
    },
    "2030_plus": {
        zh: "2030 年起，可回收性、再生塑料含量、最小化、空隙、特定格式限制和重复使用目标等要求将陆续适用。具体比例、例外和条件须按包装类别及最新二级法案复核。",
        en: "From 2030, requirements on recyclability, recycled-plastic content, minimisation, empty space, specified formats and re-use targets apply in stages. Percentages, exceptions and conditions require review by packaging category and the latest secondary acts."
    },
    unknown: {
        zh: "首次投放日期尚未确定，因此当前和未来节点均保留。请确认首次投放市场的日期，不要以生产、发货或入库日期替代。",
        en: "The first-placing date is unknown, so current and future milestones remain open. Confirm the placing-on-the-market date rather than using manufacture, shipment or warehousing dates."
    }
};
const exclusiveValues = new Set([
    "Unknown",
    "unknown",
    "none"
]);
const relevantFillingTypes = new Set([
    "Sales",
    "Grouped",
    "Transport",
    "E-commerce"
]);
const manufacturerFollowUpRoles = new Set([
    "importer",
    "distributor",
    "unknown"
]);
function mayContainPlastic(answers) {
    return Boolean(answers.plastic_presence) && answers.plastic_presence !== "no_plastic";
}
function needsSingleUseFormats(answers) {
    return mayContainPlastic(answers) && [
        "single_use",
        "reuse_intent",
        "unknown"
    ].includes(answers.use_mode);
}
function assessmentSteps(answers) {
    if (answers.eu_market === false) return [
        "eu_market"
    ];
    const steps = [
        "eu_market",
        "market_timing"
    ];
    if (answers.market_timing === "before_2026_08_12") steps.push("pre_application_status");
    steps.push("roles");
    if (answers.roles.some((role)=>manufacturerFollowUpRoles.has(role))) steps.push("manufacturer_status");
    steps.push("establishment_status", "packaging_types");
    if (answers.packaging_types.some((type)=>relevantFillingTypes.has(type))) steps.push("fills_packaging");
    steps.push("plastic_presence");
    if (mayContainPlastic(answers)) steps.push("plastic_categories");
    steps.push("special_uses", "use_mode");
    if (needsSingleUseFormats(answers)) steps.push("single_use_formats");
    steps.push("compostability_status", "epr_route", "evidence_available");
    return steps;
}


const boolOptions=[{key:true,zh:"是",en:"Yes"},{key:false,zh:"否",en:"No"},{key:null,zh:"不确定",en:"Not sure"}];
export const questions={eu_market:{kind:"Boolean",zh:"该包装或包装产品是否将在欧盟市场投放或提供？",en:"Will this packaging or packaged product be placed or made available on the EU market?",hintZh:"涵盖直接出口、进口商渠道和电商；无法确认请选择“不确定”。",hintEn:"Includes direct export, importer channels and e-commerce. Choose Not sure if unresolved.",options:boolOptions},
market_timing:{kind:"Single",zh:"预计何时首次投放欧盟市场？",en:"When is first placing on the EU market expected?",hintZh:"这里只问首次投放时间；选择适用日前时会继续核实证据。",hintEn:"This asks only for first-placing timing; a pre-application answer triggers an evidence follow-up.",options:timingOptions},
pre_application_status:{kind:"Single",zh:"2026年8月12日前的实际状态是什么？",en:"What was the actual status before 12 August 2026?",hintZh:"首次投放与仅制造、进口或库存不是同一事实。",hintEn:"First placing differs from manufacture, import or stock alone.",options:preApplicationOptions},
roles:{kind:"Multi",zh:"该法律实体在交易链中承担哪些角色？",en:"Which roles does the assessed legal entity perform?",hintZh:"可多选；只回答本次评估的法律实体。",hintEn:"Select all that apply, for the assessed legal entity only.",options:roleOptions},
manufacturer_status:{kind:"Single",zh:"该实体是否以自身名称/商标投放，或进行影响符合性的改动？",en:"Does the entity market under its own name/trade mark, or make modifications that may affect conformity?",hintZh:"用于判断进口商或经销商是否可能承担制造商义务。",hintEn:"Used to assess whether an importer or distributor may assume manufacturer duties.",options:manufacturerOptions},
establishment_status:{kind:"Single",zh:"该法律实体设立在哪里？",en:"Where is the assessed legal entity established?",hintZh:"具体成员国在后续逐国核验。",hintEn:"Specific Member States require later country-by-country review.",options:establishmentOptions},
packaging_types:{kind:"Multi",zh:"该包装配置包含哪些包装层级？",en:"Which packaging levels are in this configuration?",hintZh:"可多选；运输包装请区分非电商与电商。",hintEn:"Select all that apply; distinguish non-e-commerce from e-commerce transport packaging.",options:packagingOptions},
fills_packaging:{kind:"Boolean",zh:"该法律实体是否填充或装入该包装？",en:"Does the assessed legal entity fill or load this packaging?",hintZh:"用于筛查相关包装层级的空隙要求。",hintEn:"Used to screen empty-space requirements for relevant packaging levels.",options:boolOptions},
plastic_presence:{kind:"Single",zh:"该包装配置是否含塑料？",en:"Does this packaging configuration contain plastic?",hintZh:"塑料涂层、胶黏剂、标签和复合层也应考虑。",hintEn:"Consider plastic coatings, adhesives, labels and composite layers.",options:plasticPresenceOptions},
plastic_categories:{kind:"Multi",zh:"可能涉及哪些塑料包装类别？",en:"Which plastic-packaging categories may apply?",hintZh:"可多选；类别未知时保持“尚不确定”。",hintEn:"Select all that apply; keep the category unknown if unresolved.",options:plasticOptions},
special_uses:{kind:"Multi",zh:"该包装是否涉及以下特殊用途？",en:"Does the packaging involve any of these special uses?",hintZh:"用于提示专项规则、并行法规或例外条件。",hintEn:"Used to flag specific rules, parallel legislation or exceptions.",options:useOptions},
use_mode:{kind:"Single",zh:"该包装配置的使用方式是什么？",en:"What is the use mode of this packaging configuration?",hintZh:"重复使用意向不等于已建立重复使用系统；如同一包装有不同使用路径，请分别运行。",hintEn:"Re-use intent does not establish an operational system. Run separate assessments for different use routes.",options:useModeOptions},
restricted_formats:{kind:"Multi",zh:"A. 是否涉及 PPWR Annex V 的限制场景？",en:"A. Does a PPWR Annex V restricted scenario apply?",hintZh:"例外仍需结合用途和成员国条件核验。",hintEn:"Exceptions still require review of use and Member-State conditions.",options:restrictedFormatOptions},
sup_formats:{kind:"Multi",zh:"B. 是否属于 SUP 指令的相关产品格式？",en:"B. Does a relevant SUP Directive product format apply?",hintZh:"按产品格式和容量选择，不与上组互斥。",hintEn:"Select by product format and capacity; this is not mutually exclusive with group A.",options:supFormatOptions},
compostability_status:{kind:"Single",zh:"是否属于 Article 9 指定形式，或计划声明可堆肥？",en:"Is it an Article 9 specified format, or is a compostability claim planned?",hintZh:"其他生物降解包装原则上仍需面向材料回收设计。",hintEn:"Other biodegradable packaging generally remains subject to design for material recycling.",options:compostOptions},
epr_route:{kind:"Single",zh:"本次评估的主要投放或销售路径是什么？",en:"What is the main placing or sales route for this assessment?",hintZh:"只选一条主要路径；不同路径应分别运行。结果仅筛查 EPR，不直接确定生产者身份。",hintEn:"Select one main route; run separately for another route. This screens EPR and does not determine producer status.",options:eprRouteOptions},
evidence_available:{kind:"Multi",zh:"可选：目前已掌握哪些资料？",en:"Optional: which evidence is currently available?",hintZh:"可直接生成结果。本题只反映准备度，不参与法律适用判断；已取得也不等于已核验。",hintEn:"You may generate the result without selecting anything. This only shows readiness and does not affect legal screening; available does not mean verified.",options:evidenceOptions}};
export {initialAnswers,assessmentSteps,timingContextByKey,exclusiveValues,relevantFillingTypes,manufacturerFollowUpRoles};
