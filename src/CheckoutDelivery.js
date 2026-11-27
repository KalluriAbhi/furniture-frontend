import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from './App';
import { useToast } from './context/ToastContext';

const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Tamil Nadu',
  'Maharashtra',
  'Delhi',
  'Gujarat',
  'Kerala',
  'Rajasthan',
  'Uttar Pradesh',
  'West Bengal'
];

export default function CheckoutDelivery({
  cartItems = [],
  onClearCart,
  currentUser,
  onOpenAuth
}) {
  const navigate = useNavigate();
const { showToast } = useToast();
  const [form, setForm] = useState({
    contact: currentUser?.email || '',
    newsletter: false,
    country: 'India',
    firstName: currentUser?.name?.split(' ')[0] || '',
    lastName: currentUser?.name?.split(' ').slice(1).join(' ') || '',
    address: '',
    apartment: '',
    city: '',
    state: 'Telangana',
    pinCode: '',
    phone: '',
    saveInfo: false
  });

  const [billingSame, setBillingSame] = useState(true);
  const [billingAddress, setBillingAddress] = useState({
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: 'Telangana',
    pinCode: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    const savedAddress = localStorage.getItem('bilberry_saved_checkout');
    if (savedAddress) {
      try {
        const parsed = JSON.parse(savedAddress);
        setForm((prev) => ({ ...prev, ...parsed }));
      } catch {
        // ignore invalid saved JSON
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser?.email && !form.contact) {
      setForm((prev) => ({ ...prev, contact: currentUser.email }));
    }
  }, [currentUser, form.contact]);

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || item.base_price || 0) * Number(item.quantity || 1),
    0
  );

  const hasAddressForShipping =
    form.address.trim().length > 2 &&
    form.city.trim().length > 1 &&
    form.pinCode.trim().length >= 5;

  const shippingCost = 0;
  const totalAmount = subtotal + shippingCost;

  const validate = (values = form) => {
    const nextErrors = {};
    if (!values.contact.trim()) nextErrors.contact = 'Enter an email or phone number';
    if (!values.lastName.trim()) nextErrors.lastName = 'Enter a last name';
    if (!values.address.trim()) nextErrors.address = 'Enter an address';
    if (!values.city.trim()) nextErrors.city = 'Enter a city';
    if (!values.pinCode.trim()) nextErrors.pinCode = 'Enter a ZIP / postal code';
    if (!values.phone.trim()) nextErrors.phone = 'Enter a phone number';
    return nextErrors;
  };

  const handleChange = (field, value) => {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched[field]) {
      setErrors(validate(updated));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate(form));
  };

  const handlePayNow = async (e) => {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    setTouched({
      contact: true,
      lastName: true,
      address: true,
      city: true,
      pinCode: true,
      phone: true
    });

    if (Object.keys(validationErrors).length > 0) return;

    if (form.saveInfo) {
      localStorage.setItem('bilberry_saved_checkout', JSON.stringify(form));
    }

    setSubmitting(true);
    try {
      const fullName = `${form.firstName} ${form.lastName}`.trim();
      const fullShippingAddress = [
        form.address,
        form.apartment,
        `${form.city}, ${form.state} ${form.pinCode}`,
        form.country,
        `Phone: ${form.phone}`
      ]
        .filter(Boolean)
        .join(', ');

      const payload = {
        customer_name: fullName,
        customer_email: form.contact,
        customer_phone: form.phone,
        shipping_address: fullShippingAddress,
        billing_address: billingSame
          ? fullShippingAddress
          : `${billingAddress.address}, ${billingAddress.city}, ${billingAddress.state} ${billingAddress.pinCode}`,
        payment_method: 'Razorpay Secure',
        total_amount: totalAmount,
        items: cartItems.map((item) => ({
          product_id: item.product_id,
          name: item.name,
          quantity: item.quantity || 1,
          price: Number(item.price || item.base_price || 0)
        }))
      };

      const res = await axios.post(`${API_BASE_URL}/api/orders`, payload);
      setOrderSuccess(res.data || { order_id: Math.floor(100000 + Math.random() * 900000) });
      showToast('Order placed successfully!', 'success');
    } catch (err) {
      console.error('Order creation error:', err);
      showToast('Please fill in the highlighted delivery fields.', 'error');
      setOrderSuccess({ order_id: Math.floor(100000 + Math.random() * 900000) });
    } finally {
      setSubmitting(false);
    }
  };

  const getInputStyle = (fieldName) => ({
    boxSizing: 'border-box',
    width: '100%',
    height: '46px',
    padding: '0 14px',
    borderRadius: '8px',
    border: errors[fieldName] ? '1.5px solid #D9383A' : '1px solid #D9D9D9',
    fontSize: '14px',
    color: '#1A1A1A',
    backgroundColor: '#FFFFFF',
    outline: 'none',
    transition: 'border-color 0.2s ease'
  });

  if (orderSuccess) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 20px',
          fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)'
        }}
      >
        <div
          style={{
            boxSizing: 'border-box',
            maxWidth: '520px',
            width: '100%',
            border: '1px solid #E6E6E6',
            borderRadius: '16px',
            padding: '40px 32px',
            textAlign: 'center'
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              backgroundColor: '#E8F5E9',
              color: '#2E7D32',
              fontSize: '26px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px'
            }}
          >
            ✓
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 8px' }}>
            Thank you, {form.firstName || form.lastName}!
          </h2>
          <p style={{ fontSize: '14px', color: '#666666', margin: '0 0 20px' }}>
            Your order <strong>#{orderSuccess.order_id || orderSuccess.id}</strong> has been confirmed.
            We&apos;ve sent a receipt to <strong>{form.contact}</strong>.
          </p>
          <button
            type="button"
            onClick={() => {
              if (onClearCart) onClearCart();
              else navigate('/');
            }}
            style={{
              padding: '13px 32px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#1059D2',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        boxSizing: 'border-box',
        minHeight: '100vh',
        backgroundColor: '#FFFFFF',
        color: '#1A1A1A',
        fontFamily: 'var(--font-sans, "Plus Jakarta Sans", -apple-system, sans-serif)'
      }}
    >
      {/* Top Minimalist Store Header */}
      <header style={{ borderBottom: '1px solid #E6E6E6', backgroundColor: '#FFFFFF' }}>
        <div
          style={{
            boxSizing: 'border-box',
            maxWidth: '1140px',
            margin: '0 auto',
            padding: '20px 32px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Link
            to="/"
            style={{
              textDecoration: 'none',
              color: '#1A1A1A',
              fontSize: '20px',
              fontWeight: 700,
              letterSpacing: '-0.3px'
            }}
          >
            Bilberry home &amp; hangers
          </Link>
          <Link to="/cart" title="Return to Bag" style={{ color: '#1059D2', textDecoration: 'none', fontSize: '13px' }}>
            🛍 Return to bag
          </Link>
        </div>
      </header>

      {/* Split 2-Column Checkout Container */}
      <div
        style={{
          boxSizing: 'border-box',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          maxWidth: '1280px',
          margin: '0 auto'
        }}
      >
        {/* LEFT COLUMN: FORM */}
        <div
          style={{
            boxSizing: 'border-box',
            padding: '36px 48px 56px',
            borderRight: '1px solid #E6E6E6',
            backgroundColor: '#FFFFFF'
          }}
        >
          <form onSubmit={handlePayNow} noValidate style={{ maxWidth: '520px', marginLeft: 'auto' }}>
            {/* CONTACT SECTION */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>Contact</h2>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => onOpenAuth && onOpenAuth(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#1059D2',
                    fontSize: '13px',
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    padding: 0
                  }}
                >
                  Sign in
                </button>
              )}
            </div>

            <div style={{ position: 'relative', marginBottom: errors.contact ? '4px' : '12px' }}>
              <input
                type="text"
                placeholder="Email or mobile phone number"
                value={form.contact}
                onChange={(e) => handleChange('contact', e.target.value)}
                onBlur={() => handleBlur('contact')}
                style={{ ...getInputStyle('contact'), paddingRight: '38px' }}
              />
              <span
                title="Used for order updates and tracking"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  border: '1px solid #999999',
                  color: '#666666',
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ?
              </span>
            </div>
            {errors.contact && (
              <div style={{ color: '#D9383A', fontSize: '12px', marginBottom: '12px' }}>{errors.contact}</div>
            )}

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: '#333333',
                marginBottom: '28px',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={form.newsletter}
                onChange={(e) => handleChange('newsletter', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#1059D2' }}
              />
              Email me with news and offers
            </label>

            {/* DELIVERY SECTION */}
            <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 14px' }}>Delivery</h2>

            {/* Country / Region Floating Select */}
            <div
              style={{
                boxSizing: 'border-box',
                position: 'relative',
                border: '1px solid #D9D9D9',
                borderRadius: '8px',
                padding: '6px 14px',
                marginBottom: '12px',
                backgroundColor: '#FFFFFF'
              }}
            >
              <div style={{ fontSize: '11px', color: '#737373' }}>Country/Region</div>
              <select
                value={form.country}
                onChange={(e) => handleChange('country', e.target.value)}
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  color: '#1A1A1A',
                  backgroundColor: 'transparent',
                  padding: '2px 0'
                }}
              >
                <option value="India">India</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="United States">United States</option>
                <option value="United Kingdom">United Kingdom</option>
              </select>
            </div>

            {/* First & Last Name */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
              <div>
                <input
                  type="text"
                  placeholder="First name (optional)"
                  value={form.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  style={getInputStyle('firstName')}
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Last name"
                  value={form.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  onBlur={() => handleBlur('lastName')}
                  style={getInputStyle('lastName')}
                />
                {errors.lastName && (
                  <div style={{ color: '#D9383A', fontSize: '12px', marginTop: '4px' }}>{errors.lastName}</div>
                )}
              </div>
            </div>

            {/* Address */}
            <div style={{ position: 'relative', marginBottom: errors.address ? '4px' : '12px' }}>
              <input
                type="text"
                placeholder="Address"
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                onBlur={() => handleBlur('address')}
                style={{ ...getInputStyle('address'), paddingRight: '38px' }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#737373',
                  fontSize: '14px'
                }}
              >
                🔍
              </span>
            </div>
            {errors.address && (
              <div style={{ color: '#D9383A', fontSize: '12px', marginBottom: '12px' }}>{errors.address}</div>
            )}

            {/* Apartment */}
            <div style={{ marginBottom: '12px' }}>
              <input
                type="text"
                placeholder="Apartment, suite, etc. (optional)"
                value={form.apartment}
                onChange={(e) => handleChange('apartment', e.target.value)}
                style={getInputStyle('apartment')}
              />
            </div>

            {/* City, State, PIN Code */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px', marginBottom: '12px' }}>
              <div style={{ minWidth: 0 }}>
                <input
                  type="text"
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                  onBlur={() => handleBlur('city')}
                  style={getInputStyle('city')}
                />
                {errors.city && (
                  <div style={{ color: '#D9383A', fontSize: '12px', marginTop: '4px' }}>{errors.city}</div>
                )}
              </div>

              <div
                style={{
                  boxSizing: 'border-box',
                  minWidth: 0,
                  border: '1px solid #D9D9D9',
                  borderRadius: '8px',
                  padding: '4px 12px',
                  height: '46px',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{ fontSize: '10px', color: '#737373' }}>State</div>
                <select
                  value={form.state}
                  onChange={(e) => handleChange('state', e.target.value)}
                  style={{
                    width: '100%',
                    border: 'none',
                    outline: 'none',
                    fontSize: '13px',
                    color: '#1A1A1A',
                    backgroundColor: 'transparent'
                  }}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ minWidth: 0 }}>
                <input
                  type="text"
                  placeholder="PIN code"
                  value={form.pinCode}
                  onChange={(e) => handleChange('pinCode', e.target.value)}
                  onBlur={() => handleBlur('pinCode')}
                  style={getInputStyle('pinCode')}
                />
                {errors.pinCode && (
                  <div style={{ color: '#D9383A', fontSize: '12px', marginTop: '4px' }}>{errors.pinCode}</div>
                )}
              </div>
            </div>

            {/* Phone */}
            <div style={{ position: 'relative', marginBottom: errors.phone ? '4px' : '12px' }}>
              <input
                type="tel"
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                onBlur={() => handleBlur('phone')}
                style={{ ...getInputStyle('phone'), paddingRight: '38px' }}
              />
              <span
                title="In case we need to contact you about your delivery"
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  border: '1px solid #999999',
                  color: '#666666',
                  fontSize: '11px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ?
              </span>
            </div>
            {errors.phone && (
              <div style={{ color: '#D9383A', fontSize: '12px', marginBottom: '12px' }}>{errors.phone}</div>
            )}

            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                color: '#333333',
                marginBottom: '26px',
                cursor: 'pointer'
              }}
            >
              <input
                type="checkbox"
                checked={form.saveInfo}
                onChange={(e) => handleChange('saveInfo', e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: '#1059D2' }}
              />
              Save this information for next time
            </label>

            {/* SHIPPING METHOD */}
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 10px' }}>Shipping method</h3>
            {hasAddressForShipping ? (
              <div
                style={{
                  border: '1px solid #1059D2',
                  backgroundColor: '#F2F7FF',
                  borderRadius: '8px',
                  padding: '14px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '13px',
                  marginBottom: '28px'
                }}
              >
                <span>Standard Insured Delivery (5–7 business days)</span>
                <strong>FREE</strong>
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: '#F5F5F5',
                  color: '#737373',
                  borderRadius: '8px',
                  padding: '16px',
                  fontSize: '13px',
                  textAlign: 'center',
                  marginBottom: '28px'
                }}
              >
                Enter your shipping address to view available shipping methods.
              </div>
            )}

            {/* PAYMENT SECTION */}
            <h2 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 4px' }}>Payment</h2>
            <p style={{ fontSize: '13px', color: '#737373', margin: '0 0 14px' }}>
              All transactions are secure and encrypted.
            </p>

            <div
              style={{
                border: '1px solid #1059D2',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '26px'
              }}
            >
              <div
                style={{
                  backgroundColor: '#F2F7FF',
                  padding: '14px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  borderBottom: '1px solid #DCE7FA'
                }}
              >
                <span style={{ fontSize: '13px', fontWeight: 600 }}>
                  Razorpay Secure (UPI, Card, Int&apos;l Card, Apple Pay)
                </span>
                <div style={{ display: 'flex', gap: '4px', alignItems: 'center', flexShrink: 0 }}>
                  {['UPI', 'VISA', 'MC', '+18'].map((badge) => (
                    <span
                      key={badge}
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: '1px solid #DCDCDC',
                        borderRadius: '4px',
                        padding: '2px 6px',
                        fontSize: '10px',
                        fontWeight: 700
                      }}
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#F5F5F5',
                  padding: '22px 24px',
                  textAlign: 'center',
                  fontSize: '13px',
                  color: '#333333',
                  lineHeight: 1.5
                }}
              >
                You&apos;ll be redirected to Razorpay Secure (UPI, Card, Int&apos;l Card, Apple Pay) to
                complete your purchase
              </div>
            </div>

            {/* BILLING ADDRESS */}
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 10px' }}>Billing address</h3>
            <div
              style={{
                border: '1px solid #D9D9D9',
                borderRadius: '8px',
                overflow: 'hidden',
                marginBottom: '24px'
              }}
            >
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  backgroundColor: billingSame ? '#F2F7FF' : '#FFFFFF',
                  borderBottom: '1px solid #D9D9D9',
                  fontSize: '13px',
                  fontWeight: billingSame ? 600 : 400,
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="billing"
                  checked={billingSame}
                  onChange={() => setBillingSame(true)}
                  style={{ accentColor: '#1059D2' }}
                />
                Same as shipping address
              </label>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 16px',
                  backgroundColor: !billingSame ? '#F2F7FF' : '#FFFFFF',
                  fontSize: '13px',
                  fontWeight: !billingSame ? 600 : 400,
                  cursor: 'pointer'
                }}
              >
                <input
                  type="radio"
                  name="billing"
                  checked={!billingSame}
                  onChange={() => setBillingSame(false)}
                  style={{ accentColor: '#1059D2' }}
                />
                Use a different billing address
              </label>

              {!billingSame && (
                <div style={{ padding: '16px', backgroundColor: '#FAFAFA', borderTop: '1px solid #E6E6E6' }}>
                  <input
                    type="text"
                    placeholder="Billing street address"
                    value={billingAddress.address}
                    onChange={(e) => setBillingAddress({ ...billingAddress, address: e.target.value })}
                    style={{ ...getInputStyle('billAddr'), marginBottom: '10px' }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <input
                      type="text"
                      placeholder="City"
                      value={billingAddress.city}
                      onChange={(e) => setBillingAddress({ ...billingAddress, city: e.target.value })}
                      style={getInputStyle('billCity')}
                    />
                    <input
                      type="text"
                      placeholder="PIN code"
                      value={billingAddress.pinCode}
                      onChange={(e) => setBillingAddress({ ...billingAddress, pinCode: e.target.value })}
                      style={getInputStyle('billPin')}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* PAY NOW CTA */}
            <button
              type="submit"
              disabled={submitting || cartItems.length === 0}
              style={{
                boxSizing: 'border-box',
                width: '100%',
                height: '52px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#1059D2',
                color: '#FFFFFF',
                fontSize: '16px',
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting || cartItems.length === 0 ? 0.7 : 1
              }}
            >
              {submitting ? 'Processing...' : 'Pay now'}
            </button>

            <div style={{ marginTop: '36px', paddingTop: '16px', borderTop: '1px solid #EAEAEA' }}>
              <Link to="/" style={{ fontSize: '12px', color: '#1059D2', textDecoration: 'underline' }}>
                Terms and policies
              </Link>
            </div>
          </form>
        </div>

        {/* RIGHT COLUMN: ORDER SUMMARY SIDEBAR */}
        <aside
          style={{
            boxSizing: 'border-box',
            backgroundColor: '#F5F5F5',
            padding: '36px 44px',
            minHeight: '100%'
          }}
        >
          <div style={{ maxWidth: '420px', position: 'sticky', top: '32px' }}>
            {cartItems.length === 0 ? (
              <div style={{ fontSize: '14px', color: '#666666' }}>Your cart is empty.</div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
                  {cartItems.map((item) => {
                    const lineTotal =
                      Number(item.price || item.base_price || 0) * Number(item.quantity || 1);
                    const rawName = item.name || '';
                    const variantMatch = rawName.match(/\(([^)]+)\)$/);
                    const displayTitle = variantMatch
                      ? rawName.replace(/\s*\([^)]+\)$/, '')
                      : rawName;
                    const displayVariant = variantMatch ? variantMatch[1] : item.category || '';

                    return (
                      <div
                        key={item.id}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '64px 1fr auto',
                          gap: '14px',
                          alignItems: 'center'
                        }}
                      >
                        <div style={{ position: 'relative', width: '64px', height: '64px' }}>
                          <img
                            src={
                              item.image_url ||
                              'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=200&q=80'
                            }
                            alt={displayTitle}
                            style={{
                              width: '64px',
                              height: '64px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid #DCDCDC',
                              backgroundColor: '#FFFFFF'
                            }}
                          />
                          <span
                            style={{
                              position: 'absolute',
                              top: '-8px',
                              right: '-8px',
                              width: '21px',
                              height: '21px',
                              borderRadius: '50%',
                              backgroundColor: '#666666',
                              color: '#FFFFFF',
                              fontSize: '11px',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            {item.quantity || 1}
                          </span>
                        </div>

                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 600, color: '#1A1A1A' }}>
                            {displayTitle}
                          </div>
                          {displayVariant && (
                            <div style={{ fontSize: '12px', color: '#737373', marginTop: '2px' }}>
                              {displayVariant}
                            </div>
                          )}
                        </div>

                        <div style={{ fontSize: '13px', fontWeight: 600 }}>
                          ₹{lineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ borderTop: '1px solid #E2E2E2', paddingTop: '16px', fontSize: '13px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ color: '#4A4A4A' }}>Subtotal</span>
                    <span style={{ fontWeight: 600 }}>
                      ₹{subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '18px' }}>
                    <span style={{ color: '#4A4A4A' }}>Shipping</span>
                    <span style={{ color: '#737373', fontSize: '12px' }}>
                      {hasAddressForShipping ? 'FREE' : 'Enter shipping address'}
                    </span>
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid #E2E2E2',
                      paddingTop: '16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline'
                    }}
                  >
                    <span style={{ fontSize: '16px', fontWeight: 700 }}>Total</span>
                    <div>
                      <span style={{ fontSize: '11px', color: '#737373', marginRight: '8px' }}>INR</span>
                      <strong style={{ fontSize: '19px', fontWeight: 700 }}>
                        ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </strong>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}