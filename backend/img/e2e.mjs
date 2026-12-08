// End-to-end API check against the running server (http://localhost:4100).
const BASE = 'http://localhost:4100/api';
let cookie = '';
async function call(method, path, body) {
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
  const set = r.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
  const data = await r.json().catch(() => ({}));
  return { status: r.status, data };
}
const ok = (label, cond, extra = '') => console.log(`${cond ? 'PASS' : 'FAIL'} ${label} ${extra}`);
const mode = process.argv[2] ?? 'customer';

if (mode === 'customer') {
  const cfg = await call('GET', '/store/config'); ok('config', cfg.status === 200, JSON.stringify(cfg.data.paymentMethods));
  const tree = await call('GET', '/categories'); ok('category tree', tree.data.categories?.length >= 5, tree.data.categories.map(c => c.name).join(', '));
  const cat = await call('GET', '/categories/rudraksha'); ok('category header', cat.status === 200, `${cat.data.children?.length} children`);
  const list = await call('GET', '/products?category=rudraksha&perPage=4'); ok('category products', list.data.total > 0, `total ${list.data.total}, facets ${list.data.facets.attributes.map(a => a.name).join('|')}`);
  const attr = list.data.facets.attributes[0]; const val = attr.values[0];
  const filtered = await call('GET', `/products?category=rudraksha&attr=${encodeURIComponent(attr.name + '|' + val.value)}`); ok('attribute filter', filtered.data.total === val.count, `${attr.name}=${val.value}: ${filtered.data.total} vs ${val.count}`);
  const search = await call('GET', '/products?q=mukhi&perPage=2'); ok('search', search.data.total > 0, `total ${search.data.total}`);
  const slug = list.data.items[0].slug;
  const detail = await call('GET', `/products/${encodeURIComponent(slug)}`); ok('product detail', detail.status === 200, `${detail.data.product.name} | crumbs ${detail.data.product.breadcrumbs.map(b => b.name).join('>')} | dos ${detail.data.product.guidance?.dos.length} | related ${detail.data.related.length}`);
  const hindi = await call('GET', '/products?q=' + encodeURIComponent('मछमणि') + '&perPage=1'); 
  if (hindi.data.items?.[0]) { const h = await call('GET', `/products/${encodeURIComponent(hindi.data.items[0].slug)}`); ok('hindi slug product', h.status === 200, hindi.data.items[0].slug); }
  const page = await call('GET', '/pages/about-us'); ok('content page', page.status === 200 && page.data.page.content.length > 100, `${page.data.page?.content.length} chars`);
  const blogs = await call('GET', '/blogs'); ok('blogs', blogs.data.posts?.length >= 1);
  const email = `test${Date.now()}@example.com`;
  const reg = await call('POST', '/auth/register', { name: 'Test Buyer', email, phone: '9876543210', password: 'testpass123' }); ok('register', reg.status === 201);
  const me = await call('GET', '/auth/me'); ok('session', me.data.user?.email === email);
  const product = detail.data.product;
  const delivery = { name: 'Test Buyer', phone: '9876543210', line1: '12 MG Road', city: 'Delhi', state: 'Delhi', pincode: '110001' };
  const partial = await call('POST', '/orders', { items: [{ productId: product.id, quantity: 1 }], delivery, paymentMethod: 'partial' }); ok('partial blocked without Razorpay keys', partial.status === 503, partial.data.error);
  const bad = await call('POST', '/orders', { items: [{ productId: product.id, quantity: 1 }], delivery: { ...delivery, pincode: '12' }, paymentMethod: 'cod' }); ok('validation', bad.status === 400, bad.data.error);
  const cod = await call('POST', '/orders', { items: [{ productId: product.id, quantity: 2 }], delivery, paymentMethod: 'cod', notes: 'Call before delivery' });
  ok('COD order', cod.status === 201 && cod.data.order.status === 'placed' && cod.data.order.total === product.price * 2, `#${cod.data.order?.id} total ${cod.data.order?.total} due ${cod.data.order?.balanceDue}`);
  const mine = await call('GET', '/orders'); ok('my orders', mine.data.orders?.length === 1);
  const contact = await call('POST', '/contact', { name: 'Test', email, message: 'Hello' }); ok('contact form', contact.status === 201);
  console.log('EMAIL', email, 'ORDER', cod.data.order?.id);
}
if (mode === 'admin') {
  const [email, orderId] = process.argv.slice(3);
  await call('POST', '/auth/login', { email, password: 'testpass123' });
  const dash = await call('GET', '/admin/dashboard'); ok('admin dashboard', dash.status === 200, JSON.stringify(dash.data.stats));
  const orders = await call('GET', '/admin/orders?status=placed'); ok('admin orders filter', orders.data.total >= 1);
  const ship = await call('PATCH', `/admin/orders/${orderId}/status`, { status: 'shipped' }); ok('status shipped', ship.data.order?.status === 'shipped');
  const col = await call('POST', `/admin/orders/${orderId}/collect`); ok('collect COD balance', col.data.order?.balanceDue === 0, `paid ${col.data.order?.amountPaid}`);
  const cats = await call('GET', '/admin/categories'); ok('admin categories', cats.data.categories?.length === 159);
  const created = await call('POST', '/admin/products', { name: 'Test Bead <script>x</script>', price: 1499.5, regularPrice: 1999, images: [], categoryIds: [cats.data.categories[0].id], attributes: [{ name: 'Size', value: 'Large' }], description: '<p onclick="x">Hi<script>bad()</script></p>', stock: 3 });
  ok('create product', created.status === 201, `${created.data.product?.slug} desc=${created.data.product?.description}`);
  const upd = await call('PUT', `/admin/products/${created.data.product.id}`, { ...created.data.product, price: 1299, isActive: false });
  ok('update product (hidden)', upd.data.product?.price === 1299 && upd.data.product?.isActive === false);
  const hidden = await call('GET', `/products/${encodeURIComponent(created.data.product.slug)}`); ok('hidden product not public', hidden.status === 404);
  const del = await call('DELETE', `/admin/products/${created.data.product.id}`); ok('delete product', del.status === 200);
  const msgs = await call('GET', '/admin/messages'); ok('messages', msgs.data.total >= 1);
  const pages = await call('GET', '/admin/pages'); ok('admin pages', pages.data.pages?.length === 19);
  const users = await call('GET', '/admin/users'); ok('admin users', users.data.total >= 1);
}
