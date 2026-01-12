
import React, { useState, useMemo, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import CustomerPortal from './pages/CustomerPortal';
import ShopPortal from './pages/ShopPortal';
import CustomerDashboard from './pages/CustomerDashboard';
import ShopView from './pages/ShopView';
import CartSidebar from './components/CartSidebar';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import ContactsPage from './pages/ContactsPage';
import NotificationPage from './pages/NotificationPage';
import ProfilePage from './pages/ProfilePage';
import SecurityPage from './pages/SecurityPage';
import PaymentsPage from './pages/PaymentsPage';
import PinLocationPage from './pages/PinLocationPage';
import { AboutUs, Careers, Press, TermsOfService, PrivacyPolicy, CookiePolicy } from './pages/StaticPages';
import { RegisterCustomer, RegisterShop } from './pages/RegisterPages';
import { useServices } from './context/ServiceContext';
import { useAuth } from './context/AuthContext';
import { View, UserType, Shop, Product, CartItem, Order } from './types';
import { assignShopTiers } from './services/shopService';
import { ENHANCED_SHOPS } from './services/enhancedShopData';
import { filterShopsByGeolocation } from './services/geolocationService';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupChoicePage } from './pages/auth/SignupChoicePage';
import { BuyerSignupPage } from './pages/auth/BuyerSignupPage';
import { MerchantSignupPage } from './pages/auth/MerchantSignupPage';

const AppContent: React.FC = () => {
  const { db } = useServices();
  const { user, isAuthenticated } = useAuth();

  // Navigation wrapper for legacy code compatibility
  const navigate = useNavigate();
  const setView = (view: View, shopId?: number, query?: string) => {
      if (shopId) {
          // Store in local storage or context if needed, but for now URL params work better
           // navigate(`/shop/${shopId}`); // If using params
      }
      navigate(`/${view}`);
  }

  // --- Application State ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [lastCompletedOrders, setLastCompletedOrders] = useState<Order[]>([]);
  const [likedItems, setLikedItems] = useState<number[]>([]);
  const [targetCity, setTargetCity] = useState<string>('Lusaka');
  const [checkoutShopId, setCheckoutShopId] = useState<number | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);

  // --- Business Logic ---
  const handleAddToCart = (product: Product, shopData: { id: number; name: string; }, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      if (existingItem) {
        return prevCart.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { product, quantity, shopId: shopData.id, shopName: shopData.name }];
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleUpdateCartQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.product.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
    toast.info('Item removed from cart');
  };

  const handleClearCartShop = (shopId: number) => {
    setCart(prevCart => prevCart.filter(item => item.shopId !== shopId));
    toast.info('Shop items cleared from cart');
  };

  return (
    <div className="bg-kithly-background text-kithly-dark min-h-screen">
      <Toaster position="top-center" richColors />

      <Routes>
        <Route path="/" element={<LandingPage setView={setView} targetCity={targetCity} setTargetCity={setTargetCity} />} />

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupChoicePage />} />
        <Route path="/signup/buyer" element={<BuyerSignupPage />} />
        <Route path="/signup/merchant" element={<MerchantSignupPage />} />

        {/* Portal Routes */}
        <Route path="/customer-portal" element={
          <CustomerPortal
             setView={setView}
             cartItemCount={cart.length}
             onCartClick={() => setIsCartOpen(true)}
             initialSearchQuery={""}
             targetCity={targetCity}
             setTargetCity={setTargetCity}
             shops={useMemo(() => assignShopTiers(ENHANCED_SHOPS), [])}
          />
        } />

        <Route path="/shop-portal" element={
          <ShopPortal
             setView={setView}
             orders={orders}
             onMarkAsCollected={() => {}} // TODO: Implement real collection logic
             onUpdateOrder={() => {}}
             showToast={toast.info}
             walletStats={{ pending: 0, available: 0, totalOrders: 0 }}
             notifications={[]}
          />
        } />

        <Route path="/shop-view" element={
            // Note: This is a hacky way to handle shopId passing without refactoring ShopView entirely to use useParams
            // Ideally ShopView should read shopId from URL
             <CustomerPortal
             setView={setView}
             cartItemCount={cart.length}
             onCartClick={() => setIsCartOpen(true)}
             initialSearchQuery={""}
             targetCity={targetCity}
             setTargetCity={setTargetCity}
             shops={useMemo(() => assignShopTiers(ENHANCED_SHOPS), [])}
          />
        } />

        <Route path="/checkout" element={
          <CheckoutPage
            setView={setView}
            cart={cart.filter(item => item.shopId === checkoutShopId)}
            onCheckout={async (recipient, message, method, type, details) => {
                // This will be replaced by the logic inside CheckoutPage.tsx
                console.log("Legacy checkout handler called - should not happen if CheckoutPage is refactored");
            }}
            showToast={(msg, type) => toast(msg)}
          />
        } />

        <Route path="/order-success" element={
          <OrderSuccessPage
            setView={setView}
            newOrders={lastCompletedOrders} // This needs to be populated by checkout
            setActiveOrderId={setActiveOrderId}
          />
        } />

        <Route path="/dashboard" element={
            <CustomerDashboard
                setView={setView}
                orders={orders}
                onCartClick={() => setIsCartOpen(true)}
                cartItemCount={cart.length}
                showToast={(msg) => toast.success(msg)}
                targetCity={targetCity}
                setTargetCity={setTargetCity}
                onSendReview={() => {}}
            />
        } />
      </Routes>

      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckoutShop={(shopId) => {
          setCheckoutShopId(shopId);
          setIsCartOpen(false);
          navigate('/checkout');
        }}
        onClearShop={handleClearCartShop}
      />
    </div>
  );
};

const App: React.FC = () => {
    return (
        <Router>
            <AppContent />
        </Router>
    )
}

export default App;
