import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CartDrawer({
  isOpen,
  onClose,
  cart = [],
  onUpdateQuantity,
  onRemoveFromCart
}) {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + Number(item.price || item.base_price || 0) * Number(item.quantity || 1),
    0
  );

  const freeShippingThreshold = 2999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(17, 17, 17, 0.45)',
        zIndex: 2500,
        display: 'flex',
        justifyContent: 'flex-end'
      }}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '420px',
          height: '100%',
          backgroundColor: '#FFFFFF',
          color: '#1A1A1A',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-10px 0 36px rgba(0, 0, 0, 0.14)',
          fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)'
        }}
      >
        {/* Drawer Header */}
        <div
          style={{
            padding: '18px 22px',
            borderBottom: '1px solid #EAE4DC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 700 }}>
            Shopping Bag ({cart.reduce((acc, i) => acc + (i.quantity || 1), 0)})
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart drawer"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              border: '1px solid #EAE4DC',
              background: '#FAF8F5',
              fontSize: '18px',
              lineHeight: 1,
              cursor: 'pointer',
              color: '#1A1A1A'
            }}
          >
            ×
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        <div
          style={{
            backgroundColor: '#F6F1EB',
            padding: '12px 22px',
            borderBottom: '1px solid #EAE4DC',
            fontSize: '12px'
          }}
        >
          <div style={{ marginBottom: '6px', color: '#2C2A29' }}>
            {remainingForFreeShipping === 0 ? (
              <span>
                You&apos;ve unlocked <strong>Free Shipping</strong>!
              </span>
            ) : (
              <span>
                Add <strong>Rs. {remainingForFreeShipping.toLocaleString('en-IN')}</strong> more for{' '}
                <strong>Free Shipping</strong>
              </span>
            )}
          </div>
          <div
            style={{
              height: '5px',
              width: '100%',
              borderRadius: '999px',
              backgroundColor: '#E5DDD2',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                backgroundColor: '#1A1A1A',
                transition: 'width 0.3s ease'
              }}
            />
          </div>
        </div>

        {/* Line Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 12px', color: '#6E6A65' }}>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#1A1A1A', marginBottom: '8px' }}>
                Your bag is empty
              </div>
              <p style={{ fontSize: '13px', margin: '0 0 20px' }}>
                Explore bedding sets, comforters, and home essentials to get started.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/');
                }}
                style={{
                  padding: '11px 24px',
                  borderRadius: '999px',
                  border: 'none',
                  backgroundColor: '#1A1A1A',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Browse Collection
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {cart.map((item) => {
                const unitPrice = Number(item.price || item.base_price || 0);
                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '76px 1fr',
                      gap: '14px',
                      paddingBottom: '16px',
                      borderBottom: '1px solid #F0ECE6'
                    }}
                  >
                    <img
                      src={
                        item.image_url ||
                        'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=300&q=80'
                      }
                      alt={item.name}
                      style={{
                        width: '76px',
                        height: '90px',
                        objectFit: 'cover',
                        borderRadius: '10px',
                        backgroundColor: '#F6F1EB'
                      }}
                    />

                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                          <div style={{ fontSize: '13px', fontWeight: 600, lineHeight: 1.35 }}>
                            {item.name}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveFromCart && onRemoveFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#8E8A84',
                              fontSize: '12px',
                              cursor: 'pointer',
                              padding: 0
                            }}
                          >
                            Remove
                          </button>
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '6px' }}>
                          Rs. {(unitPrice * (item.quantity || 1)).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid #DDD6CD',
                          borderRadius: '999px',
                          height: '30px',
                          padding: '0 8px',
                          width: 'fit-content',
                          gap: '10px',
                          marginTop: '10px'
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, (item.quantity || 1) - 1)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', padding: 0 }}
                        >
                          −
                        </button>
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>{item.quantity || 1}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity && onUpdateQuantity(item.id, (item.quantity || 1) + 1)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', padding: 0 }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div
            style={{
              padding: '18px 22px 24px',
              borderTop: '1px solid #EAE4DC',
              backgroundColor: '#FAF8F5'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '6px',
                fontSize: '14px'
              }}
            >
              <span style={{ color: '#4A4744' }}>Subtotal</span>
              <strong style={{ fontSize: '17px' }}>
                Rs. {subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </div>
            <div style={{ fontSize: '11px', color: '#6E6A65', marginBottom: '14px' }}>
              Taxes and shipping calculated at checkout.
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/checkout');
              }}
              style={{
                width: '100%',
                height: '44px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#1A1A1A',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                marginBottom: '8px'
              }}
            >
              Proceed to Checkout
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('/cart');
              }}
              style={{
                width: '100%',
                height: '40px',
                borderRadius: '999px',
                border: '1px solid #1A1A1A',
                backgroundColor: 'transparent',
                color: '#1A1A1A',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              View Full Cart Page
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}