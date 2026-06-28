// apps/web/src/components/PaymentSuccess.tsx
interface PaymentSuccessProps {
  onDone: () => void;
}

export function PaymentSuccess({ onDone }: PaymentSuccessProps) {
  return (
    <div className="payment-success__backdrop">
      <div className="payment-success">
        <div className="payment-success__check" aria-hidden="true">
          ✓
        </div>
        <h2>Payment successful</h2>
        <p>Your order has been placed.</p>
        <button type="button" className="payment-success__done" onClick={onDone}>
          Back to catalogue
        </button>
      </div>
    </div>
  );
}
