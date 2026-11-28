import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import CheckoutDelivery from './CheckoutDelivery';
import AdminDashboard from './AdminDashboard';
import AuthModal from './AuthModal';
import AdminLayout from './AdminLayout';
import HeroSlider from './HeroSlider';
import ProductList from './ProductList';
import ProductDetail from './pages/ProductDetail';
import CartPage from './pages/CartPage';
import Footer from './components/Footer';
import Header from './components/Header';
import CartDrawer from './components/CartDrawer';
import { ToastProvider, useToast } from './context/ToastContext';

// Production API Base URL (accessible globally in this file)
export const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'https://furniture-backend-production-45e28013.up.railway.app';

export const FALLBACK_PRODUCT_IMAGE =
  'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=85';

export const resolveImageUrl = (url) => {
  if (!url || typeof url !== 'string') return FALLBACK_PRODUCT_IMAGE;
  const trimmed = url.trim();
  if (!trimmed) return FALLBACK_PRODUCT_IMAGE;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

// Protected Route Guard for /admin
const ProtectedAdminRoute = ({ currentUser, children }) => {
  if (!currentUser) {
    return <Navigate to="/" replace />;
  }
  if (currentUser.role !== 'admin') {
    alert('Access Restricted: Admin privileges required.');
    return <Navigate to="/" replace />;
  }
  return children;
};

// Reusable Storefront Shell
function StorefrontShell({
  children,
  totalCartCount,
  wishlistCount,
  currentUser,
  handleLogout,
  isAuthOpen,
  setIsAuthOpen,
  setCurrentUser,
  onSearch,
  isCartDrawerOpen,
  setIsCartDrawerOpen,
  cart,
  handleUpdateQuantity,
  handleRemoveFromCart
}) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        minHeight: '100vh',
        color: '#1A1A1A',
        fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)'
      }}
    >
      <Header
        cartCount={totalCartCount}
        wishlistCount={wishlistCount}
        currentUser={currentUser}
        handleLogout={handleLogout}
        setIsAuthOpen={setIsAuthOpen}
        onSearch={onSearch}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />
      <CartDrawer
        isOpen={isCartDrawerOpen}
        onClose={() => setIsCartDrawerOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveFromCart={handleRemoveFromCart}
      />
      {children}
      <Footer />
    </div>
  );
}

// Inner App Component wrapped in Router
function MainApp() {
  const { showToast } = useToast();

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem('studio_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('bilberry_wishlist')) || [];
    } catch {
      return [];
    }
  });

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem('studio_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (err) {
        console.error('Failed to parse saved user', err);
      }
    }
  }, []);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.product_id === product.product_id);
      const updated = exists
        ? prev.filter((item) => item.product_id !== product.product_id)
        : [...prev, { ...product, image_url: resolveImageUrl(product.image_url) }];
      localStorage.setItem('bilberry_wishlist', JSON.stringify(updated));
      showToast(
        exists
          ? `Removed "${product.name}" from wishlist`
          : `Saved "${product.name}" to wishlist`,
        exists ? 'info' : 'success'
      );
      return updated;
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('studio_token');
    localStorage.removeItem('studio_user');
    setCurrentUser(null);
    navigate('/');
  };

  const handleAddToCart = (comboItem, qtyToAdd = 1, options = {}) => {
    const { openDrawer = true, redirectTo = null } = options;
    const itemId = comboItem.id || `prod-${comboItem.product_id}`;
    const itemPrice = Number(comboItem.price || comboItem.base_price || 0);
    const resolvedImage = resolveImageUrl(comboItem.image_url);

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === itemId);
      let updatedCart;
      if (existingIndex > -1) {
        updatedCart = [...prevCart];
        updatedCart[existingIndex] = {
          ...updatedCart[existingIndex],
          image_url: resolveImageUrl(updatedCart[existingIndex].image_url),
          quantity: updatedCart[existingIndex].quantity + qtyToAdd
        };
      } else {
        updatedCart = [
          ...prevCart,
          { ...comboItem, id: itemId, price: itemPrice, image_url: resolvedImage, quantity: qtyToAdd }
        ];
      }
      localStorage.setItem('studio_cart', JSON.stringify(updatedCart));
      return updatedCart;
    });

    const cleanName = (comboItem.name || 'Item').replace(/\s*\([^)]+\)$/, '');
    showToast(
      qtyToAdd > 1
        ? `${qtyToAdd} × "${cleanName}" added to your cart`
        : `"${cleanName}" added to your cart`,
      'success'
    );

    if (redirectTo) {
      navigate(redirectTo);
    } else if (openDrawer) {
      setIsCartDrawerOpen(true);
    }
  };

  const handleUpdateQuantity = (id, newQty) => {
    if (newQty <= 0) {
      handleRemoveFromCart(id);
      return;
    }
    setCart((prevCart) => {
      const updatedCart = prevCart.map((item) =>
        item.id === id ? { ...item, quantity: newQty } : item
      );
      localStorage.setItem('studio_cart', JSON.stringify(updatedCart));
      return updatedCart;
    });
  };

  const handleRemoveFromCart = (id) => {
    setCart((prevCart) => {
      const removed = prevCart.find((item) => item.id === id);
      const updatedCart = prevCart.filter((item) => item.id !== id);
      localStorage.setItem('studio_cart', JSON.stringify(updatedCart));
      if (removed) {
        showToast(`Removed "${removed.name}" from cart`, 'info');
      }
      return updatedCart;
    });
  };

  const handleClearCart = ({ silent = false } = {}) => {
    setCart([]);
    localStorage.removeItem('studio_cart');
    localStorage.removeItem('bilberry_order_note');
    if (!silent) {
      showToast('Your cart has been cleared.', 'info');
    }
    navigate('/');
  };

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const shellProps = {
    totalCartCount,
    wishlistCount: wishlist.length,
    currentUser,
    handleLogout,
    isAuthOpen,
    setIsAuthOpen,
    setCurrentUser,
    onSearch: setSearchQuery,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    cart,
    handleUpdateQuantity,
    handleRemoveFromCart
  };

  return (
    <Routes>
      <Route
        path="/"
        element={
          <StorefrontShell {...shellProps}>
            <main style={{ margin: '0 auto', padding: '0 0 40px 0' }}>
              <HeroSlider onShopClick={() => window.scrollTo({ top: 500, behavior: 'smooth' })} />

              <div id="collection-grid">
                <ProductList
                  onAddToCart={handleAddToCart}
                  wishlist={wishlist}
                  onToggleWishlist={toggleWishlist}
                  searchQuery={searchQuery}
                />
              </div>
            </main>
          </StorefrontShell>
        }
      />

      <Route
        path="/products/:id"
        element={
          <StorefrontShell {...shellProps}>
            <ProductDetail
              onAddToCart={handleAddToCart}
              wishlist={wishlist}
              onToggleWishlist={toggleWishlist}
            />
          </StorefrontShell>
        }
      />

      <Route
        path="/cart"
        element={
          <StorefrontShell {...shellProps}>
            <CartPage
              cart={cart}
              onUpdateQuantity={handleUpdateQuantity}
              onRemoveFromCart={handleRemoveFromCart}
              onAddToCart={handleAddToCart}
            />
          </StorefrontShell>
        }
      />

      <Route
        path="/checkout"
        element={
          <StorefrontShell {...shellProps}>
            <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
              <CheckoutDelivery
                cartItems={cart}
                onClearCart={handleClearCart}
                currentUser={currentUser}
                onOpenAuth={setIsAuthOpen}
              />
            </main>
          </StorefrontShell>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedAdminRoute currentUser={currentUser}>
            <AdminLayout currentUser={currentUser} handleLogout={handleLogout}>
              <AdminDashboard />
            </AdminLayout>
          </ProtectedAdminRoute>
        }
      />

      <Route
        path="/wishlist"
        element={
          <StorefrontShell {...shellProps}>
            <main style={{ maxWidth: '1320px', margin: '0 auto', padding: '56px 32px 84px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '32px',
                  paddingBottom: '16px',
                  borderBottom: '1px solid #EAE4DC'
                }}
              >
                <h1 style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>
                  My Wishlist ({wishlist.length})
                </h1>
              </div>

              {wishlist.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '64px 20px',
                    backgroundColor: '#F6F1EB',
                    borderRadius: '18px'
                  }}
                >
                  <h3 style={{ fontSize: '20px', margin: '0 0 10px 0' }}>Your wishlist is currently empty.</h3>
                  <p style={{ color: '#6E6A65', fontSize: '14px', margin: '0 0 24px 0' }}>
                    Tap the heart icon on any product card to save pieces for later.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    style={{
                      padding: '12px 30px',
                      backgroundColor: '#1A1A1A',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                    gap: '26px'
                  }}
                >
                  {wishlist.map((product) => {
                    const imgSrc = resolveImageUrl(product.image_url);
                    return (
                      <div
                        key={product.product_id}
                        style={{
                          border: '1px solid #EAE4DC',
                          borderRadius: '16px',
                          padding: '16px',
                          backgroundColor: '#FFFFFF',
                          textAlign: 'center'
                        }}
                      >
                        <img
                          src={imgSrc}
                          alt={product.name}
                          onError={(e) => {
                            if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
                              e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                            }
                          }}
                          style={{
                            width: '100%',
                            aspectRatio: '1 / 1.05',
                            objectFit: 'cover',
                            borderRadius: '12px',
                            marginBottom: '12px'
                          }}
                        />
                        <h4 style={{ fontSize: '14px', fontWeight: 600, margin: '0 0 6px 0' }}>
                          {product.name}
                        </h4>
                        <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '14px' }}>
                          Rs. {Number(product.base_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={() =>
                              handleAddToCart({
                                id: `prod-${product.product_id}`,
                                product_id: product.product_id,
                                name: product.name,
                                price: Number(product.base_price || 0),
                                image_url: imgSrc,
                                quantity: 1
                              })
                            }
                            style={{
                              padding: '9px 18px',
                              backgroundColor: '#1A1A1A',
                              color: '#FFFFFF',
                              border: 'none',
                              borderRadius: '999px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            Add to Bag
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleWishlist(product)}
                            style={{
                              padding: '9px 14px',
                              backgroundColor: 'transparent',
                              color: '#6E6A65',
                              border: '1px solid #DDD6CD',
                              borderRadius: '999px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </main>
          </StorefrontShell>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <MainApp />
      </Router>
    </ToastProvider>
  );
}