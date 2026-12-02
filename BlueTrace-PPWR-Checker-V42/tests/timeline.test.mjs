import assert from 'node:assert/strict'
import test from 'node:test'
import { events, faq } from '../dist/assets/content.mjs'

function milestone(title) {
  const found = events.find(event => event.title[1] === title)
  assert.ok(found, title)
  return found
}

test('timeline and FAQs contain sourced, bilingual entries in chronological order', () => {
  assert.equal(events.length, 40)
  assert.equal(faq.length, 10)
  const dates = events.map(event => event.date)
  assert.deepEqual(dates, [...dates].sort())
  const permittedKinds = ['milestone', 'business', 'authority', 'conditional']
  for (const event of events) {
    assert.ok(permittedKinds.includes(event.kind))
    assert.equal(new Date(event.date).toISOString().slice(0, 10), event.date)
  }
  for (const entry of [...events, ...faq]) {
    assert.ok(entry.ref)
    const url = new URL(entry.link)
    assert.equal(url.protocol, 'https:')
    assert.match(url.hostname, /\.europa\.eu$/)
    for (const field of [entry.title ?? entry.q, entry.body ?? entry.a]) {
      assert.equal(field.length, 2)
      assert.match(field[0], /\p{Script=Han}/u)
      assert.match(field[1], /[a-z]/i)
    }
  }
})

test('reusable status has an earlier cutoff than general application', () => {
  const reusable = milestone('Entry into force and the cutoff for reusable packaging')
  assert.equal(reusable.date, '2025-02-11')
  assert.match(reusable.ref, /11\(1\).*15\(9\).*71/)
  assert.match(reusable.body[1], /on or after/)
  assert.equal(milestone('General application and conformity documentation').date, '2026-08-12')
})

test('EU drafting dates and earliest operator dates have separate classifications and triggers', () => {
  const drafting = milestone('Statutory deadline for EU packaging labelling rules')
  assert.equal(drafting.kind, 'authority')
  assert.equal(drafting.date, '2026-08-12')
  const limits = [
    ['Earliest start for harmonised material labels', '2028-08-12', /24 months/, /24 个月/],
    ['Earliest start for reuse labels', '2029-02-12', /30 months/, /30 个月/],
    ['EU rules for voluntary recycled-content labels', '2028-08-12', /24 months/, /24 个月/],
    ['Earliest use of the EU recycled-content method', '2029-01-01', /24 months/, /24 个月/],
    ['First minimum recycled-content targets', '2030-01-01', /three years/, /3 年/],
    ['Design for recycling must reach grade A, B or C', '2030-01-01', /24 months/, /24 个月/],
    ['50% cap on void space in grouped, transport and e-commerce packs', '2030-01-01', /three years/, /3 年/],
    ['Earliest start of the recycling-at-scale condition', '2035-01-01', /five years/, /5 年/]
  ]
  for (const [title, date, enInterval, zhInterval] of limits) {
    const event = milestone(title)
    assert.equal(event.kind, 'conditional', title)
    assert.equal(event.date, date)
    assert.match(event.body[1], /later of/)
    assert.match(event.body[1], enInterval)
    assert.match(event.body[0], /较晚者/)
    assert.match(event.body[0], zhInterval)
  }
  const collection = milestone('Packaging must support separate collection and sorting')
  assert.equal(collection.kind, 'business')
  assert.equal(collection.date, '2035-01-01')
})

test('PFAS limits, total fluorine evidence, and the two crystal-glass deadlines are distinct', () => {
  const pfas = milestone('Heavy metals and PFAS in food-contact packaging')
  for (const text of pfas.body) {
    for (const value of ['100 mg/kg', '25 ppb', '250 ppb', '50 ppm', '50 mg/kg']) assert.ok(text.includes(value))
  }
  assert.match(pfas.body[1], /precursor degradation/)
  const crystal = milestone('Temporary derogation for certain crystal glass')
  assert.equal(crystal.date, '2026-10-29')
  assert.match(crystal.body[0], /2028 年 12 月 31 日.*该日前.*2029 年 12 月 31 日/)
  assert.match(crystal.body[1], /31 December 2028.*before that date.*31 December 2029/)
  assert.match(crystal.link, /32026D1948/)
})

test('the SUP amendment date is from Article 71 and the inconsistent guidance on XPS is visible', () => {
  const amended = milestone('Single-use plastics directive restrictions expand')
  assert.equal(amended.date, '2029-02-12')
  assert.match(amended.body[0], /EPS.*既有禁令.*XPS.*2030 年 1 月 1 日.*主法/)
  assert.match(amended.body[1], /existing EPS.*XPS.*1 January 2030.*follows the Regulation/)
  assert.match(amended.ref, /67\(5\), 71/)
})

test('reuse reporting and waste targets are attributed to the responsible actor', () => {
  const report = milestone('First annual reuse-target report due')
  assert.equal(report.kind, 'business')
  assert.equal(report.date, '2031-06-30')
  assert.match(report.body[1], /2030.*six months/)
  const goal = milestone('Member States’ packaging recycling target reaches 70%')
  assert.equal(goal.kind, 'authority')
  assert.equal(goal.date, '2030-12-31')
  const transport = milestone('Reuse targets for transport packaging')
  for (const value of ['40%', '100%', '1,000 kg']) {
    assert.ok(transport.body.every(text => text.includes(value)))
  }
})

test('first and second post-consumer recycled content targets preserve thresholds and averaging scope', () => {
  for (const [title, percentages] of [
    ['First minimum recycled-content targets', ['30%', '10%', '35%']],
    ['Second minimum recycled-content targets', ['50%', '25%', '65%']]
  ]) {
    const row = milestone(title)
    assert.match(row.body[0], /消费后再生/)
    assert.match(row.body[1], /post-consumer/i)
    for (const value of percentages) assert.ok(row.body.every(text => text.includes(value)))
    assert.match(row.body[1], /plant and year/)
  }
  assert.match(milestone('Minimise packaging weight and volume').ref, /70\(1\)\(b\)/)
})

test('method deadlines and repeal or review dates are distinct from operator start dates', () => {
  const expected = [
    ['Deadline for EU minimum rotations for common reusable formats', '2027-02-12', 'authority', '11(1)(b), (2)'],
    ['Deadline for the EU empty-space calculation method', '2028-02-12', 'authority', '24(1)–(2)'],
    ['Repeal of the previous packaging material identification decision', '2028-08-12', 'milestone', '70(2)'],
    ['Deadline for the EU recycling-at-scale assessment method', '2030-01-01', 'authority', '6(2)(b), (5)'],
    ['Deadline for the EU review of food-contact PFAS limits', '2030-08-12', 'authority', '5(5)']
  ]
  for (const [title, date, kind, article] of expected) {
    const event = milestone(title)
    assert.equal(event.date, date)
    assert.equal(event.kind, kind)
    assert.ok(event.ref.includes(article))
  }
  const voidCap = milestone('50% cap on void space in grouped, transport and e-commerce packs')
  assert.match(voidCap.body[0], /销售包装作电商包装/)
  assert.match(voidCap.body[1], /sales packaging as e-commerce packaging/)
})
