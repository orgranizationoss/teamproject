import { seatIds } from './model';
export default function Seats({ event, selected = [], occupied = [], onSelect, editing = false }) {
  return <div className="seat-area">
    <div className="stage-label">무대 · STAGE</div>
    <p className="seat-legend">□ 선택 가능 / ✓ 선택됨 / × {editing ? '제외한 자리' : '예약 완료 / 사용 불가'}</p>
    <div className="seat-scroll"><div className="seat-grid" style={{ gridTemplateColumns: `repeat(${event.columns}, 42px)` }}>
      {seatIds(event).map(id => {
        const unavailable = event.excluded.includes(id) || occupied.includes(id);
        const active = selected.includes(id);
        return <button type="button" key={id} aria-label={`${id}${unavailable ? ' 사용 불가' : ''}`} aria-pressed={active}
          disabled={!editing && unavailable} className={`seat ${active ? 'chosen' : ''} ${unavailable ? 'unavailable' : ''}`}
          onClick={() => onSelect(id)}>{id}<small>{unavailable ? '×' : active ? '✓' : '·'}</small></button>;
      })}
    </div></div>
  </div>;
}
