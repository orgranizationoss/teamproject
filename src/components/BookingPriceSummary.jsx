import { calculateTotal, formatCurrency } from "../utils/booking";

function BookingPriceSummary({ unitPrice, quantity }) {
  const totalAmount = calculateTotal(unitPrice, quantity);

  return (
    <section className="price-summary" aria-labelledby="price-summary-title">
      <h3 id="price-summary-title">예상 결제 금액</h3>

      <div className="price-row">
        <span>티켓 단가</span>
        <strong>{formatCurrency(unitPrice)}</strong>
      </div>
      <div className="price-row">
        <span>선택 수량</span>
        <strong>{quantity}장</strong>
      </div>
      <div className="price-row price-total">
        <span>총 결제 예정 금액</span>
        <strong>{formatCurrency(totalAmount)}</strong>
      </div>
    </section>
  );
}

export default BookingPriceSummary;
