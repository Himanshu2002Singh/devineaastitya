export const userView = user => user && ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  isAdmin: Boolean(user.is_admin),
  createdAt: user.created_at,
  orderCount: user.order_count,
});
