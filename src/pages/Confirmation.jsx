import Navbar from "../components/Navbar";
import TicketQR from "../components/TicketQR";
import { formatCurrency } from "../utils/booking";

function Confirmation({ bookingSummary }) {
  return (
    <>
      <Navbar />

      <div className="page-center">
        {!bookingSummary ? (
          <div className="summary">
            <h2>예약 내역이 없습니다</h2>
            <p>먼저 공연 티켓을 예약해 주세요.</p>
          </div>
        ) : (
          <div className="summary">
            <h2>예약이 완료되었습니다</h2>

            <p><b>이름:</b> {bookingSummary.name}</p>
            <p><b>이메일:</b> {bookingSummary.email}</p>
            <p><b>소속:</b> {bookingSummary.department}</p>
            <p><b>공연:</b> {bookingSummary.eventName}</p>
            <p><b>예약 수량:</b> {bookingSummary.ticketsBooked}장</p>
            <p><b>결제 예정 금액:</b> {formatCurrency(bookingSummary.totalAmount)}</p>

            <TicketQR bookingSummary={bookingSummary} />
          </div>
        )}
      </div>
    </>
  );
}

export default Confirmation;
