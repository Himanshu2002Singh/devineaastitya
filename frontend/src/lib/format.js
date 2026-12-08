const wholeRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const rupeesAndPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });

// ₹1,750 for whole amounts, ₹1,750.50 when there are paise.
export const formatPrice = value => {
  const amount = Number(value) || 0;
  return (Number.isInteger(amount) ? wholeRupees : rupeesAndPaise).format(amount);
};
export const discountPercent = (price, regularPrice) => (regularPrice > price ? Math.round(((regularPrice - price) / regularPrice) * 100) : 0);
export const productUrl = slug => `/product/${encodeURIComponent(slug)}`;
export const categoryUrl = slug => `/product-category/${encodeURIComponent(slug)}`;
export const formatDate = value => (value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export const formatDateTime = value => (value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');

export const ORDER_STATUS = {
  pending_payment: { label: 'Awaiting payment', tone: 'bg-amber-100 text-amber-800' },
  placed: { label: 'Placed', tone: 'bg-blue-100 text-blue-800' },
  confirmed: { label: 'Confirmed', tone: 'bg-indigo-100 text-indigo-800' },
  shipped: { label: 'Shipped', tone: 'bg-purple-100 text-purple-800' },
  delivered: { label: 'Delivered', tone: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelled', tone: 'bg-gray-200 text-gray-700' },
};

// Statuses staff move an order through, and those it can still be cancelled from (before it ships).
export const STAFF_STATUSES = ['placed', 'confirmed', 'shipped', 'delivered'];
export const CANCELLABLE = ['pending_payment', 'placed', 'confirmed'];

export const PAYMENT_LABEL = { cod: 'Cash on delivery', online: 'Paid online', partial: 'Partial (advance online + COD)' };
