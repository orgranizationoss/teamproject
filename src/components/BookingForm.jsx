import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BookingPriceSummary from "./BookingPriceSummary";
import TicketQuantitySelector from "./TicketQuantitySelector";

function BookingForm({ event, onBooking }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
  });
  const [quantity, setQuantity] = useState(event.availableTickets > 0 ? 1 : 0);

  const [error, setError] = useState("");
  const [otp, setOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpGenerated, setOtpGenerated] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    if (!formData.name || !formData.email || !formData.department) {
      setError("모든 신청자 정보를 입력해 주세요.");
      return false;
    }

    if (!validateEmail(formData.email)) {
      setError("올바른 이메일 주소를 입력해 주세요.");
      return false;
    }

    if (quantity <= 0 || event.availableTickets <= 0) {
      setError("현재 예약 가능한 티켓이 없습니다.");
      return false;
    }

    if (quantity > event.availableTickets) {
      setError("남은 티켓보다 많은 수량을 선택할 수 없습니다.");
      return false;
    }

    setError("");
    return true;
  };

  const generateOtp = () => {
    if (!validateForm()) return;

    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setOtp(newOtp);
    setOtpGenerated(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!otpGenerated) {
      setError("먼저 인증번호를 생성해 주세요.");
      return;
    }

    if (enteredOtp !== otp) {
      setError("인증번호가 일치하지 않습니다.");
      return;
    }

    onBooking({
      name: formData.name,
      email: formData.email,
      department: formData.department,
      tickets: quantity,
    });

    navigate("/confirmation");

    setFormData({
      name: "",
      email: "",
      department: "",
    });

    setQuantity(event.availableTickets - quantity > 0 ? 1 : 0);
    setOtp("");
    setEnteredOtp("");
    setOtpGenerated(false);
  };

  return (
    <div className="card">
      <h2>공연 티켓 예약</h2>

      {error && <p className="error" role="alert">{error}</p>}

      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="이름" value={formData.name} onChange={handleChange} />
        <input name="email" type="email" placeholder="이메일" value={formData.email} onChange={handleChange} />
        <input name="department" placeholder="학부 또는 소속" value={formData.department} onChange={handleChange} />

        <TicketQuantitySelector
          quantity={quantity}
          maxQuantity={event.availableTickets}
          onQuantityChange={setQuantity}
        />

        <BookingPriceSummary
          unitPrice={event.ticketPrice}
          quantity={quantity}
        />

        <button type="button" onClick={generateOtp} disabled={event.availableTickets <= 0}>
          인증번호 생성
        </button>

        {otpGenerated && (
          <div className="otp-section">
            <p>테스트용 인증번호: <strong>{otp}</strong></p>
            <input placeholder="인증번호 입력" value={enteredOtp} onChange={(e) => setEnteredOtp(e.target.value)} />
          </div>
        )}

        <button type="submit" disabled={event.availableTickets <= 0}>
          예약 확정
        </button>
      </form>
    </div>
  );
}

export default BookingForm;
