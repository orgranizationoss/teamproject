import { useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { QRCode } from 'react-qr-code';
import { clubs } from '../data/clubs';
import { cancelOrder, deleteEvent, eventErrors, eventFieldLabels, hasActiveOrders, isPastEvent, occupiedSeats, publicEvents, purchase, remaining, saleError, saveEvent } from './model';
import { readPoster } from './storage';
import Seats from './Seats';
import ConfirmDialog from './ConfirmDialog';
import useClock from './useClock';
import useUnsavedChanges from './useUnsavedChanges';
import VenueMap from '../components/VenueMap';

const money = value => `${Number(value).toLocaleString('ko-KR')}원`;
const dateText = value => value ? new Date(value).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }) : '일시 미정';
const statusText = e => e.status === 'draft' ? '임시저장' : e.status === 'hidden' ? '비공개' : e.closed ? '예매 마감' : '공개';
export function Notice() { return <p className="mock-notice">브라우저 시연 모드 · 실제 결제되지 않습니다. 등록·예약 정보는 이 브라우저에만 저장됩니다.</p>; }
export function EventCards({ data, club, period = 'upcoming' }) {
  const now = useClock();
  const events = publicEvents(data, { club, period, now });
  return events.length ? <div className="tw:my-[30px] tw:grid tw:grid-cols-1 tw:gap-10 tw:min-[601px]:grid-cols-2 tw:min-[601px]:gap-8 tw:min-[981px]:grid-cols-3">{events.map(e => <Link className="event-card" to={`/events/${e.id}`} key={e.id}>
    <img src={e.poster} alt={`${e.title} 포스터`} /><div><small>{e.club} · {isPastEvent(e, now) ? '지난 공연' : saleError(e, now) || (remaining(data, e) ? `${remaining(data, e)}석 남음` : '매진')}</small>
      <h3>{e.title}</h3><p>{dateText(e.date)}<br />{e.venue}</p><strong>{Number(e.price) === 0 ? '무료' : money(e.price)}</strong></div>
  </Link>)}</div> : <p className="empty-state">{club ? `${club}의 ` : ''}{period === 'past' ? '지난 공연이 없습니다.' : '예정된 공연이 없습니다.'}</p>;
}
export function Events({ data }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const club = searchParams.get('club') || '';
  const period = searchParams.get('period') === 'past' ? 'past' : 'upcoming';
  function filter(key, value) {
    setSearchParams(current => { const next = new URLSearchParams(current); if (value) next.set(key, value); else next.delete(key); return next; });
  }
  return <main className="mock-page"><Notice /><h1>공연 둘러보기</h1><label className="filter-label">동아리<select value={club} onChange={e => filter('club', e.target.value)}><option value="">전체 동아리</option>{clubs.map(c => <option key={c.id}>{c.name}</option>)}</select></label>
    <div className="button-row" role="group" aria-label="공연 일정 구분">
      <button className={period === 'upcoming' ? 'button-primary' : 'button-secondary'} aria-pressed={period === 'upcoming'} onClick={() => filter('period', '')}>예정 공연</button>
      <button className={period === 'past' ? 'button-primary' : 'button-secondary'} aria-pressed={period === 'past'} onClick={() => filter('period', 'past')}>지난 공연</button>
    </div><p className="schedule-hint">등록된 공연 시작 일시를 기준으로 구분합니다.</p><EventCards data={data} club={club} period={period} /></main>;
}
export function EventDetail({ data }) {
  const now = useClock();
  const { id } = useParams(); const event = data.events.find(e => e.id === id && e.status === 'published');
  if (!event) return <Missing />;
  const error = saleError(event, now);
  return <main className="mock-page"><Notice /><Link to="/events">← 공연 목록</Link><div className="tw:mt-8 tw:grid tw:grid-cols-1 tw:gap-[30px] tw:min-[601px]:grid-cols-[minmax(0,.8fr)_minmax(0,1fr)] tw:min-[981px]:gap-[60px]">
    <img className="detail-poster" src={event.poster} alt={`${event.title} 포스터`} />
    <section><p className="eyebrow">{event.club}</p><h1>{event.title}</h1><p className="multiline">{event.description}</p>
      <dl className="mock-details"><dt>일시</dt><dd>{dateText(event.date)}</dd><dt>장소</dt><dd>{event.venue}<br /><Link to={`/map?event=${encodeURIComponent(event.id)}`}>공연 장소 지도 보기</Link></dd>
      <dt>가격</dt><dd>{money(event.price)}</dd><dt>좌석</dt><dd>{event.seating === 'assigned' ? '지정석' : '자유석'} · {remaining(data, event)}석 남음</dd>
      <dt>예매 기간</dt><dd>{dateText(event.saleStart)} ~ {dateText(event.saleEnd)}</dd></dl>
      {event.contact && <p><a href={event.contact} target="_blank" rel="noreferrer">동아리에 문의하기 ↗</a></p>}
      {error || remaining(data, event) < 1 ? <p role="status">{error || '매진되었습니다.'}</p> : <Link className="mock-button" to={`/events/${id}/book`}>좌석 선택 및 예매</Link>}
    </section></div></main>;
}
export function Missing() { return <main className="mock-page"><h1>공연을 찾을 수 없습니다</h1><Link to="/events">공연 목록으로 돌아가기</Link></main>; }

export function EventVenue({ data }) {
  const [params, setParams] = useSearchParams();
  const events = data.events.filter(event => event.status === 'published');
  const selectedId = params.get('event') || '';
  const event = events.find(event => event.id === selectedId);
  return <main className="mock-page"><h1>공연 장소 안내</h1>
    <label className="filter-label">공연 선택<select value={event?.id || ''} onChange={e => setParams(e.target.value ? { event: e.target.value } : {})}>
      <option value="">학교 전체 위치</option>{events.map(event => <option key={event.id} value={event.id}>{event.title} · {event.venue}</option>)}
    </select></label>
    {selectedId && !event && <p role="status">공개된 공연을 찾을 수 없어 학교 위치를 표시합니다.</p>}
    {event && <p><Link to={`/events/${encodeURIComponent(event.id)}`}>공연 상세로 돌아가기</Link></p>}
    <VenueMap venue={event?.venue} title={event?.title} />
  </main>;
}

const blankEvent = () => ({ id: crypto.randomUUID(), title: '', club: clubs[0].name, description: '', venue: '', date: '', saleStart: '', saleEnd: '', price: 0, capacity: 40, seating: 'assigned', rows: 5, columns: 8, excluded: [], poster: '', contact: '', status: 'draft', closed: false });
export function EventEditor({ data, mutate }) {
  const { id } = useParams();
  const existing = data.events.find(e => e.id === id);
  const [form, setForm] = useState(() => existing ? { ...existing } : blankEvent());
  const [initialForm] = useState(() => JSON.stringify(form));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const { blocker, allowSavedNavigation } = useUnsavedChanges((!id || !!existing) && (busy || JSON.stringify(form) !== initialForm));
  const navigate = useNavigate();
  const uploadVersion = useRef(0);
  const locked = data.orders.some(o => o.eventId === form.id);
  const issues = eventErrors(form);
  const visibleIssues = attempt ? eventErrors(form, attempt) : {};
  const update = (key, value) => { setError(''); setForm(f => ({ ...f, [key]: value })); };
  if (id && !existing) return <Missing />;

  function focusField(key) {
    const input = document.getElementById(`event-${key}`);
    input?.focus();
    input?.scrollIntoView({ behavior: 'auto', block: 'center' });
  }
  const marker = key => <span className={key === 'contact' ? 'optional-mark' : 'required-mark'}>{key === 'contact' ? '선택' : '필수'}</span>;
  const message = key => visibleIssues[key] && <span className="field-error" id={`error-${key}`}>{visibleIssues[key]}</span>;
  const inputProps = key => ({
    id: `event-${key}`,
    'aria-required': key !== 'contact',
    'aria-invalid': !!visibleIssues[key],
    'aria-describedby': visibleIssues[key] ? `error-${key}` : undefined,
  });
  const field = (key, title, type = 'text') => <label>
    <span className="field-label">{title}{marker(key)}</span>
    <input {...inputProps(key)} type={type} value={form[key]}
      onChange={e => update(key, type === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)}
      min={type === 'number' ? 0 : undefined} />
    {message(key)}
  </label>;

  async function upload(file) {
    const version = ++uploadVersion.current;
    setBusy(true); setError('');
    try { const poster = await readPoster(file); if (version === uploadVersion.current) update('poster', poster); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  async function save(status) {
    setAttempt(status); setError('');
    const errors = eventErrors(form, status);
    if (Object.keys(errors).length) { focusField(Object.keys(errors)[0]); return; }
    setBusy(true);
    try { await mutate(data => saveEvent(data, { ...form, status })); allowSavedNavigation(); navigate('/manage'); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  return <main className="mock-page"><Notice /><Link to="/manage">← 공연 관리</Link>
    {blocker.state === 'blocked' && <ConfirmDialog title="저장하지 않고 나갈까요?" confirmLabel="저장하지 않고 나가기"
      busy={busy} onCancel={() => blocker.reset()} onConfirm={() => blocker.proceed()}>
      <p>{busy ? '작업이 끝날 때까지 잠시 기다려 주세요.' : '입력한 내용은 저장되지 않습니다. 계속 작성하려면 돌아가기를 눌러 주세요.'}</p>
    </ConfirmDialog>}
    <h1>{existing ? '공연 수정' : '새 공연 등록'}</h1>
    <section className={`registration-notice ${Object.keys(issues).length ? '' : 'is-ready'}`} aria-label="공연 공개 준비">
      <div aria-live="polite"><strong>{Object.keys(issues).length ? `공개 전 확인할 항목 ${Object.keys(issues).length}개` : '필수 항목이 모두 준비되었습니다.'}</strong>
        <p>필수 표시 항목을 채우면 공개할 수 있습니다. 임시저장은 공연명만 있으면 됩니다.</p></div>
      {!!Object.keys(issues).length && <ul>{Object.entries(issues).map(([key, text]) => <li key={key}>
        <button type="button" className="field-jump" onClick={() => focusField(key)} title={text}>{eventFieldLabels[key]}</button>
      </li>)}</ul>}
    </section>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="tw:grid tw:grid-cols-1 tw:items-start tw:gap-[30px] tw:min-[981px]:grid-cols-[minmax(0,1.4fr)_minmax(0,.8fr)]">
      <form className="mock-form paper-panel event-editor-form" noValidate onSubmit={e => { e.preventDefault(); save('published'); }}>
        <h2 className="panel-heading">공연 정보</h2>
        <label><span className="field-label">주최 동아리{marker('club')}</span>
          <select {...inputProps('club')} value={form.club} onChange={e => update('club', e.target.value)}>{clubs.map(c => <option key={c.id}>{c.name}</option>)}</select>{message('club')}</label>
        {field('title', '공연명')}
        <label><span className="field-label">공연 소개{marker('description')}</span>
          <textarea {...inputProps('description')} rows="5" value={form.description} onChange={e => update('description', e.target.value)} />{message('description')}</label>
        {field('date', '공연 일시', 'datetime-local')}{field('venue', '공연 장소')}
        <div className="tw:grid tw:grid-cols-1 tw:gap-[18px] tw:min-[601px]:grid-cols-2">{field('saleStart', '예매 시작', 'datetime-local')}{field('saleEnd', '예매 마감', 'datetime-local')}</div>
        <p className="field-hint">예매 시작 → 예매 마감 → 공연 일시 순서로 설정해 주세요.</p>
        {field('price', '티켓 가격 (무료는 0원)', 'number')}{field('contact', '문의 링크', 'url')}
        <fieldset disabled={locked}><legend>좌석 구성</legend>{locked && <p>주문 기록이 있어 좌석 구성은 고정됩니다.</p>}
          <label><span className="field-label">좌석 방식{marker('seating')}</span><select {...inputProps('seating')} value={form.seating} onChange={e => update('seating', e.target.value)}><option value="assigned">지정석</option><option value="general">자유석</option></select>{message('seating')}</label>
          {form.seating === 'assigned' ? <>
            <div className="tw:grid tw:grid-cols-1 tw:gap-[18px] tw:min-[601px]:grid-cols-2">{['rows', 'columns'].map((key, index) => <label key={key}><span className="field-label">{index ? '열' : '행'} (1~12){marker(key)}</span>
              <input {...inputProps(key)} type="number" min="1" max="12" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: Math.max(1, Math.min(12, Number(e.target.value) || 1)), excluded: [] }))} />{message(key)}</label>)}</div>
            <p>통로나 사용하지 않는 자리를 눌러 제외하세요.</p>
            <div id="event-excluded" tabIndex="-1"><Seats event={form} editing onSelect={seat => update('excluded', form.excluded.includes(seat) ? form.excluded.filter(s => s !== seat) : [...form.excluded, seat])} />{message('excluded')}</div>
          </> : field('capacity', '판매 수량', 'number')}
        </fieldset>
        <div className="button-row editor-actions">
          <button className="button-secondary" disabled={busy} type="button" onClick={() => save('draft')}>임시저장</button>
          <button className="button-secondary" disabled={busy} type="button" onClick={() => setPreview(!preview)}>{preview ? '미리보기 닫기' : '미리보기'}</button>
          <button className="button-primary" disabled={busy} type="submit">{busy ? '처리 중…' : '공개하기'}</button>
        </div>
      </form>
      <aside className="poster-editor paper-panel">
        <h2 className="panel-heading">공연 포스터{marker('poster')}</h2>
        <label className="poster-upload-label"><span className="field-label">사진 업로드</span><input {...inputProps('poster')} type="file" accept="image/png,image/jpeg,image/webp" disabled={busy}
          onChange={e => { const file = e.target.files[0]; e.target.value = ''; if (file) upload(file); }} />{message('poster')}</label>
        <p>JPG·PNG·WebP / 최대 10MB<br />긴 변 1,200px 이내로 줄여 저장합니다.</p>
        {form.poster ? <><img src={form.poster} alt="포스터 미리보기" /><button className="button-secondary" type="button" disabled={busy} onClick={() => update('poster', '')}>사진 삭제</button></> : <div className="poster-placeholder">공연의 첫인상을<br />사진으로 소개해 주세요.</div>}
        {preview && <section aria-label="공연 미리보기"><small>미리보기 · {form.club}</small><h2>{form.title || '공연명'}</h2><p className="multiline">{form.description}</p><p>{dateText(form.date)} · {form.venue}</p><strong>{money(form.price)}</strong></section>}
      </aside>
    </div>
  </main>;
}
export function Manager({ data, mutate }) {
  const [error, setError] = useState(''); const [promo, setPromo] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  async function remove() {
    setError(''); setBusy(true);
    try { await mutate(current => deleteEvent(current, deleteTarget.id)); setPromo(''); setMessage(''); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); setDeleteTarget(null); }
  }
  async function action(event, patch) {
    setError(''); setBusy(true);
    try { await mutate(current => { const latest = current.events.find(e => e.id === event.id); return saveEvent(current, { ...latest, ...patch }); }); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  function promote(event) { setPromo(`${event.title}\n${event.club}\n${dateText(event.date)}\n${event.venue}\n티켓 ${money(event.price)}\n${event.description}${event.contact ? `\n문의: ${event.contact}` : ''}`); setMessage(''); }
  return <main className="mock-page"><Notice /><div className="page-heading"><div><p className="eyebrow">담당자 모드 · 권한 인증 없는 시연</p><h1>공연 관리</h1></div><Link className="mock-button" to="/manage/new">+ 공연 등록</Link></div>
    {deleteTarget && <ConfirmDialog title="공연을 삭제할까요?" confirmLabel="공연 삭제" busy={busy} onCancel={() => setDeleteTarget(null)} onConfirm={remove}>
      <p>‘{deleteTarget.title}’의 정보와 포스터를 삭제합니다. 삭제 후에는 복구할 수 없습니다.</p>
      <p>취소된 예매 내역은 ‘내 티켓’에 남습니다.</p>
    </ConfirmDialog>}
    {error && <p className="error" role="alert">{error}</p>}
    {!data.events.length && <p className="empty-state">첫 공연을 등록해 보세요. 포스터와 좌석 배치까지 직접 설정할 수 있습니다.</p>}
    {data.events.map(event => { const orders = data.orders.filter(o => o.eventId === event.id); const paid = orders.filter(o => o.status === 'paid'); return <article className="management-event" key={event.id}>
      <div className="page-heading"><div><small>{statusText(event)} · {event.club}</small><h2>{event.title}</h2><p>판매 {paid.reduce((s, o) => s + o.quantity, 0)}매 · 잔여 {remaining(data, event)}매 · 모의 매출 {money(paid.reduce((s, o) => s + o.total, 0))}</p></div>
      <div className="button-row management-actions"><Link className="button-secondary" to={`/manage/${event.id}/edit`}>수정</Link><button className="button-secondary" disabled={busy} onClick={() => action(event, { status: event.status === 'published' ? 'hidden' : 'published' })}>{event.status === 'published' ? '비공개로 전환' : '공개하기'}</button><button className="button-secondary" disabled={busy} onClick={() => action(event, { closed: !event.closed })}>{event.closed ? '예매 재개' : '예매 마감'}</button><button className="button-secondary" onClick={() => promote(event)}>홍보 문구</button><button className="button-secondary button-delete" disabled={busy || hasActiveOrders(data, event.id)} onClick={() => setDeleteTarget(event)}>삭제</button></div></div>
      {hasActiveOrders(data, event.id) ? <p className="schedule-hint">취소되지 않은 예매가 남아 있어 삭제할 수 없습니다. ‘내 티켓’에서 모의 구매를 모두 취소한 뒤 삭제할 수 있습니다. 비공개 전환은 예매 취소와 별개입니다.</p>
        : orders.length > 0 && <p className="schedule-hint">모든 예매가 취소되어 공연을 삭제할 수 있습니다. 취소 내역은 ‘내 티켓’에 남습니다.</p>}
      <details><summary>예약 기록 {orders.length}건</summary><div className="table-scroll"><table><thead><tr><th>예매자</th><th>좌석 / 수량</th><th>금액</th><th>상태</th></tr></thead><tbody>{orders.map(o => <tr key={o.id}><td>{o.name}<br />{o.email}</td><td>{o.seats.join(', ') || `${o.quantity}매`}</td><td>{money(o.total)}</td><td>{o.status === 'paid' ? '모의 결제 완료' : '취소'}</td></tr>)}</tbody></table></div></details>
    </article>; })}
    {promo && <section className="paper-panel mock-form"><h2>홍보 문구</h2><p>복사해서 SNS에 직접 게시할 수 있습니다. 공연 정보는 다른 기기에 공유되지 않습니다.</p><textarea aria-label="홍보 문구" rows="8" readOnly value={promo} /><button onClick={async () => { try { await navigator.clipboard.writeText(promo); setMessage('복사했습니다.'); } catch { setMessage('자동 복사를 사용할 수 없습니다. 문구를 선택해 복사해 주세요.'); } }}>문구 복사</button><p role="status">{message}</p></section>}
  </main>;
}

export function Booking({ data, mutate }) {
  const now = useClock();
  const { id } = useParams(); const event = data.events.find(e => e.id === id); const navigate = useNavigate();
  const [seats, setSeats] = useState([]); const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState(''); const [email, setEmail] = useState('');
  const [step, setStep] = useState('form'); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const orderId = useRef(crypto.randomUUID()); const processing = useRef(false);
  const [quotedPrice] = useState(() => Number(event?.price));
  if (!event) return <Missing />;
  const count = event.seating === 'assigned' ? seats.length : quantity;
  const closed = saleError(event, now);
  function select(seat) { setError(''); setSeats(current => current.includes(seat) ? current.filter(s => s !== seat) : current.length < 8 ? [...current, seat] : current); }
  function next(e) {
    e.preventDefault(); setError('');
    if (closed) return setError(closed);
    if (!count) return setError('좌석을 선택해 주세요.');
    if (!name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('이름과 올바른 이메일을 입력해 주세요.');
    setStep('payment');
  }
  async function pay() {
    if (processing.current) return;
    processing.current = true; setBusy(true); setError('');
    try {
      await mutate(current => purchase(current, { id: orderId.current, token: crypto.randomUUID(), eventId: id, seats, quantity, name, email, price: quotedPrice }));
      navigate(`/tickets/${orderId.current}`);
    } catch (e) { setError(e.message); setStep('form'); }
    finally { processing.current = false; setBusy(false); }
  }
  return <main className="mock-page"><Notice /><Link to={`/events/${id}`}>← 공연 상세</Link><h1>{step === 'form' ? '좌석 및 예매 정보' : '모의 결제'}</h1>
    <p className="steps">01 좌석 선택 → 02 모의 결제 → 03 티켓 발급</p>
    {error && <p className="error" role="alert">{error}</p>}
    {closed && <p role="status">{closed}</p>}
    <div className="tw:grid tw:grid-cols-1 tw:items-start tw:gap-[30px] tw:min-[981px]:grid-cols-[minmax(0,1.5fr)_minmax(0,.75fr)]"><section className="paper-panel"><h2>{event.title}</h2><p>{dateText(event.date)} · {event.venue}</p>
      {step === 'form' ? <form className="mock-form" onSubmit={next}>
        {event.seating === 'assigned' ? <Seats event={event} selected={seats} occupied={occupiedSeats(data, id)} onSelect={select} /> : <label>티켓 수량 (최대 8매)<input type="number" min="1" max={Math.min(8, remaining(data, event))} value={quantity} onChange={e => setQuantity(Number(e.target.value))} required /></label>}
        <p>한 번에 최대 8매 · 선택: {seats.join(', ') || (event.seating === 'general' ? `${quantity}매` : '없음')}</p>
        <label>예매자 이름<input value={name} required onChange={e => setName(e.target.value)} autoComplete="name" /></label>
        <label>이메일<input type="email" value={email} required onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
        <button disabled={!!closed || remaining(data, event) < 1} type="submit">주문 확인 및 모의 결제</button>
      </form> : <section><p>{name} · {email}</p><p>실제 카드나 계좌정보를 입력하지 않습니다. 아래에서 결제 결과를 선택해 시연하세요.</p>
        <div className="mock-form"><button disabled={busy} onClick={pay}>{busy ? '처리 중…' : '결제 성공 시연'}</button>
          <button disabled={busy} onClick={() => { setError('모의 결제에 실패했습니다. 다시 시도하거나 주문으로 돌아가세요.'); }}>결제 실패 시연</button>
          <button disabled={busy} onClick={() => { setStep('form'); setError('결제를 취소했습니다. 좌석은 판매 처리되지 않았습니다.'); }}>결제 취소 · 돌아가기</button></div></section>}
    </section><aside className="paper-panel order-summary"><h2>주문 확인</h2><p>{event.seating === 'assigned' ? seats.join(', ') || '좌석을 선택하세요' : '자유석'}</p><p>{count}매 × {money(quotedPrice)}</p><strong>{money(count * quotedPrice)}</strong><p>모의 결제 성공 시 티켓이 발급됩니다.</p><small>선택 중에는 좌석을 확보하지 않습니다. 결제 성공 시 잔여 좌석을 다시 확인합니다.</small></aside></div>
  </main>;
}
function TicketCode({ token }) {
  const [failed, setFailed] = useState(false);
  const value = `campus-stage:mock-ticket:${token}`;
  return <div className="ticket-qr">{failed ? <QRCode value={value} size={140} /> : <img width="156" height="156" src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(value)}`} alt="시연용 티켓 QR" onError={() => setFailed(true)} />}<p>시연용 QR<br />실제 입장권이 아닙니다.</p>{failed && <small>외부 QR 연결 실패로 기기에서 생성했습니다.</small>}</div>;
}
function TicketVenue({ venue }) {
  const [open, setOpen] = useState(false);
  return <details className="ticket-venue" onToggle={e => setOpen(e.currentTarget.open)}>
    <summary>공연 장소 지도 보기</summary>
    {open && <VenueMap venue={venue} title="공연장 위치" />}
  </details>;
}

export function Tickets({ data, mutate }) {
  const { id } = useParams(); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [cancelId, setCancelId] = useState(null);
  const orders = id ? data.orders.filter(o => o.id === id) : [...data.orders].reverse();
  async function cancel(orderId) { setBusy(true); setError(''); try { await mutate(current => cancelOrder(current, orderId)); setCancelId(null); } catch (e) { setError(e.message); } finally { setBusy(false); } }
  return <main className="mock-page"><Notice /><div className="page-heading"><h1>{id ? '예매 티켓' : '내 티켓'}</h1><Link to="/events">공연 둘러보기</Link></div><p>이 브라우저에서 만든 시연 주문입니다. 데모 계정별로 분리되지 않습니다.</p>
    {error && <p className="error" role="alert">{error}</p>}{!orders.length && <p className="empty-state">예약 내역이 없습니다.</p>}
    {orders.map(o => { const event = data.events.find(e => e.id === o.eventId); return <article className="paper-panel tw:my-6 tw:grid tw:grid-cols-1 tw:items-center tw:gap-6 tw:min-[601px]:grid-cols-[120px_minmax(0,1fr)_160px]" key={o.id}>
      {event?.poster ? <img className="ticket-poster" src={event.poster} alt={`${o.title} 포스터`} /> : <div className="ticket-poster ticket-poster-empty">{event ? '포스터 없음' : '삭제된 공연'}</div>}
      <section><p className="eyebrow">시연용 티켓 · {o.status === 'paid' ? '모의 결제 완료' : '취소 완료'}</p><h2>{o.title}</h2><p>{dateText(o.date)} · {o.venue}</p><p>{o.seats.join(', ') || '자유석'} · {o.quantity}매 · {money(o.total)}</p><p>{o.name} · {o.email}</p><small className="order-id">주문번호 {o.id}</small>
        {o.status === 'paid' && <div className="button-row">{cancelId === o.id ? <><span>구매를 취소하고 좌석을 반환할까요?</span><button disabled={busy} onClick={() => cancel(o.id)}>취소 확정</button><button disabled={busy} onClick={() => setCancelId(null)}>유지하기</button></> : <button onClick={() => setCancelId(o.id)}>모의 구매 취소</button>}</div>}</section>
      {o.status === 'paid' ? <TicketCode token={o.token} /> : <p className="cancelled-mark">취소된 티켓<br />QR 사용 불가</p>}
      {o.status === 'paid' && o.venue && <TicketVenue venue={o.venue} />}
    </article>; })}
  </main>;
}
