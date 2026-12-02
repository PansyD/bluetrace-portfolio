import {changeCapacity,confirmedMaker,customerRole,euImporter,materialOnly,scopeEnd} from './questionnaire.mjs';
import {countries} from './screening.mjs';

// Read the same normalized transaction and findings used to build the action plan.
export function roleSummary(a,rows,lang) {
  const t=(zh,en)=>lang==='en'?en:zh;
  if(scopeEnd(a))return t('本次未识别 PPWR 角色','No PPWR role identified within this scope');
  const roles=[];
  const add=(zh,en)=>roles.push(t(zh,en));
  const activity=(...ids)=>ids.some(id=>a.Q5?.includes(id));
  const hasRef=ref=>rows.some(r=>r.ref===ref);
  const issuer=customerRole(a);
  const crossSupplier=a.B2==='own'&&a.B4==='micro'&&a.B5==='eu';
  const sameSupplier=a.B2==='own'&&a.B4==='micro'&&a.B5==='same'&&countries.includes(a.Q4);
  const changes=changeCapacity(a)&&a.B3?.some(k=>['brand','modify'].includes(k));
  const producerCandidate=hasRef('Art. 3(1)(15), 44–46');
  const scopeUnclear=a.Q1==='unknown'||a.Q2?.some(k=>['unknown','material'].includes(k))&&a.B1!=='pack'&&!materialOnly(a);

  if(materialOnly(a))add('包装材料或部件供货方','Packaging material or component supplier');
  else {
    if(issuer==='duties'||issuer==='dutiesCheckPlace'){
      add('包装供应商（承担第 15 条制造商义务）','Packaging supplier with Article 15 manufacturer obligations');
      if(issuer==='dutiesCheckPlace')add('制造商身份待确认','Manufacturer identity to confirm');
    }else{
      if(crossSupplier)add('制造商（第 15 条义务由欧盟包装供应商承担）','Manufacturer (EU packaging supplier assumes Article 15 obligations)');
      else if(confirmedMaker(a))add('制造商','Manufacturer');
      else if(sameSupplier)add('委托方（包装供应商是制造商）','Commissioning party (packaging supplier is the manufacturer)');
      else if(issuer==='verify'||a.B2==='own'||activity('make')&&!a.B2||a.B2==='unknown')add('制造商身份待确认','Manufacturer identity to confirm');
      else if(a.B2==='customer')add('受托生产方','Contract producer');
      if(activity('supply')||a.clientScope==='pack'&&issuer!=='manufacturer')add('包装或材料供货方','Packaging or material supplier');
    }
    if(euImporter(a))add('欧盟进口商','EU importer');
    else if(activity('import'))add('欧盟进口主体待确认','EU importing entity to confirm');
    if(activity('resell','resellOnly')&&!euImporter(a)&&!confirmedMaker(a)){
      if(activity('import')&&a.Q4==='unknown'||a.B2==='own'&&!sameSupplier)add('分销商身份待确认','Distributor status to confirm');
      else add('分销商','Distributor');
    }
    if(changes&&!confirmedMaker(a)){
      if(a.B4==='regular'||a.B4==='micro'&&a.B5==='outside')add('视为制造商（承担第 15 条义务）','Deemed manufacturer with Article 15 obligations');
      else if(a.B4==='micro'&&['same','eu'].includes(a.B5))add('第 15 条义务由欧盟包装供应商承担','EU packaging supplier assumes Article 15 obligations');
      else add('第 15 条义务承担方待确认','Article 15 responsibility to confirm');
    }
    if(activity('fulfil')){
      const result=rows.find(r=>r.supplement&&(r.article===20||r.ref.includes('2019/1020')));
      if(result?.article===20)add('履约服务商','Fulfilment service provider');
      else if(a.B8services?.includes('carrier'))add('承运服务提供方','Carrier');
      else if(result?.group==='check')add('履约服务商身份待确认','Fulfilment provider status to confirm');
      else add('物流服务提供方','Logistics provider');
    }
    if(activity('mandate')){
      if(['manufacturer','both'].includes(a.B26))countries.includes(a.Q4)
        ?add('制造商授权代表','Manufacturer’s authorised representative'):add('制造商授权代表资格待确认','Manufacturer’s representative status to confirm');
      if(['epr','both'].includes(a.B26))countries.includes(a.Q4)&&a.Q4===a.Q1dest
        ?add('目的国 EPR 授权代表（需核对委托方设立地）','Destination EPR representative (verify the producer’s establishment)'):add('目的国 EPR 授权代表资格待确认','Destination EPR representative status to confirm');
      if(!['manufacturer','epr','both'].includes(a.B26))add('授权范围待确认','Mandate to confirm');
    }
    if(a.unpack==='yes'&&a.B7use==='own')add('最终用户（拆包自用）','End user (unpacking for own use)');
    if(a.B16==='yes')add('包装装填方','Packaging filler');
    if(a.transportUser==='yes')add('运输或组合包装使用方','Transport or grouped packaging user');
    if(a.finalDrink==='yes')add('饮料最终分销商','Final beverage distributor');
    if(a.B15==='outlet')add('外带餐饮最终分销商','Final takeaway distributor');
    if(producerCandidate)add('可能为目的国包装生产者（EPR）','Possible destination packaging producer (EPR)');
    else if(a.unpack==='yes'&&a.B7use!=='own'||activity('unknown')&&a.Q6==='unknown')add('目的国包装生产者（EPR）身份待确认','Destination packaging producer (EPR) status to confirm');
  }
  if(!roles.length)return t('现有信息不足，角色待确认','More information is needed to identify your role');
  const summary=[...new Set(roles)].join(' · ');
  if(scopeUnclear)return t('若本次属于欧盟市场包装：','If this is packaging supplied in the EU: ')+summary;
  return summary;
}
