
import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { ShopPage } from './pages/ShopPage';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Success } from './pages/Success';
import { About } from './pages/About';
import { Account } from './pages/Account';
import { GiftStorePage } from './pages/GiftStorePage';
import { Collections } from './pages/Collections';
import { Login } from './pages/Login';
import { MyOrders } from './pages/MyOrders';
import { OrderDetails } from './pages/OrderDetails';
import { AddressBook } from './pages/AddressBook';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { NotFound } from './pages/NotFound';
import { ShopProvider } from './context/ShopContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { QueryProvider } from './providers/QueryProvider';

import { ScrollToTop } from './components/ScrollToTop';

const Layout: React.FC = () => {
  const location = useLocation();
  const isStandalonePage = location.pathname === '/login' || location.pathname === '/checkout' || location.pathname === '/success';

  return (
    <div className="min-h-screen bg-ivory-50 flex flex-col">
      {location.pathname !== '/login' && <Header />}
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/:gender" element={<ShopPage />} />
          <Route path="/shop/:gender/:category" element={<ShopPage />} />
          <Route path="/shop/:gender/:category/:productSlug" element={<ProductDetail />} />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route path="/cart" element={<Cart />} />
          
          <Route element={<ProtectedRoute />}>
             <Route path="/checkout" element={<Checkout />} />
             <Route path="/account" element={<Account />} />
             <Route path="/addresses" element={<AddressBook />} />
             <Route path="/orders" element={<MyOrders />} />
             <Route path="/orders/:orderId" element={<OrderDetails />} />
          </Route>

          <Route path="/success" element={<Success />} />
          <Route path="/about" element={<About />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/gift-store" element={<GiftStorePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isStandalonePage && <Footer />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <QueryProvider>
      <AuthProvider>
        <BrowserRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
          <ShopProvider>
            <ScrollToTop />
            <Layout />
          </ShopProvider>
        </BrowserRouter>
      </AuthProvider>
    </QueryProvider>
  );
};

export default App;
