// A progress answer describes the stated availability of a record. It never decides regulatory scope.
export const progressOptions = [
  {id:'ready',label:['已有','Available']},
  {id:'started',label:['准备中','In progress']},
  {id:'missing',label:['尚未准备','Not started']},
  {id:'unknown',label:['不清楚','Not sure']}
];

const records = {
  spec: [['包装规格与部件清单（BOM）','Packaging specification and component list (BOM)'],['列出这款包装的部件、材料、重量和版本。','List the components, materials, weights and version of this pack.']],
  evidence: [['材料合规依据（如供应商声明、适用的检测报告）','Material evidence, such as supplier declarations or relevant test reports'],['把材料依据对应到实际部件，标出缺少依据的材料或用途。','Match evidence to the actual parts and flag materials or uses without support.']],
  technical: [['这款包装的技术文件','Technical documentation for this packaging'],['按这款包装的适用要求整理设计说明、评估方法和支持证据。','Assemble the design description, assessment methods and evidence for the requirements that apply to this pack.']],
  declaration: [['欧盟符合性声明（DoC）','EU declaration of conformity (DoC)'],['确认评估已证明符合适用要求后，由有权签署的人签发声明。','Once the assessment demonstrates conformity, arrange for an authorised signatory to issue the declaration.']],
  access: [['制造商技术文件的调取方式','Access to the manufacturer’s technical documentation'],['与制造商确认技术文件已编制，记录监管部门要求调阅时的联系人和调取方式。','Confirm the manufacturer has prepared the file and record how to obtain it for an authority.']],
  copy: [['制造商出具的欧盟符合性声明副本','Copy of the manufacturer’s EU declaration of conformity'],['取得与进口型号对应的声明副本，并安排留存。','Obtain and retain the declaration matching the imported packaging type.']],
  distribution: [['供货前核验记录（标识、经营者信息及生产者登记）','Pre-supply checks of markings, operator details and producer registration'],['按目的国核对生产者登记、适用标识及制造商和进口商信息，记录核验结果。','Check producer registration in the destination, applicable markings and operator details, then record the checks.']],
  mandate: [['书面授权及职责范围','Written mandate and assigned tasks'],['把委托方、授权范围和负责保管的资料与书面授权逐项核对。','Check the principal, assigned tasks and records to keep against the written mandate.']]
};

export function documentProgressField(ids) {
  return {id:'documentProgress',type:'progress',optional:true,options:progressOptions,
    title:['针对这款包装，以下资料目前准备到哪一步了？','How far along are these records for this packaging?'],
    hint:['每项可单独选择，也可直接查看结果。无需上传文件。','Choose a status for any record, or go straight to your results. No file upload is needed.'],
    records:[...new Set(ids)].map(id=>({id,label:records[id][0]}))};
}

export function cleanProgress(field,value) {
  return Object.fromEntries(field.records.filter(r=>progressOptions.some(o=>o.id===value?.[r.id])).map(r=>[r.id,value[r.id]]));
}

const materialTasks=['supplier','materials','old-stock','parties','confirm-facts'];
const taskPreferences={
  spec:materialTasks, evidence:materialTasks,
  technical:['manufacture','parties'], declaration:['manufacture','parties'],
  access:['imports','parties'], copy:['imports','parties'], distribution:['resale','parties'], mandate:['mandate']
};

// Assign each eligible record to one matched activity, even when the business has several roles.
export function recordsByTask(ids,tasks){
  const assignments=new Map();
  for(const id of ids){
    const owner=taskPreferences[id].find(key=>tasks.has(key));
    if(!owner)continue;
    if(!assignments.has(owner))assignments.set(owner,[]);
    assignments.get(owner).push(id);
  }
  return assignments;
}

const nextStep={
  spec:{
    short:['包装规格与部件清单','the packaging specification and BOM'],
    ready:['核对已有规格和部件清单是否对应本次交付版本。','Match the existing specification and BOM to the version being supplied.'],
    started:['补齐部件清单中缺少的材料、重量和版本信息。','Complete the missing material, weight and revision entries in the BOM.']
  },
  evidence:{
    short:['材料合规依据','the material evidence'],
    ready:['核对已有声明或报告覆盖的材料、用途和批次。','Check the materials, uses and lots covered by the available declarations or reports.'],
    started:['将已收到的依据对应到具体材料，补齐尚未覆盖的部分。','Match the evidence received to each material and fill the remaining gaps.']
  },
  technical:{
    short:['技术文件','the technical file'],
    ready:['核对已有技术文件是否覆盖本款包装的型号和版本。','Check that the existing technical file covers this packaging type and revision.'],
    started:['按本款包装适用的要求补齐技术文件中的评估结果和证据。','Complete the outstanding assessment results and evidence in the technical file.']
  },
  declaration:{
    short:['欧盟符合性声明','the EU declaration of conformity'],
    ready:['核对已签发声明的签署人、包装型号和所引用的技术文件。','Verify the signatory, packaging type and supporting file for the issued declaration.'],
    started:['把声明草稿与最终评估结果核对，证实符合适用要求后再签发。','Check the draft declaration against the final assessment and sign once conformity is demonstrated.']
  },
  access:{
    short:['技术文件调取方式','access to the technical file'],
    ready:['验证已记录的调取方式能取得该进口型号的技术文件。','Verify that the recorded access route retrieves the file for the imported type.'],
    started:['与制造商落实技术文件的调取联系人和交付方式。','Finalise the contact and retrieval arrangements for the manufacturer’s technical file.']
  },
  copy:{
    short:['制造商的声明副本','the manufacturer’s declaration copy'],
    ready:['核对留存的声明副本与本次进口型号一致。','Match the retained declaration copy to the type being imported.'],
    started:['跟进尚未收到或版本待确认的声明副本。','Follow up on the outstanding declaration copy or revision confirmation.']
  },
  distribution:{
    short:['供货前核验记录','the pre-supply check record'],
    ready:['核对已有记录仍覆盖本批包装的标识、制造商和进口商信息及目的国生产者登记。','Check that the existing record covers this batch’s markings, operator details and destination producer registration.'],
    started:['补完本批包装尚未核验的标识、经营者信息或目的国生产者登记。','Finish the outstanding marking, operator identification or destination registration checks for this batch.']
  },
  mandate:{
    short:['书面授权','the written mandate'],
    ready:['用已签授权书核对本次委托事项、适用国家和授权期限。','Check the assigned tasks, countries and validity period against the signed mandate.'],
    started:['与委托方确认未定的授权事项和适用国家，完成书面授权。','Agree the outstanding tasks and countries with the principal and finalise the written mandate.']
  }
};

function step(id,status){
  if(status==='ready'||status==='started')return nextStep[id][status];
  if(status==='unknown'){
    const [zh,en]=nextStep[id].short;
    return ['先向经办人确认'+zh+'的进度。','Ask the person responsible to confirm the status of '+en+'.'];
  }
  if(status==='missing')return records[id][1];
  // An unanswered row in a partly completed form has no reported progress.
  const [zh,en]=nextStep[id].short;
  return ['核实'+zh+'是否已具备。','Check the availability of '+en+'.'];
}

const combine=parts=>[0,1].map(n=>parts.filter(Boolean).map(p=>p[n]).join(n?' ':''));

export function documentAction(item,ids,a){
  const values=a.documentProgress||{};
  if(!ids.some(id=>values[id])){
    if(item.id==='materials')return combine([['按本款包装的规格和部件清单，核对每种用料对应的材料依据。','Use this packaging specification and BOM to check the evidence for each material.'],item.action]);
    return item.action;
  }
  const steps=ids.map(id=>step(id,values[id]));
  switch(item.id){
    case 'supplier':
      return combine([...steps,['交付时将对应版本的资料提供给制造商，换料或改版后更新受影响批次的资料。','Give the matching records to the manufacturer at delivery and update affected lots after material or design changes.']]);
    case 'manufacture':{
      const unresolved=item.rows.some(r=>r.ref.includes('Annex VII–VIII')&&r.group==='check');
      return combine([unresolved&&['先核实承担制造商义务的企业，由其办理以下事项。','First identify the responsible manufacturer to carry out these steps.'],...steps,['核对包装的批次标识和制造商联系方式。','Check the packaging lot identification and manufacturer contact details.']]);
    }
    case 'imports':
      return combine([['进口前核实制造商已完成符合性评估，核对实物标识及联系方式。','Before placement, verify the manufacturer’s conformity assessment, markings and contact details.'],...steps,['自投放之日起留存声明副本，并确保技术文件可调取。一次性包装为 5 年，再用包装为 10 年。','Retain the declaration and ensure file access for 5 years for single-use packaging or 10 for reusable packaging.']]);
    case 'resale':
      return combine([values.distribution==='unknown'&&item.action,...steps,values.distribution!=='unknown'&&['发现疑点时，先与上游核实再供货。','Resolve any doubts with the upstream operator before supply.']]);
    case 'mandate':{
      const delegated=a.B26==='both'?['分别核对保管制造商文件和办理目的国登记的权限。','Check the powers to hold manufacturer documents and handle destination registration separately.']
        :a.B26==='epr'?['核实代表是否设在登记目的国。','Verify that the representative is established in the country of registration.']
        :['明确由谁保管制造商声明并响应监管调阅。','Confirm who holds the manufacturer’s declaration and responds to authority requests.'];
      return combine([...steps,delegated]);
    }
    default:
      return combine([...steps,item.action]);
  }
}
