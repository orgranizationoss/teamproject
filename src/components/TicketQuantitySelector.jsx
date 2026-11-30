import { clampQuantity } from "../utils/booking";

function TicketQuantitySelector({ quantity, maxQuantity, onQuantityChange }) {
  const isSoldOut = maxQuantity <= 0;

  const updateQuantity = (nextQuantity) => {
    onQuantityChange(clampQuantity(nextQuantity, maxQuantity));
  };

  return (
    <div className="quantity-selector" aria-labelledby="ticket-quantity-label">
      <div className="quantity-heading">
        <span id="ticket-quantity-label">티켓 수량</span>
        <span className={isSoldOut ? "sold-out" : "ticket-stock"}>
          {isSoldOut ? "매진" : `남은 티켓 ${maxQuantity}장`}
        </span>
      </div>

      <div className="quantity-controls">
        <button
          type="button"
          className="quantity-button"
          aria-label="티켓 수량 줄이기"
          onClick={() => updateQuantity(quantity - 1)}
          disabled={isSoldOut || quantity <= 1}
        >
          −
        </button>

        <output className="quantity-value" aria-live="polite">
          {quantity}장
        </output>

        <button
          type="button"
          className="quantity-button"
          aria-label="티켓 수량 늘리기"
          onClick={() => updateQuantity(quantity + 1)}
          disabled={isSoldOut || quantity >= maxQuantity}
        >
          +
        </button>
      </div>
    </div>
  );
}

export default TicketQuantitySelector;
