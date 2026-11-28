import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from '../App';

export default function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist,
  onAddToCart
}) {
  const [hovered, setHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!quickViewOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setQuickViewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [quickViewOpen]);

  const sellingPrice = Number(product.base_price || 0);
  const originalPrice = Number(product.original_price || 0);
  const hasDiscount = originalPrice > sellingPrice && sellingPrice > 0;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
    : 0;
  const isOutOfStock = Number(product.stock_quantity) === 0;

  const resolvedImg = resolveImageUrl(product.image_url);

  const handleImageError = (e) => {
    if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
    }
  };

  const circleIconStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#FFFFFF',
    border: 'none',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, background-color 0.2s ease'
  };

  return (
    <>
      <div
        onClick={() => navigate(`/products/${product.product_id}`)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setBtnHovered(false);
        }}
        style={{
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          textAlign: 'center'
        }}
      >
        {/* Rounded Image Container */}
        <div
          style={{
            position: 'relative',
            aspectRatio: '1 / 1.05',
            borderRadius: '16px',
            overflow: 'hidden',
            backgroundColor: '#F6F1EB',
            marginBottom: '14px'
          }}
        >
          <img
            src={resolvedImg}
            alt={product.name}
            onError={handleImageError}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: hovered ? 'scale(1.05)' : 'scale(1)',
              transition: 'transform 0.55s ease'
            }}
          />

          {/* Top-Left Badge: Out of Stock OR Discount % */}
          {isOutOfStock ? (
            <span
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                backgroundColor: '#5B5957',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 600,
                padding: '5px 11px',
                borderRadius: '6px'
              }}
            >
              Out of Stock
            </span>
          ) : hasDiscount ? (
            <span
              style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                backgroundColor: '#D9383A',
                color: '#FFFFFF',
                fontSize: '11px',
                fontWeight: 700,
                padding: '5px 11px',
                borderRadius: '6px'
              }}
            >
              -{discountPercent}%
            </span>
          ) : null}

          {/* Top-Right Action Stack: Wishlist Heart (always visible) + Compare & Quick View (on hover) */}
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              zIndex: 2
            }}
          >
            {/* 1. Heart Icon (Always Visible) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onToggleWishlist) onToggleWishlist(product);
              }}
              title="Add to Wishlist"
              aria-label="Add to Wishlist"
              style={circleIconStyle}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill={isWishlisted ? '#D9383A' : 'none'}
                stroke={isWishlisted ? '#D9383A' : '#1A1A1A'}
                strokeWidth="1.9"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </button>

            {/* 2. Compare / Layers Icon (Appears on Hover) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/products/${product.product_id}`);
              }}
              title="Compare / View Variants"
              aria-label="Compare"
              style={{
                ...circleIconStyle,
                opacity: hovered ? 1 : 0,
                transform: hovered ? 'translateY(0)' : 'translateY(-8px)',
                pointerEvents: hovered ? 'auto' : 'none',
                transition: 'all 0.22s ease 0.04s'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </button>

            {/* 3. Quick View Eye Icon (Appears on Hover) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              title="Quick View"
              aria-label="Quick View"
              style={{
                ...circleIconStyle,
                opacity: hovered ? 1 : 0,
                transform: hovered ? 'translateY(0)' : 'translateY(-8px)',
                pointerEvents: hovered ? 'auto' : 'none',
                transition: 'all 0.22s ease 0.08s'
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>

          {/* Bottom Wide White Pill Button ("Select Options") on Hover */}
          {!isOutOfStock && (
            <button
              type="button"
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/products/${product.product_id}`);
              }}
              style={{
                position: 'absolute',
                bottom: '14px',
                left: '14px',
                right: '14px',
                padding: '13px 20px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: btnHovered ? '#1A1A1A' : '#FFFFFF',
                color: btnHovered ? '#FFFFFF' : '#1A1A1A',
                fontSize: '13px',
                fontWeight: 600,
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                opacity: hovered ? 1 : 0,
                transform: hovered ? 'translateY(0)' : 'translateY(14px)',
                pointerEvents: hovered ? 'auto' : 'none',
                cursor: 'pointer',
                transition: 'all 0.25s ease'
              }}
            >
              Select Options
            </button>
          )}
        </div>

        {/* Centered Title */}
        <h4
          style={{
            fontSize: '14px',
            fontWeight: 600,
            color: '#1A1A1A',
            margin: '0 0 6px 0',
            lineHeight: 1.35
          }}
        >
          {product.name}
        </h4>

        {/* Centered Price Line */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
          <span style={{ fontWeight: 600, color: hasDiscount ? '#D9383A' : '#1A1A1A' }}>
            Rs. {sellingPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          {hasDiscount && (
            <span style={{ textDecoration: 'line-through', color: '#8E8A84', fontSize: '12px' }}>
              Rs. {originalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          )}
        </div>
      </div>

      {/* Quick View Modal (Triggered by the Eye Icon) */}
      {quickViewOpen && (
        <div
          onClick={() => setQuickViewOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '20px',
              maxWidth: '760px',
              width: '100%',
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              position: 'relative',
              boxShadow: '0 20px 50px rgba(0,0,0,0.2)'
            }}
          >
            <button
              type="button"
              onClick={() => setQuickViewOpen(false)}
              aria-label="Close quick view"
              style={{
                position: 'absolute',
                top: '14px',
                right: '14px',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid #EAE4DC',
                backgroundColor: '#FFFFFF',
                cursor: 'pointer',
                fontSize: '16px',
                zIndex: 2
              }}
            >
              ×
            </button>

            <img
              src={resolvedImg}
              alt={product.name}
              onError={handleImageError}
              style={{ width: '100%', height: '100%', minHeight: '320px', objectFit: 'cover' }}
            />

            <div style={{ padding: '32px', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#6E6A65', marginBottom: '8px' }}>
                {product.category || 'Bilberry Collection'}
              </div>
              <h3 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 12px 0' }}>{product.name}</h3>
              <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px', color: hasDiscount ? '#D9383A' : '#1A1A1A' }}>
                Rs. {sellingPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              {product.material && (
                <p style={{ fontSize: '13px', color: '#4A4744', margin: '0 0 24px 0' }}>
                  <strong>Material:</strong> {product.material}
                </p>
              )}

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {!isOutOfStock && (
                  <button
                    type="button"
                    onClick={() => {
                      if (onAddToCart) {
                        onAddToCart({
                          id: `prod-${product.product_id}`,
                          product_id: product.product_id,
                          name: product.name,
                          price: sellingPrice,
                          image_url: resolvedImg,
                          quantity: 1
                        });
                      }
                      setQuickViewOpen(false);
                    }}
                    style={{
                      flex: 1,
                      padding: '13px 20px',
                      backgroundColor: '#1A1A1A',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '999px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Add to Bag
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setQuickViewOpen(false);
                    navigate(`/products/${product.product_id}`);
                  }}
                  style={{
                    padding: '13px 20px',
                    backgroundColor: 'transparent',
                    color: '#1A1A1A',
                    border: '1px solid #1A1A1A',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Full Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}