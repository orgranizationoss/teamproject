export const emptyData = () => ({ events: [], orders: [] });
export const isPastEvent = (event, now = Date.now()) => new Date(event.date).getTime() <= now;
export function publicEvents(data, { club = '', period = 'upcoming', now = Date.now() } = {}) {
  return data.events.filter(event => event.status === 'published' && (!club || event.club === club)
    && Number.isFinite(new Date(event.date).getTime())
    && (period === 'past' ? isPastEvent(event, now) : !isPastEvent(event, now)))
    .sort((a, b) => (new Date(a.date) - new Date(b.date)) * (period === 'past' ? -1 : 1));
}
export const hasActiveOrders = (data, id) => data.orders.some(order => order.eventId === id && order.status !== 'cancelled');
export function deleteEvent(data, id) {
  if (!data.events.some(event => event.id === id)) throw new Error('이미 삭제되었거나 찾을 수 없는 공연입니다.');
  if (hasActiveOrders(data, id)) throw new Error('취소되지 않은 예매가 남아 있어 삭제할 수 없습니다. 비공개 전환만으로 예매가 취소되지는 않습니다.');
  return { ...data, events: data.events.filter(event => event.id !== id) };
}
export const seatIds = (event) => Array.from({ length: Number(event.rows) }, (_, r) =>
  Array.from({ length: Number(event.columns) }, (_, c) => `${String.fromCharCode(65 + r)}${c + 1}`)).flat();
export const soldOrders = (data, id) => data.orders.filter(o => o.eventId === id && o.status === 'paid');
export const occupiedSeats = (data, id) => soldOrders(data, id).flatMap(o => o.seats);
export const remaining = (data, event) => (event.seating === 'assigned'
  ? seatIds(event).length - event.excluded.length : Number(event.capacity))
  - soldOrders(data, event.id).reduce((sum, order) => sum + order.quantity, 0);
export function saleError(event, now = Date.now()) {
  if (!event || event.status !== 'published') return '현재 예매할 수 없는 공연입니다.';
  if (event.closed) return '예매가 마감되었습니다.';
  if (now < new Date(event.saleStart).getTime()) return '예매 시작 전입니다.';
  if (now >= new Date(event.saleEnd).getTime() || now >= new Date(event.date).getTime()) return '예매 기간이 종료되었습니다.';
  return '';
}
export const eventFieldLabels = { club: '주최 동아리', title: '공연명', description: '공연 소개', date: '공연 일시', venue: '공연 장소', saleStart: '예매 시작', saleEnd: '예매 마감', price: '티켓 가격', seating: '좌석 방식', rows: '행', columns: '열', capacity: '판매 수량', excluded: '판매할 좌석', poster: '공연 포스터', contact: '문의 링크' };
export function eventErrors(event, status = 'published') {
  const errors = {};
  const present = value => value !== null && value !== undefined && String(value).trim() !== '';
  const required = status === 'draft' ? ['title'] : ['club', 'title', 'description', 'date', 'venue', 'saleStart', 'saleEnd', 'price', 'poster'];
  for (const key of required) if (!present(event[key])) errors[key] = `${eventFieldLabels[key]}${key === 'poster' ? '를 추가해 주세요.' : ' 항목을 입력해 주세요.'}`;
  if (status === 'draft') return errors;
  for (const key of ['saleStart', 'saleEnd', 'date']) if (present(event[key]) && !Number.isFinite(new Date(event[key]).getTime())) errors[key] = '올바른 날짜와 시간을 입력해 주세요.';
  if (!errors.saleStart && !errors.saleEnd && new Date(event.saleStart) >= new Date(event.saleEnd)) errors.saleEnd = '예매 마감은 예매 시작보다 뒤여야 합니다.';
  if (!errors.saleEnd && !errors.date && new Date(event.saleEnd) > new Date(event.date)) errors.saleEnd = '예매 마감은 공연 일시보다 늦을 수 없습니다.';
  if (!errors.price && (!Number.isSafeInteger(Number(event.price)) || Number(event.price) < 0)) errors.price = '가격은 0원 이상의 정수로 입력해 주세요.';
  if (event.seating === 'assigned') {
    for (const key of ['rows', 'columns']) if (!present(event[key]) || !Number.isInteger(Number(event[key])) || Number(event[key]) < 1 || Number(event[key]) > 12) errors[key] = '1~12 사이의 정수를 입력해 주세요.';
    if (!errors.rows && !errors.columns && seatIds(event).every(s => event.excluded.includes(s))) errors.excluded = '판매할 좌석을 하나 이상 남겨 주세요.';
  } else if (event.seating === 'general') {
    if (!present(event.capacity) || !Number.isInteger(Number(event.capacity)) || Number(event.capacity) < 1 || Number(event.capacity) > 1000) errors.capacity = '판매 수량은 1~1000장으로 입력해 주세요.';
  } else errors.seating = '좌석 방식을 선택해 주세요.';
  if (event.contact?.trim()) {
    try { const url = new URL(event.contact); if (!['https:', 'http:'].includes(url.protocol)) throw new Error(); }
    catch { errors.contact = 'http:// 또는 https://로 시작하는 올바른 주소를 입력해 주세요.'; }
  }
  return errors;
}
export function validateEvent(event) {
  const errors = eventErrors(event, event.status);
  if (Object.keys(errors).length) throw new Error(Object.values(errors).join(' '));
}
export function saveEvent(data, event) {
  validateEvent(event);
  const previous = data.events.find(e => e.id === event.id);
  // Once sold, keep the original seating plan, even after a cancellation.
  if (previous && data.orders.some(o => o.eventId === event.id)) {
    for (const key of ['seating', 'rows', 'columns', 'capacity', 'excluded']) {
      if (JSON.stringify(previous[key]) !== JSON.stringify(event[key])) throw new Error('주문 기록이 있는 공연의 좌석 구성은 변경할 수 없습니다.');
    }
  }
  return { ...data, events: [...data.events.filter(e => e.id !== event.id), event] };
}
export function purchase(data, request, now = Date.now()) {
  if (data.orders.some(o => o.id === request.id)) return data;
  const event = data.events.find(e => e.id === request.eventId);
  const error = saleError(event, now);
  if (error) throw new Error(error);
  if (!request.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.email)) throw new Error('이름과 올바른 이메일을 입력해 주세요.');
  const seats = event.seating === 'assigned' ? request.seats : [];
  const quantity = event.seating === 'assigned' ? seats.length : Number(request.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 8 || quantity > remaining(data, event)) throw new Error('잔여 수량을 확인해 주세요. 한 번에 최대 8매까지 가능합니다.');
  if (event.seating === 'assigned') {
    const taken = occupiedSeats(data, event.id);
    if (new Set(seats).size !== seats.length || seats.some(s => !seatIds(event).includes(s) || event.excluded.includes(s) || taken.includes(s))) throw new Error('선택한 좌석을 예매할 수 없습니다. 다른 좌석을 선택해 주세요.');
  }
  if (request.price !== Number(event.price)) throw new Error('가격이 변경되었습니다. 공연 상세에서 다시 예매해 주세요.');
  const order = { id: request.id, eventId: event.id, title: event.title, date: event.date,
    venue: event.venue, name: request.name.trim(), email: request.email.trim(), seats,
    quantity, total: Number(event.price) * quantity, status: 'paid', createdAt: now, token: request.token };
  return { ...data, orders: [...data.orders, order] };
}
export function cancelOrder(data, id) {
  return { ...data, orders: data.orders.map(o => o.id === id ? { ...o, status: 'cancelled' } : o) };
}
