const choiceLabels = {
  batch: ['批量识别包装合规要求', 'Screen packaging requirements in bulk'],
  bom: ['建立包装 BOM 及材料数据库', 'Build a packaging BOM and materials database'],
  evidence: ['收集和管理供应商合规资料', 'Collect and manage supplier compliance evidence'],
  technical: ['生成技术文件及符合性声明（DoC）', 'Generate technical documentation and declarations of conformity (DoC)'],
  epr: ['包装 EPR 管理', 'Manage packaging EPR'],
  other: ['其他', 'Other']
};
const features = [
  ['包装数据管理', 'Packaging Data'],
  ['合规资料管理', 'Compliance Evidence'],
  ['技术文件生成', 'Technical Documentation']
];

export function betaSection(lang) {
  const en = lang === 'en';
  const t = (zh,english) => en ? english : zh;
  const featureList = features.map(([zh,english]) =>
    '<li><strong>'+t(zh,english)+'</strong>'+(en?'':'<span lang="en">'+english+'</span>')+'</li>'
  ).join('');
  const choices = Object.entries(choiceLabels).map(([id,labels]) =>
    '<label class="btb-choice"><input type="checkbox" name="interest" value="'+id+'"><span>'+labels[Number(en)]+'</span></label>'
  ).join('');
  return `<section class="btb" aria-labelledby="btb-title">
    <p class="btb-label" lang="${en?'en':'zh-CN'}">BLUE TRACE <span>·</span> ${t('即将推出','COMING SOON')}</p>
    <h2 id="btb-title">${t('从识别合规要求，<wbr>到落实合规管理。','From identifying requirements <wbr>to managing packaging compliance.')}</h2>
    <p class="btb-lead">${t('蓝迹正在开发下一阶段的包装合规工具，帮助企业管理包装数据、收集供应商资料，并准备合规技术文件。','BlueTrace is developing tools to help businesses manage packaging data, collect supplier evidence and prepare technical documentation.')}</p>
    <ul class="btb-features">${featureList}</ul>
    <button class="btb-primary" type="button" data-beta-open aria-haspopup="dialog" aria-controls="btb-dialog">${t('申请产品内测','Apply for the product beta')}</button>
    <p class="btb-caption">${t('优先体验新功能，参与产品共创。','Try new features early and help shape the product.')}</p>
    <dialog id="btb-dialog" class="btb-dialog" aria-labelledby="btb-form-title" aria-describedby="btb-form-intro">
      <div class="btb-sheet">
        <button type="button" data-beta-close class="btb-close" aria-label="${t('关闭窗口','Close dialog')}">×</button>
        <h2 id="btb-form-title" tabindex="-1">${t('参与蓝迹产品内测','Join the BlueTrace product beta')}</h2>
        <p id="btb-form-intro" class="btb-form-intro">${t('与我们一起打造更贴合企业实际业务需求的包装合规工具。','Help shape packaging compliance tools around the work your business does.')}</p>
        <form class="btb-form" method="dialog" autocomplete="off">
          <fieldset><legend>${t('您希望解决哪些问题？','What would you like to solve?')} <small>${t('选填，可多选','Optional · select any')}</small></legend>
            <div class="btb-choices">${choices}</div>
            <div data-beta-other-wrap hidden><label class="btb-field"><span>${t('其他需求（选填）','Other needs (optional)')}</span><textarea name="other" rows="2" maxlength="1000" disabled></textarea></label></div>
          </fieldset>
          <label class="btb-field"><span>${t('联系方式','Contact details')} <small>${t('必填','Required')}</small></span><input name="contact" type="text" required maxlength="200" placeholder="${t('邮箱、微信号或电话号码，任选一种','Email, WeChat ID or phone number')}" aria-describedby="btb-consent"></label>
          <p id="btb-consent" class="btb-fine">${t('提交即表示您同意蓝迹为产品内测及相关需求沟通联系您。我们不会将您的联系方式用于未经授权的其他用途。','By submitting, you agree that BlueTrace may contact you about the product beta and your related needs. We will not use your contact details for other purposes without your permission.')}</p>
          <div class="btb-submit"><button type="submit" class="btb-primary">${t('提交申请','Submit application')}</button></div>
          <p class="btb-feedback" role="status" aria-live="polite"></p>
          <label class="btb-field" data-beta-manual hidden><span>${t('选择并复制申请内容','Select and copy your application')}</span><textarea readonly rows="5"></textarea></label>
        </form>
      </div>
    </dialog>
  </section>`;
}

const channels = new Map([
  ['wechat','WeChat'], ['weixin','WeChat'], ['weixin_gzh','WeChat'], ['xiaohongshu','Xiaohongshu'],
  ['xhs','Xiaohongshu'], ['小红书','Xiaohongshu'], ['公众号','WeChat'], ['linkedin','LinkedIn'], ['bluetrace','BlueTrace']
]);
export function betaChannel(search) {
  const value = new URLSearchParams(search).get('utm_source')?.trim().toLowerCase();
  return channels.get(value) || null;
}

// A same-origin landing page may carry the campaign label when the checker URL has none.
// Only a known channel leaves this function. Do not retain URLs or arbitrary campaign values.
export function applicationChannel(current, referrer) {
  const page=new URL(current);
  const own=betaChannel(page.search);
  if(own || !referrer)return own;
  try {
    const landing=new URL(referrer);
    return landing.origin===page.origin ? betaChannel(landing.search) : null;
  }catch{return null;}
}

export function betaPayload(formData, {time,channel}) {
  const interests = Object.keys(choiceLabels).filter(id=>formData.getAll('interest').includes(id));
  return {
    contact: String(formData.get('contact') || '').trim(),
    feature_interests: interests,
    other_needs: interests.includes('other') ? String(formData.get('other') || '').trim() : '',
    submitted_at: time,
    source: {entry:'checker_results', channel}
  };
}

export function bindBeta(parent,lang) {
  const box=parent.querySelector('.btb');
  if(!box)return;
  const t = (zh,en) => lang==='en'?en:zh;
  const dlg=box.querySelector('dialog'), form=dlg.querySelector('form');
  const opener=box.querySelector('[data-beta-open]'), closer=dlg.querySelector('[data-beta-close]');
  const extra=dlg.querySelector('[data-beta-other-wrap]'), other=extra.querySelector('textarea');
  const manual=dlg.querySelector('[data-beta-manual]'), selection=manual.querySelector('textarea');
  const feedback=dlg.querySelector('[role=status]'), submit=form.querySelector('button[type=submit]');
  const contact=form.elements.namedItem('contact');
  let session=0, busy=false;
  function clearFeedback() {
    feedback.textContent='';
    manual.hidden=true;
    selection.value='';
    contact.setCustomValidity('');
  }
  opener.addEventListener('click',()=>{
    dlg.showModal();
    dlg.querySelector('h2').focus();
  });
  closer.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',()=>{
    ++session;
    form.reset(); other.disabled=true; extra.hidden=true;
    clearFeedback();
    busy=false; submit.disabled=false;
    opener.focus();
  });
  form.addEventListener('input',clearFeedback);
  form.addEventListener('change',()=>{
    const checked=form.querySelector('input[value=other]').checked;
    extra.hidden=!checked; other.disabled=!checked;
    if(!checked)other.value='';
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    clearFeedback();
    const data=betaPayload(new FormData(form),{time:new Date().toISOString(),channel:applicationChannel(location.href,document.referrer)});
    if(!data.contact){
      contact.setCustomValidity(t('请填写一种联系方式。','Enter a way to contact you.'));
      contact.reportValidity(); return;
    }
    const value=JSON.stringify(data,null,2);
    const attempt=session;
    busy=true; submit.disabled=true;
    try {
      if(!navigator.clipboard?.writeText)throw new Error('manual');
      await navigator.clipboard.writeText(value);
      if(attempt===session)feedback.textContent=t('申请内容已复制，蓝迹尚未收到申请。','Application copied. BlueTrace has not received it.');
    }catch{
      if(attempt===session){
        manual.hidden=false; selection.value=value; selection.focus(); selection.select();
        feedback.textContent=t('请手动复制下方内容。蓝迹尚未收到申请。','Copy the text below manually. BlueTrace has not received it.');
      }
    }finally{
      if(attempt===session){busy=false; submit.disabled=false;}
    }
  });
}
