// apps/web/src/components/PaymentModal.tsx
// Fake payment popup. No real payment integration — this is a stand-in
// that simulates a brief "processing" delay, then calls onSuccess, which
// the parent uses to mark the order paid, empty the cart, and return to
// the catalogue. Going back from here does NOT pay or empty anything.

import { useState } from 'react';

interface PaymentModalProps {
  totalCents: number;
  onBack: () => void;
  onSuccess: () => void;
}

export function PaymentModal({ totalCents, onBack, onSuccess }: PaymentModalProps) {
  const [processing, setProcessing] = useState(false);

  const handlePay = () => {
    setProcessing(true);
    // Simulated processing delay — no real payment gateway involved.
    setTimeout(() => {
      onSuccess();
    }, 1200);
  };

  return (
    <div className="payment-modal__backdrop">
      <div className="payment-modal">
        {processing ? (
          <div className="payment-modal__processing">
            <div className="payment-modal__spinner" aria-hidden="true" />
            <p>Processing payment…</p>
          </div>
        ) : (
          <>
            <h2>Payment</h2>
            <p className="payment-modal__note">This is a simulated payment — no real charge will occur.</p>

            <div className="payment-modal__field">
              <label htmlFor="card-number">Card number</label>
              <input id="card-number" type="text" placeholder="4242 4242 4242 4242" readOnly />
            </div>
            <div className="payment-modal__row">
              <div className="payment-modal__field">
                <label htmlFor="card-expiry">Expiry</label>
                <input id="card-expiry" type="text" placeholder="12/29" readOnly />
              </div>
              <div className="payment-modal__field">
                <label htmlFor="card-cvc">CVC</label>
                <input id="card-cvc" type="text" placeholder="123" readOnly />
              </div>
            </div>

            <div className="payment-modal__total">Charge: ${(totalCents / 100).toFixed(2)}</div>

            <div className="payment-modal__actions">
              <button type="button" className="payment-modal__back" onClick={onBack}>
                Back
              </button>
              <button type="button" className="payment-modal__pay" onClick={handlePay}>
                Pay now
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
