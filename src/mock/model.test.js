import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelOrder, deleteEvent, emptyData, eventErrors, publicEvents, purchase, remaining, saveEvent, saleError } from './model.js';
const now = new Date('2026-12-10T12:00:00').getTime();
const event = { id: 'event', title: '시연', club: '동아리', venue: '테스트', description: '예시', poster: 'data:image/jpeg;base64,test', date: '2026-12-20T19:00', saleStart: '2026-12-01T09:00', saleEnd: '2026-12-19T19:00', price: 10000, seating: 'assigned', rows: 2, columns: 3, excluded: ['A3'], status: 'published' };
const request = { id: 'order', eventId: 'event', name: '테스트', email: 'test@example.com', seats: ['A1', 'A2'], price: 10000, token: 'token' };
const initial = () => saveEvent(emptyData(), event);

test('upcoming and past events exclude private entries and sort by performance time', () => {
  const data = { orders: [], events: [
    { ...event, id: 'later', date: '2026-12-21T19:00' },
    { ...event, id: 'hidden', status: 'hidden' },
    { ...event, id: 'draft', status: 'draft' },
    { ...event, id: 'invalid', date: '' },
    { ...event, id: 'earlier', date: '2026-12-19T19:00', club: '다른 동아리' },
    { ...event, id: 'past', date: '2026-12-09T19:00' },
    { ...event, id: 'boundary', date: '2026-12-10T12:00' },
  ] };
  const originalIds = data.events.map(e => e.id);
  assert.deepEqual(publicEvents(data, { now }).map(e => e.id), ['earlier', 'later']);
  assert.deepEqual(publicEvents(data, { now, period: 'past' }).map(e => e.id), ['boundary', 'past']);
  assert.deepEqual(publicEvents(data, { now, club: '다른 동아리' }).map(e => e.id), ['earlier']);
  assert.deepEqual(data.events.map(e => e.id), originalIds);
});

test('delete only removes the selected event without touching other events or orders', () => {
  const data = saveEvent(initial(), { ...event, id: 'other' });
  const next = deleteEvent(data, 'event');
  assert.deepEqual(next.events.map(e => e.id), ['other']);
  assert.equal(next.orders, data.orders);
  assert.equal(data.events.length, 2);
  assert.throws(() => deleteEvent(next, 'event'), /이미 삭제/);
});

test('deletion refuses active orders even when the event is hidden', () => {
  const paid = purchase(initial(), request, now);
  assert.throws(() => deleteEvent(paid, event.id), /취소되지 않은 예매/);
  const hidden = saveEvent(paid, { ...event, status: 'hidden' });
  assert.throws(() => deleteEvent(hidden, event.id), /취소되지 않은 예매/);
});

test('deletion allows all cancelled orders and preserves their ticket snapshots', () => {
  const cancelled = cancelOrder(purchase(initial(), request, now), request.id);
  for (const status of ['published', 'hidden']) {
    const data = saveEvent(cancelled, { ...event, status });
    const deleted = deleteEvent(data, event.id);
    assert.equal(deleted.events.length, 0);
    assert.deepEqual(deleted.orders, cancelled.orders);
    assert.equal(deleted.orders[0].title, event.title);
    assert.equal(deleted.orders[0].status, 'cancelled');
  }
  const newlyBooked = purchase(cancelled, { ...request, id: 'new-order' }, now);
  assert.throws(() => deleteEvent(newlyBooked, event.id), /취소되지 않은 예매/);
});
test('registration notice removes completed fields and accepts a free ticket', () => {
  const partial = { ...event, venue: ' ', description: '', poster: '', price: 0 };
  assert.deepEqual(Object.keys(eventErrors(partial)), ['description', 'venue', 'poster']);
  assert.deepEqual(Object.keys(eventErrors({ ...partial, description: '소개', poster: event.poster })), ['venue']);
  assert.deepEqual(eventErrors({ ...event, price: 0 }), {});
  assert.ok(eventErrors({ ...event, price: '' }).price);
});
test('draft only requires title while publish validates dates and optional URL', () => {
  assert.deepEqual(eventErrors({ title: '임시 공연' }, 'draft'), {});
  assert.ok(eventErrors({ title: ' ' }, 'draft').title);
  assert.ok(eventErrors({ ...event, saleEnd: event.saleStart }).saleEnd);
  assert.ok(eventErrors({ ...event, contact: 'https://' }).contact);
  assert.deepEqual(eventErrors({ ...event, contact: 'https://example.com' }), {});
});
test('purchase persists seat and price snapshot, prevents duplicate order', () => {
  const data = purchase(initial(), request, now);
  assert.equal(remaining(data, event), 3); assert.equal(data.orders[0].total, 20000);
  assert.equal(purchase(data, request, now).orders.length, 1);
});
test('sold, excluded, nonexistent and duplicate seats are rejected', () => {
  const data = purchase(initial(), request, now);
  for (const seats of [['A1'], ['A3'], ['Z1'], ['B1', 'B1']]) assert.throws(() => purchase(data, { ...request, id: 'other', seats }, now));
});
test('cancellation returns seats exactly once and permits new order', () => {
  let data = purchase(initial(), request, now);
  data = cancelOrder(cancelOrder(data, 'order'), 'order');
  assert.equal(remaining(data, event), 5);
  data = purchase(data, { ...request, id: 'new-order' }, now);
  assert.equal(remaining(data, event), 3);
});
test('sale window, status, buyer and changed price validated at checkout', () => {
  for (const patch of [{ price: 1 }, { name: ' ' }, { email: 'bad' }, { seats: [] }]) assert.throws(() => purchase(initial(), { ...request, ...patch }, now));
  for (const patch of [{ closed: true }, { status: 'hidden' }, { saleStart: '2026-12-15T12:00' }, { saleEnd: '2026-12-09T12:00' }]) assert.ok(saleError({ ...event, ...patch }, now));
});
test('sold layout is locked but title edits do not change order snapshot', () => {
  const data = purchase(initial(), request, now);
  assert.throws(() => saveEvent(data, { ...event, columns: 4 }));
  assert.equal(saveEvent(data, { ...event, title: '수정' }).orders[0].title, '시연');
});
test('general admission capacity and integer limits enforced', () => {
  let data = saveEvent(emptyData(), { ...event, seating: 'general', capacity: 3 });
  data = purchase(data, { ...request, quantity: 2 }, now);
  assert.equal(data.orders[0].seats.length, 0);
  assert.throws(() => purchase(data, { ...request, id: 'next', quantity: 2 }, now));
  assert.throws(() => purchase(data, { ...request, id: 'next', quantity: 0.5 }, now));
});
