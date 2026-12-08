// Opens Razorpay Checkout for options from POST /api/orders/:id/pay. Resolves with what the server needs to confirm
// the payment, or rejects when the customer closes the window or the payment fails.
let loading;

function loadScript() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = resolve;
    script.onerror = () => { loading = undefined; reject(new Error('Couldn’t load Razorpay. Check your connection and try again.')); };
    document.body.appendChild(script);
  });
  return loading;
}

export async function payWithRazorpay(checkout) {
  await loadScript();
  return new Promise((resolve, reject) => {
    const razorpay = new window.Razorpay({
      key: checkout.keyId,
      order_id: checkout.orderId,
      amount: checkout.amount,
      currency: checkout.currency,
      name: 'Divinee Asstitva',
      description: checkout.description,
      prefill: checkout.prefill,
      theme: { color: '#1f7a3c' },
      handler: result => resolve({ paymentId: result.razorpay_payment_id, signature: result.razorpay_signature }),
      modal: { ondismiss: () => reject(new Error('Payment window closed. Your order is saved — you can pay from My Account.')) },
    });
    razorpay.on('payment.failed', event => reject(new Error(event.error?.description || 'The payment failed. Try again.')));
    razorpay.open();
  });
}
