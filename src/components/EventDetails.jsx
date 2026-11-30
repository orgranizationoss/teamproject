import { formatCurrency } from "../utils/booking";

function EventDetails({ event }) {
  return (
    <div className="card">
      <p className="demo-label">기능 시연용 정보</p>
      <h2>공연 상세 정보</h2>
      <p className="demo-description">실제 교내 공연 정보가 아닌 예약 기능 확인을 위한 예시입니다.</p>

      <dl className="detail-list">
        <div><dt>공연명</dt><dd>{event.eventName}</dd></div>
        <div><dt>주최</dt><dd>{event.departmentName}</dd></div>
        <div><dt>일시</dt><dd>{event.dateTime}</dd></div>
        <div><dt>장소</dt><dd>{event.venue}</dd></div>
        <div><dt>티켓 가격</dt><dd>{formatCurrency(event.ticketPrice)}</dd></div>
        <div><dt>남은 티켓</dt><dd>{event.availableTickets}장</dd></div>
      </dl>
    </div>
  );
}

export default EventDetails;
