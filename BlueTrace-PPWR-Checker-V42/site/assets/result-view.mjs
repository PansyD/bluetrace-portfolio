import {betaSection} from './beta-application.mjs';
import { icon } from './icons.mjs';

const states = {
  action: { name: ['优先着手', 'Priorities'], symbol: 'tick' },
  check: { name: ['待确认', 'To confirm'], symbol: 'scan' },
  future: { name: ['准备或跟踪', 'Prepare or track'], symbol: 'calendar' },
  scope: { name: ['适用范围与角色', 'Scope and roles'], symbol: 'people' }
};
const taskStates = ['action', 'check', 'future'];
const htmlEscapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeText(text) {
  return String(text ?? '').replace(/[&<>"']/g, character => htmlEscapes[character]);
}

function definitionList(items) {
  return items.map(({ label, value }) =>
    `<div><dt>${escapeText(label)}</dt><dd>${escapeText(value)}</dd></div>`
  ).join('');
}

// Only the visible summary and action plan are shared with the PDF exporter.
export function resultContent({lang, plan = [], context = [], scopeOnly = false, scopeMessage = ''}) {
  const t = (zh, en) => lang === 'en' ? en : zh;
  const local = value => Array.isArray(value) ? t(...value) : value;
  const stages = plan.filter(stage => stage.items.length).map(stage => ({
    id: stage.id,
    title: local(stage.title),
    items: stage.items.map(item => ({
      group: item.group, when: local(item.when), title: local(item.title),
      action: local(item.action), citations: item.citations.map(({ref,link}) => ({ref,link}))
    }))
  }));
  const tasks = stages.flatMap(stage => stage.items);
  const work = stages.find(stage => stage.id === 'transaction');
  const years = stages.filter(stage => stage.id !== 'transaction');
  const sections = [];
  if (work) sections.push({
    kind: 'work', heading: t('按业务环节办理', 'Actions by business activity'),
    note: t('根据这笔业务的实际情况，在签约、选材或供货等相应环节处理以下事项。', 'Use the relevant step in this transaction, such as contracting, selecting materials or supplying the packaging, to decide when to act.'),
    stages: [work]
  });
  if (years.length) sections.push({
    kind: 'dates', heading: t('按法规适用日期核对', 'Requirements by start date'),
    note: t('对照这批包装的投放或使用时间，查看届时适用的要求。年份表示要求从何时开始适用。标有「最早」的日期还取决于欧盟配套法案。', 'Compare the date of placement or use with each requirement’s start date. A year marks when a requirement begins to apply. Dates marked “no earlier than” depend on further EU acts.'),
    stages: years
  });
  return {
    title: scopeOnly ? t('本次包装的识别结果。', 'Your packaging screening result.') : t('你的 PPWR 任务清单。', 'Your PPWR task list.'),
    summary: scopeOnly ? scopeMessage : t('按你填写的包装、业务和目的国，查看要做的事及对应条款。', 'See the actions and provisions for the packaging, activities and destination you selected.'),
    contextTitle: t('本次识别范围', 'Screening context'),
    context: context.filter(({value}) => value != null && value !== '').map(({label,value}) => ({label,value})),
    metrics: scopeOnly ? [] : taskStates.map(key => ({key, name: local(states[key].name), count: tasks.filter(item => item.group === key).length})),
    countNote: t('数字为本次待办数。', 'Counts show the tasks in your plan.'),
    planTitle: t('行动计划', 'Action plan'), actionLabel: t('企业要做什么', 'Your action'),
    checkLabel: t('待确认', 'To confirm'), sections
  };
}

export function renderResult(input) {
  const {lang, record = [], progressHTML = '', content = resultContent(input)} = input;
  const english = lang === 'en';
  const t = (zh, en) => english ? en : zh;
  function metric({key,name,count}) {
    const content = `<span class="br-stat-top">${icon(states[key].symbol)}<strong>${count}</strong></span>
      <span class="br-stat-label">${name}${count ? icon('next') : ''}</span>`;
    return count
      ? `<a class="task-metric br-stat br-${key}" href="#tasks-${key}" aria-label="${escapeText(english ? name + ', ' + count : name + '，' + count + '项')}">${content}</a>`
      : `<div class="br-stat br-${key}">${content}</div>`;
  }

  const firstInGroup = new Set();
  function task(item, sectionIndex, itemIndex) {
    const first = !firstInGroup.has(item.group);
    firstInGroup.add(item.group);
    const anchor = first ? 'tasks-' + item.group : 'task-' + sectionIndex + '-' + itemIndex;
    const refs = item.citations.map(({ref, link}) =>
      `<a href="${escapeText(link)}" target="_blank" rel="noopener noreferrer">${escapeText(ref)}</a>`
    ).join('');
    return `<li class="br-todo br-${escapeText(item.group)}" id="${anchor}" tabindex="-1">
      <div class="br-timing"><span class="br-when">${escapeText(item.when)}</span>
      ${item.group === 'check' ? `<small>${content.checkLabel}</small>` : ''}</div>
      <div class="br-duty"><h4>${escapeText(item.title)}</h4>
        <div class="br-refs" aria-label="${t('条款原文','Official provisions')}">${refs}</div>
        <div class="br-instruction">
          <strong>${content.actionLabel}</strong>
          <p>${escapeText(item.action)}</p>
        </div>
      </div>
    </li>`;
  }
  function panel(section) {
    const dated = section.kind === 'dates';
    const lists = section.stages.map(stage => {
      const key = stage.id;
      const list = `<ul class="br-agenda-items" role="list">${stage.items.map((item,i) => task(item,key,i)).join('')}</ul>`;
      return dated ? `<section class="br-year" aria-labelledby="year-${key}"><p class="br-year-title" id="year-${key}">${escapeText(stage.title)}</p>${list}</section>` : list;
    }).join('');
    return `<section class="br-track br-track-${section.kind}" aria-labelledby="track-${section.kind}">
      <h3 id="track-${section.kind}">${icon(dated ? 'calendar' : 'files')}${escapeText(section.heading)}</h3>
      <p class="br-plan-note">${escapeText(section.note)}</p>${lists}</section>`;
  }
  const overview = content.context;
  return `<section class="task-report bt-result wrap">
    ${progressHTML}
    <header class="br-hero${overview.length ? ' br-with-context' : ''}">
      <div class="br-hero-copy">
        <h1 tabindex="-1">${escapeText(content.title)}</h1>
        ${content.summary ? `<p class="br-intro">${escapeText(content.summary)}</p>` : ''}
        <button type="button" class="button primary br-pdf" data-result-pdf>${icon('export')}${t('下载 PDF','Download PDF')}</button>
        <span class="br-pdf-status" role="status"></span>
      </div>
      ${overview.length ? `<aside class="br-context" aria-labelledby="br-context-title">
        <h2 id="br-context-title">${content.contextTitle}</h2>
        <dl>${definitionList(overview)}</dl>
      </aside>` : ''}
    </header>
    ${content.metrics.length ? `<nav class="br-stats" aria-label="${t('按任务状态查看', 'Browse by task status')}">${content.metrics.map(metric).join('')}</nav>
      <p class="br-count-note">${content.countNote}</p>` : ''}
    ${content.sections.length ? `<section class="br-plan" aria-labelledby="br-plan-heading">
      <h2 id="br-plan-heading">${content.planTitle}</h2>
      ${content.sections.map(panel).join('')}
    </section>` : ''}
    <details class="br-record records"><summary>${t('查看问卷记录', 'Review your answers')}${icon('down')}</summary><dl>${definitionList(record)}</dl></details>
    <div class="br-bottom">
      <button type="button" class="br-text-button" id="edit">${t('修改答案', 'Edit answers')}</button>
    </div>
    ${betaSection(lang)}
  </section>`;
}
