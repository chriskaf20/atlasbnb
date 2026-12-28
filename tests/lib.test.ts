// Tests de la logique métier (src/lib.ts) avec le lanceur intégré de Node : `npm test`.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_NIGHTS,
  addDays,
  dateRange,
  formatMoney,
  guestsParam,
  isDay,
  nightsBetween,
  norm,
  priceBreakdown,
  refundFor,
  stayError,
} from '../src/lib.ts'

// Lubumbashi, Paris, les Amériques (ouest de l'UTC) et la Nouvelle-Zélande (UTC+13 en décembre)
const ZONES = [
  'Africa/Lubumbashi',
  'Europe/Paris',
  'America/New_York',
  'America/Los_Angeles',
  'Pacific/Auckland',
]
function inZone<T>(tz: string, fn: () => T): T {
  const prev = process.env.TZ
  process.env.TZ = tz
  try {
    return fn()
  } finally {
    if (prev === undefined) delete process.env.TZ
    else process.env.TZ = prev
  }
}

test('dateRange donne les mêmes nuits dans tous les fuseaux horaires', () => {
  for (const tz of ZONES) {
    assert.deepEqual(
      inZone(tz, () => dateRange('2026-12-20', '2026-12-23')),
      ['2026-12-20', '2026-12-21', '2026-12-22'],
      tz,
    )
    assert.deepEqual(
      inZone(tz, () => dateRange('2026-12-30', '2027-01-02')),
      ['2026-12-30', '2026-12-31', '2027-01-01'],
      tz,
    )
    // Passage à l'heure d'été (Amériques : 14 mars 2027 ; Europe : 28 mars 2027)
    assert.deepEqual(
      inZone(tz, () => dateRange('2027-03-13', '2027-03-16')),
      ['2027-03-13', '2027-03-14', '2027-03-15'],
      tz,
    )
    assert.deepEqual(
      inZone(tz, () => dateRange('2027-03-27', '2027-03-30')),
      ['2027-03-27', '2027-03-28', '2027-03-29'],
      tz,
    )
    assert.equal(
      inZone(tz, () => nightsBetween('2027-03-13', '2027-03-16')),
      3,
      tz,
    )
    assert.equal(
      inZone(tz, () => addDays('2027-02-28', 1)),
      '2027-03-01',
      tz,
    )
  }
})

test('dateRange refuse les dates invalides et ne bloque pas sur une URL absurde', () => {
  assert.deepEqual(dateRange('2026-12-23', '2026-12-20'), [])
  assert.deepEqual(dateRange('nimporte', '2026-12-20'), [])
  const t = Date.now()
  assert.ok(dateRange('2026-01-01', '9999-01-01').length <= MAX_NIGHTS * 5)
  assert.ok(Date.now() - t < 2000)
})

test('isDay', () => {
  assert.ok(isDay('2028-02-29'))
  assert.ok(!isDay('2027-02-29'))
  assert.ok(!isDay('2026-13-01'))
  assert.ok(!isDay('20-12-2026'))
  assert.ok(!isDay(null))
})

test('priceBreakdown : nuits, réductions, prix personnalisés, aucun NaN', () => {
  const l = { price: 100, cleaning: 20 }
  assert.deepEqual(priceBreakdown(l, '2027-01-10', '2027-01-13'), {
    n: 3,
    base: 300,
    nightly: 100,
    discount: 0,
    cleaning: 20,
    service: 36,
    total: 356,
  })
  const week = priceBreakdown(l, '2027-01-10', '2027-01-17')
  assert.equal(week.discount, 56) // 8 % de 700
  assert.equal(priceBreakdown(l, '2027-01-01', '2027-01-29').discount, 420) // 15 % de 2 800
  assert.equal(priceBreakdown(l, '2027-01-10', '2027-01-12', { '2027-01-11': 150 }).base, 250)
  const none = priceBreakdown(l, '2027-01-10', '2027-01-10')
  assert.equal(none.n, 0)
  assert.equal(none.nightly, 100)
})

test('stayError vérifie dates, durée, disponibilité et capacité', () => {
  const l = { minNights: 2, guests: 4 }
  const today = '2027-01-01'
  const free = new Set<string>()
  assert.equal(stayError(l, '2027-01-10', '2027-01-13', 2, free, today), null)
  assert.match(stayError(l, null, '2027-01-13', 2, free, today)!, /Choisissez/)
  assert.match(stayError(l, '2026-12-20', '2026-12-23', 2, free, today)!, /passée/)
  assert.match(stayError(l, '2027-01-13', '2027-01-13', 2, free, today)!, /suivre/)
  assert.match(stayError(l, '2027-01-10', '2027-01-11', 2, free, today)!, /minimum de 2/)
  assert.match(stayError(l, '2027-01-10', '2028-06-01', 2, free, today)!, /limités/)
  assert.match(stayError(l, '2027-01-10', '2027-01-13', 5, free, today)!, /4 voyageurs maximum/)
  assert.match(stayError(l, '2027-01-10', '2027-01-13', 0, free, today)!, /au moins un/)
  const taken = new Set(['2027-01-11'])
  assert.match(stayError(l, '2027-01-10', '2027-01-13', 2, taken, today)!, /plus disponibles/)
  // Le jour de départ peut être la première nuit d'une autre réservation
  assert.equal(stayError(l, '2027-01-08', '2027-01-11', 2, taken, today), null)
})

test('refundFor suit les conditions affichées', () => {
  assert.equal(refundFor('flexible', 400, 1), 400)
  assert.equal(refundFor('flexible', 400, 0), 0)
  assert.equal(refundFor('moderate', 400, 5), 400)
  assert.equal(refundFor('moderate', 400, 4), 200)
  assert.equal(refundFor('strict', 400, 7), 200)
  assert.equal(refundFor('strict', 400, 6), 0)
})

test('formatMoney', () => {
  assert.equal(formatMoney(1234, 'USD'), '$1\u202f234')
  assert.equal(formatMoney(100, 'CDF'), '285\u202f000 FC')
  assert.equal(formatMoney(100, 'EUR'), '92 €')
})

test('guestsParam et norm', () => {
  assert.equal(guestsParam(new URLSearchParams('adults=2&children=1')), 3)
  assert.equal(guestsParam(new URLSearchParams('guests=4')), 4)
  assert.equal(guestsParam(new URLSearchParams('adults=abc')), 0)
  assert.equal(norm('Écolodge en pleine NATURE'), 'ecolodge en pleine nature')
})
