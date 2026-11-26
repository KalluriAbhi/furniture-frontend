import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../App';
import './CartPage.css';

const PROVINCES_BY_COUNTRY = {
  India: [
    'Andaman and Nicobar Islands',
    'Andhra Pradesh',
    'Telangana',
    'Karnataka',
    'Tamil Nadu',
    'Maharashtra',
    'Delhi',
    'Gujarat',
    'Kerala',
    'Rajasthan',
    'Uttar Pradesh',
    'West Bengal'
  ],
  'United Arab Emirates': ['Dubai', 'Abu Dhabi', 'Sharjah'],
  'United States': ['California', 'New York', 'Texas', 'Florida'],
  'United Kingdom': ['England', 'Scotland', 'Wales']
};

export default function CartPage({
  cart = [],
  onUpdateQuantity,
  onRemoveFromCart,
  onAddToCart
}) {
  const navigate = useNavigate();

  const [secondsLeft, setSecondsLeft] = useState(71);
  const [orderNote, setOrderNote] = useState(() => localStorage.getItem('bilberry_order_note') || '');
  const [country, setCountry] = useState('India');
  const [province, setProvince] = useState('Andaman and Nicobar Islands');
  const [postalCode, setPostalCode] = useState('');
  const [shippingEstimateMsg, setShippingEstimateMsg] = useState('');
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [recPage, setRecPage] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('bilberry_order_note', orderNote);
  }, [orderNote]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products`);
        const list = Array.isArray(res.data) ? res.data : res.data.products || [];
        const cartIds = new Set(cart.map((c) => String(c.product_id)));
        const filtered = list.filter((p) => !cartIds.has(String(p.product_id)));
        setRecommendedProducts(filtered.length > 0 ? filtered : list);
      } catch (err) {
        console.error('Failed to load recommended items:', err);
      }
    };
    fetchRecommendations();
  }, [cart]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || item.base_price || 0) * Number(item.quantity || 1),
    0
  );

  const freeShippingThreshold = 2999;
  const unlockedFreeShipping = subtotal >= freeShippingThreshold || subtotal > 0;
  const remainingAmt = Math.max(0, freeShippingThreshold - subtotal);

  const handleEstimateShipping = (e) => {
    e.preventDefault();
    if (!postalCode.trim()) {
      setShippingEstimateMsg('Please enter a Postal/ZIP code to estimate delivery.');
      return;
    }
    setShippingEstimateMsg(
      `Standard shipping to ${province}, ${country} (${postalCode.trim()}) is FREE (5–7 working days).`
    );
  };

  const pageSize = 2;
  const totalPages = Math.max(1, Math.ceil(Math.min(recommendedProducts.length, 10) / pageSize));
  const visibleRecs = recommendedProducts.slice(recPage * pageSize, recPage * pageSize + pageSize);

  const formatRs = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        color: '#1A1A1A',
        fontFamily: 'var(--font-sans, "Plus Jakarta Sans", -apple-system, sans-serif)',
        paddingBottom: '72px'
      }}
    >
      {/* Top Breadcrumb + Centered Title + Countdown Banner */}
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 32px 0', textAlign: 'center' }}>
        <div style={{ fontSize: '12px', color: '#6E6A65', marginBottom: '18px' }}>
          <Link to="/" style={{ color: '#6E6A65', textDecoration: 'none' }}>
            Home
          </Link>
          <span style={{ margin: '0 8px' }}>•</span>
          <span>Your Shopping Cart</span>
        </div>

        <h1 style={{ fontSize: 'clamp(2rem, 3.4vw, 2.75rem)', fontWeight: 700, margin: '0 0 8px' }}>
          Shopping Cart
        </h1>
        <p style={{ fontSize: '13px', color: '#6E6A65', margin: '0 0 24px' }}>
          Review your selected items before purchase. Enjoy a seamless shopping experience!
        </p>

        {/* Limited Stock Countdown Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#FDF4F3',
            border: '1px dashed #E8B4AE',
            borderRadius: '999px',
            padding: '10px 26px',
            fontSize: '13px',
            fontWeight: 500,
            color: '#1A1A1A',
            marginBottom: '36px'
          }}
        >
          <span>🔥</span>
          <span>
            Products are limited, checkout within{' '}
            <strong style={{ color: '#D9383A', fontWeight: 700 }}>
              {mins}m {secs}s
            </strong>
          </span>
        </div>
      </div>

      {/* Main 2-Column Cart Container */}
      <div className="bilberry-cart-grid">
        {/* LEFT COLUMN */}
        <div>
          {cart.length === 0 ? (
            <div
              style={{
                backgroundColor: '#F7F5F2',
                borderRadius: '16px',
                padding: '56px 24px',
                textAlign: 'center',
                marginBottom: '32px'
              }}
            >
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 8px' }}>
                Your shopping cart is empty
              </h3>
              <p style={{ fontSize: '13px', color: '#6E6A65', margin: '0 0 20px' }}>
                Add bedding sets, comforters, or home pieces to continue.
              </p>
              <button
                type="button"
                onClick={() => navigate('/')}
                style={{
                  padding: '12px 32px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#1A1A1A',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Explore Products
              </button>
            </div>
          ) : (
            <div style={{ marginBottom: '32px', overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '520px' }}>
                <thead>
                  <tr
                    style={{
                      borderBottom: '1px solid #EAE4DC',
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#1A1A1A',
                      textAlign: 'left'
                    }}
                  >
                    <th style={{ padding: '0 12px 14px 0' }}>Product</th>
                    <th style={{ padding: '0 12px 14px' }}>Price</th>
                    <th style={{ padding: '0 12px 14px', textAlign: 'center' }}>Quantity</th>
                    <th style={{ padding: '0 0 14px 12px', textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => {
                    const unitPrice = Number(item.price || item.base_price || 0);
                    const qty = Number(item.quantity || 1);
                    const lineTotal = unitPrice * qty;

                    const rawName = item.name || '';
                    const variantMatch = rawName.match(/\(([^)]+)\)$/);
                    const title = variantMatch ? rawName.replace(/\s*\([^)]+\)$/, '') : rawName;
                    const colorLabel = variantMatch ? variantMatch[1] : item.color || '';

                    return (
                      <tr key={item.id} style={{ borderBottom: '1px solid #EAE4DC', verticalAlign: 'top' }}>
                        <td style={{ padding: '20px 12px 20px 0' }}>
                          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                            <img
                              src={
                                item.image_url ||
                                'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=240&q=80'
                              }
                              alt={title}
                              onClick={() => item.product_id && navigate(`/products/${item.product_id}`)}
                              style={{
                                width: '82px',
                                height: '92px',
                                objectFit: 'cover',
                                borderRadius: '10px',
                                backgroundColor: '#F6F1EB',
                                cursor: 'pointer',
                                flexShrink: 0
                              }}
                            />
                            <div>
                              <div
                                onClick={() => item.product_id && navigate(`/products/${item.product_id}`)}
                                style={{
                                  fontSize: '14px',
                                  fontWeight: 600,
                                  color: '#1A1A1A',
                                  cursor: 'pointer',
                                  marginBottom: '4px'
                                }}
                              >
                                {title}
                              </div>
                              {colorLabel && (
                                <div style={{ fontSize: '12px', color: '#7A7671', marginBottom: '8px' }}>
                                  Color: {colorLabel}
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => onRemoveFromCart && onRemoveFromCart(item.id)}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  padding: 0,
                                  fontSize: '12px',
                                  color: '#4A4744',
                                  textDecoration: 'underline',
                                  cursor: 'pointer'
                                }}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </td>

                        <td style={{ padding: '24px 12px', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                          {formatRs(unitPrice)}
                        </td>

                        <td style={{ padding: '20px 12px', textAlign: 'center' }}>
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              border: '1px solid #E2DDD5',
                              borderRadius: '999px',
                              height: '38px',
                              width: '104px',
                              padding: '0 12px',
                              backgroundColor: '#FFFFFF'
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, qty - 1)}
                              aria-label="Decrease quantity"
                              style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '15px',
                                cursor: 'pointer',
                                color: '#1A1A1A',
                                padding: 0
                              }}
                            >
                              −
                            </button>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{qty}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, qty + 1)}
                              aria-label="Increase quantity"
                              style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '15px',
                                cursor: 'pointer',
                                color: '#1A1A1A',
                                padding: 0
                              }}
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td
                          style={{
                            padding: '24px 0 24px 12px',
                            fontSize: '13px',
                            fontWeight: 700,
                            textAlign: 'right',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {formatRs(lineTotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* 3-Column Trust Row */}
          <div className="bilberry-cart-trust-row">
            <div
              style={{
                backgroundColor: '#F6F6F6',
                borderRadius: '12px',
                padding: '24px 16px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '22px', marginBottom: '10px' }}>💬</div>
              <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>Have Questions?</div>
              <p style={{ fontSize: '12px', color: '#6E6A65', margin: 0, lineHeight: 1.55 }}>
                Our experts are here to help! Call us free.
              </p>
            </div>

            <div
              style={{
                backgroundColor: '#F6F6F6',
                borderRadius: '12px',
                padding: '24px 16px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '22px', marginBottom: '10px' }}>🛡️</div>
              <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>Secure Shopping</div>
              <p style={{ fontSize: '12px', color: '#6E6A65', margin: 0, lineHeight: 1.55 }}>
                All transactions are protected by SSL technology.
              </p>
            </div>

            <div
              style={{
                backgroundColor: '#F6F6F6',
                borderRadius: '12px',
                padding: '24px 16px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '22px', marginBottom: '10px' }}>✓</div>
              <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>Privacy Protection</div>
              <p style={{ fontSize: '12px', color: '#6E6A65', margin: 0, lineHeight: 1.55 }}>
                Your privacy is always our top priority.
              </p>
            </div>
          </div>

          {/* "You may also like..." Recommendations */}
          {visibleRecs.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, margin: '0 0 18px' }}>You may also like...</h3>

              <div className="bilberry-cart-recs-grid">
                {visibleRecs.map((rec) => {
                  const recPrice = Number(rec.base_price || 0);
                  return (
                    <div
                      key={rec.product_id}
                      style={{
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'center',
                        border: '1px solid #ECE7E0',
                        borderRadius: '12px',
                        padding: '12px',
                        backgroundColor: '#FFFFFF'
                      }}
                    >
                      <img
                        src={
                          rec.image_url ||
                          'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=240&q=80'
                        }
                        alt={rec.name}
                        onClick={() => navigate(`/products/${rec.product_id}`)}
                        style={{
                          width: '78px',
                          height: '78px',
                          objectFit: 'cover',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          flexShrink: 0
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          onClick={() => navigate(`/products/${rec.product_id}`)}
                          style={{
                            fontSize: '13px',
                            fontWeight: 600,
                            color: '#1A1A1A',
                            cursor: 'pointer',
                            marginBottom: '4px',
                            lineHeight: 1.35
                          }}
                        >
                          {rec.name}
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#2C2A29', marginBottom: '6px' }}>
                          {formatRs(recPrice)}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToCart
                              ? onAddToCart(
                                  {
                                    id: `prod-${rec.product_id}`,
                                    product_id: rec.product_id,
                                    name: rec.name,
                                    price: recPrice,
                                    image_url: rec.image_url,
                                    quantity: 1
                                  },
                                  1,
                                  { openDrawer: false }
                                )
                              : navigate(`/products/${rec.product_id}`)
                          }
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontSize: '12px',
                            fontWeight: 500,
                            color: '#1A1A1A',
                            textDecoration: 'underline',
                            cursor: 'pointer'
                          }}
                        >
                          Select Options
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '18px' }}>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setRecPage(idx)}
                      aria-label={`Recommendation page ${idx + 1}`}
                      style={{
                        width: recPage === idx ? '8px' : '6px',
                        height: recPage === idx ? '8px' : '6px',
                        borderRadius: '50%',
                        border: 'none',
                        padding: 0,
                        backgroundColor: recPage === idx ? '#1A1A1A' : '#CCCCCC',
                        cursor: 'pointer'
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: SUMMARY, NOTE, SHIPPING ESTIMATOR & POLICY CARD */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              backgroundColor: '#F6F6F6',
              borderRadius: '14px',
              padding: '24px'
            }}
          >
            {/* Free Shipping Progress Bar */}
            <div style={{ marginBottom: '22px' }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                <div
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: '999px',
                    backgroundColor: '#2E7D32'
                  }}
                />
                <span
                  style={{
                    marginLeft: '-6px',
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #2E7D32',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px'
                  }}
                >
                  🚚
                </span>
              </div>
              <div style={{ fontSize: '12px', color: '#2C2A29' }}>
                {unlockedFreeShipping ? (
                  <span>Congratulations! You&apos;ve got free shipping!</span>
                ) : (
                  <span>
                    Add <strong>{formatRs(remainingAmt)}</strong> more to unlock{' '}
                    <strong>Free Shipping</strong>
                  </span>
                )}
              </div>
            </div>

            {/* Add Order Note */}
            <div style={{ marginBottom: '20px' }}>
              <label
                htmlFor="cart-order-note"
                style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '8px' }}
              >
                Add Order Note
              </label>
              <textarea
                id="cart-order-note"
                rows={4}
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Add Order Note"
                style={{
                  boxSizing: 'border-box',
                  width: '100%',
                  borderRadius: '10px',
                  border: '1px solid #E2E2E2',
                  backgroundColor: '#FFFFFF',
                  padding: '12px 14px',
                  fontSize: '13px',
                  color: '#1A1A1A',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            {/* Estimate Shipping */}
            <form onSubmit={handleEstimateShipping} style={{ marginBottom: '22px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, marginBottom: '12px' }}>
                Estimate Shipping
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#4A4A4A', marginBottom: '6px' }}>
                  Country/region
                </label>
                <select
                  value={country}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setCountry(nextCountry);
                    const nextProvs = PROVINCES_BY_COUNTRY[nextCountry] || ['Other'];
                    setProvince(nextProvs[0]);
                  }}
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    height: '42px',
                    borderRadius: '8px',
                    border: '1px solid #E2E2E2',
                    backgroundColor: '#FFFFFF',
                    padding: '0 12px',
                    fontSize: '13px',
                    color: '#1A1A1A'
                  }}
                >
                  {Object.keys(PROVINCES_BY_COUNTRY).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#4A4A4A', marginBottom: '6px' }}>
                  Province
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    height: '42px',
                    borderRadius: '8px',
                    border: '1px solid #E2E2E2',
                    backgroundColor: '#FFFFFF',
                    padding: '0 12px',
                    fontSize: '13px',
                    color: '#1A1A1A'
                  }}
                >
                  {(PROVINCES_BY_COUNTRY[country] || ['Other']).map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '12px', color: '#4A4A4A', marginBottom: '6px' }}>
                  Postal/ZIP code
                </label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal/ZIP code"
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    height: '42px',
                    borderRadius: '8px',
                    border: '1px solid #E2E2E2',
                    backgroundColor: '#FFFFFF',
                    padding: '0 12px',
                    fontSize: '13px',
                    color: '#1A1A1A',
                    outline: 'none'
                  }}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#111111',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Estimate Shipping
              </button>

              {shippingEstimateMsg && (
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#2E7D32', lineHeight: 1.45 }}>
                  {shippingEstimateMsg}
                </div>
              )}
            </form>

            {/* Subtotal & Check Out CTA */}
            <div style={{ borderTop: '1px solid #E5E5E5', paddingTop: '18px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '6px'
                }}
              >
                <span style={{ fontSize: '14px', fontWeight: 700 }}>Subtotal:</span>
                <strong style={{ fontSize: '17px', fontWeight: 700 }}>{formatRs(subtotal)}</strong>
              </div>
              <div style={{ fontSize: '12px', color: '#6E6A65', marginBottom: '18px' }}>
                Taxes and shipping calculated at checkout.
              </div>

              <button
                type="button"
                disabled={cart.length === 0}
                onClick={() => navigate('/checkout')}
                style={{
                  width: '100%',
                  height: '46px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#111111',
                  color: '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: cart.length === 0 ? 0.55 : 1
                }}
              >
                Check Out
              </button>
            </div>
          </div>

          {/* Lower Policy Info Card */}
          <div
            style={{
              backgroundColor: '#F6F6F6',
              borderRadius: '14px',
              padding: '22px 24px',
              fontSize: '12px',
              lineHeight: 1.6,
              color: '#4A4A44'
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A1A', marginBottom: '4px' }}>
                Delivery Information
              </div>
              <span>Free returns within 15 days, please make sure the items are in undamaged condition.</span>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A1A', marginBottom: '4px' }}>
                Up to 30-Day Guarantee
              </div>
              <span>
                Any issue with your order? Simply reach out within 30 days of receiving your parcel and
                our support team will assist you.
              </span>
            </div>

            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1A1A1A' }}>Payment Support</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}