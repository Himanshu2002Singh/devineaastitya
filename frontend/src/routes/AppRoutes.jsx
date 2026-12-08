import { Navigate, Route, Routes } from 'react-router';
import AdminLayout from '../layouts/AdminLayout.jsx';
import StoreLayout from '../layouts/StoreLayout.jsx';
import AccountPage from '../pages/AccountPage.jsx';
import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage.jsx';
import AdminCustomersPage from '../pages/admin/AdminCustomersPage.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminMessagesPage from '../pages/admin/AdminMessagesPage.jsx';
import AdminOrderDetailPage from '../pages/admin/AdminOrderDetailPage.jsx';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx';
import AdminPageEditPage from '../pages/admin/AdminPageEditPage.jsx';
import AdminPagesPage from '../pages/admin/AdminPagesPage.jsx';
import AdminProductEditPage from '../pages/admin/AdminProductEditPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import BlogPostPage from '../pages/BlogPostPage.jsx';
import BlogsPage from '../pages/BlogsPage.jsx';
import CartPage from '../pages/CartPage.jsx';
import CategoryPage from '../pages/CategoryPage.jsx';
import CheckoutPage from '../pages/CheckoutPage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import ContentPage from '../pages/ContentPage.jsx';
import DosDontsPage from '../pages/DosDontsPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import OrderDetailPage from '../pages/OrderDetailPage.jsx';
import OrderReceivedPage from '../pages/OrderReceivedPage.jsx';
import ProductPage from '../pages/ProductPage.jsx';
import WishlistPage from '../pages/WishlistPage.jsx';

// URLs match the old WordPress site (/product/…, /product-category/…, /<page>) so existing links keep working.
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<StoreLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<CategoryPage />} />
        <Route path="product-category/*" element={<CategoryPage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order-received/:id" element={<OrderReceivedPage />} />
        <Route path="my-account" element={<AccountPage />} />
        <Route path="login" element={<Navigate to="/my-account" replace />} />
        <Route path="my-account/orders/:id" element={<OrderDetailPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="contact-us" element={<ContactPage />} />
        <Route path="dos-donts" element={<DosDontsPage />} />
        <Route path="blogs" element={<BlogsPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path=":slug" element={<ContentPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="products/:id" element={<AdminProductEditPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="pages" element={<AdminPagesPage />} />
        <Route path="pages/:id" element={<AdminPageEditPage />} />
        <Route path="messages" element={<AdminMessagesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
