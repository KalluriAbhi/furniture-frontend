import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL } from '../App';
import './ProductDetail.css';
import { useToast } from '../context/ToastContext';

const DEFAULT_COLOR_VARIANTS = [
  'Ivory & Porcelain Blue',
  'Silver Grey & Slate Blue',
  'Taupe & Dusty Rose',
  'Lilac Grey & Rose Copper'
];

const REEL_ITEMS = [
  {
    id: 1,
    title: 'Handcrafted Bedding Drape',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2,
    title: 'Handmade Botanical Designs',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 3,
    title: 'Soft Comforter Fold Check',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 4,
    title: 'Egyptian Cotton Bedcover',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 5,
    title: 'Luxury Quilted Weave Detail',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80'
  }
];

const HAPPY_FACES = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=500&q=80'
];

const parseArrayField = (val, fallback = []) => {
  if (Array.isArray(val)) {
    const cleaned = val.map((item) => String(item).trim()).filter(Boolean);
    return cleaned.length > 0 ? cleaned : fallback;
  }
  if (typeof val === 'string' && val.trim()) {
    try {
      const parsed = JSON.parse(val);
      if (Array.isArray(parsed)) {
        const cleaned = parsed.map((item) => String(item).trim()).filter(Boolean);
        if (cleaned.length > 0) return cleaned;
      }
    } catch (_) {
      // Split plain string by newline or comma
    }
    const split = val
      .split(/[\r\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (split.length > 0) return split;
  }
  return fallback;
};

export default function ProductDetail({ onAddToCart, wishlist = [], onToggleWishlist }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeThumb, setActiveThumb] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [openAccordions, setOpenAccordions] = useState({
    description: false,
    shipping: false,
    returns: false
  });
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActiveThumb(0);
    setQuantity(1);
    setZoomed(false);

    const loadProductData = async () => {
      setLoading(true);
      try {
        const [singleRes, listRes] = await Promise.allSettled([
          axios.get(`${API_BASE_URL}/api/products/${id}`),
          axios.get(`${API_BASE_URL}/api/products`)
        ]);

        let resolvedItem = null;

        if (listRes.status === 'fulfilled') {
          const list = Array.isArray(listRes.value.data)
            ? listRes.value.data
            : listRes.value.data.products || [];
          setAllProducts(list);
          resolvedItem = list.find((p) => String(p.product_id) === String(id)) || null;
        }

        if (singleRes.status === 'fulfilled' && singleRes.value.data) {
          const item = singleRes.value.data.product || singleRes.value.data;
          if (item && (item.product_id || item.name)) {
            resolvedItem = item;
          }
        }

        if (!resolvedItem && listRes.status === 'fulfilled') {
          const list = Array.isArray(listRes.value.data)
            ? listRes.value.data
            : listRes.value.data.products || [];
          resolvedItem = list[0] || null;
        }

        setProduct(resolvedItem);
        const colorsList = parseArrayField(resolvedItem?.colors, DEFAULT_COLOR_VARIANTS);
        setSelectedColor(colorsList[0] || '');
      } catch (err) {
        console.error('Failed to load product detail:', err);
      } finally {
        setLoading(false);
      }
    };

    loadProductData();
  }, [id]);

  if (loading) {
    return (
      <div className="pdp-page" style={{ padding: '96px 24px', textAlign: 'center', color: '#6E6A65' }}>
        Loading piece details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pdp-page" style={{ padding: '96px 24px', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <button
          type="button"
          onClick={() => navigate('/')}
          style={{
            marginTop: '16px',
            padding: '12px 28px',
            borderRadius: '999px',
            border: 'none',
            background: '#1A1A1A',
            color: '#FFF',
            cursor: 'pointer'
          }}
        >
          Back to Storefront
        </button>
      </div>
    );
  }

  const fallbackImg =
    'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1000&q=85';
  const baseImg = product.image_url || fallbackImg;

  const extraGallery = parseArrayField(product.gallery_images, []);
  const galleryImages = Array.from(new Set([baseImg, ...extraGallery].filter(Boolean)));

  const colorVariants = parseArrayField(product.colors, DEFAULT_COLOR_VARIANTS);
  const activeColor = selectedColor || colorVariants[0] || '';

  const highlightsList = parseArrayField(product.highlights, [
    product.material || 'Soft, breathable weave with refined finishing',
    'Coordinated aesthetic suited for modern & classic interiors',
    'Skin-friendly surface designed for year-round comfort',
    'Easy care and durable stitching for long-term use'
  ]);

  const whatsIncludedList = parseArrayField(product.whats_included, [
    `1. Primary ${product.name} — Crafted for a clean, structured drape`,
    '2. Coordinated Pillow / Cushion Covers — Matching edge finish'
  ]);

  const perfectForList = parseArrayField(product.perfect_for, [
    'Wedding and anniversary gifting',
    'Home makeovers and housewarmings',
    'Everyday luxury bedroom styling'
  ]);

  const sellingPrice = Number(product.base_price || 0);
  const originalPrice = Number(product.original_price || 0);
  const hasDiscount = originalPrice > sellingPrice && sellingPrice > 0;
  const discountPct = hasDiscount
    ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
    : 0;

  const stockCount =
    product.stock_quantity !== undefined && product.stock_quantity !== null
      ? Number(product.stock_quantity)
      : 3;

  const isWishlisted = wishlist.some((w) => w.product_id === product.product_id);

  const buildCartPayload = () => ({
    id: `prod-${product.product_id}-${activeColor || 'default'}`,
    product_id: product.product_id,
    name: activeColor ? `${product.name} (${activeColor})` : product.name,
    price: sellingPrice,
    image_url: baseImg,
    quantity
  });

  const handleBuyNow = () => {
    if (onAddToCart) {
      onAddToCart(buildCartPayload(), quantity, {
        openDrawer: false,
        redirectTo: '/checkout'
      });
    } else {
      navigate('/checkout');
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast('Product link copied to clipboard!', 'info');
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const toggleAccordion = (key) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const currentIdx = allProducts.findIndex((p) => String(p.product_id) === String(product.product_id));
  const prevProduct = currentIdx > 0 ? allProducts[currentIdx - 1] : null;
  const nextProduct =
    currentIdx >= 0 && currentIdx < allProducts.length - 1 ? allProducts[currentIdx + 1] : null;

  const recentlyViewed = allProducts
    .filter((p) => String(p.product_id) !== String(product.product_id))
    .slice(0, 4);

  const productDescription =
    product.description ||
    `Thoughtfully crafted ${product.name} designed for everyday warmth, breathable comfort, and refined styling.`;

  const careText =
    product.care_instructions ||
    'Gentle machine wash cold with mild detergent. Do not bleach; dry in shade.';

  return (
    <div className="pdp-page">
      <div className="pdp-container">
        {/* Top Breadcrumb & Prev/Next Bar */}
        <div className="pdp-topbar">
          <div className="pdp-breadcrumb">
            <Link to="/">Home</Link>
            <span>›</span>
            <span>{product.name}</span>
          </div>

          <div className="pdp-step-arrows">
            <button
              type="button"
              className="pdp-step-btn"
              disabled={!prevProduct}
              onClick={() => prevProduct && navigate(`/products/${prevProduct.product_id}`)}
              title="Previous product"
            >
              ‹
            </button>
            <button
              type="button"
              className="pdp-step-btn"
              onClick={() => navigate('/')}
              title="All products"
            >
              ⊞
            </button>
            <button
              type="button"
              className="pdp-step-btn"
              disabled={!nextProduct}
              onClick={() => nextProduct && navigate(`/products/${nextProduct.product_id}`)}
              title="Next product"
            >
              ›
            </button>
          </div>
        </div>

        {/* 2-Column Gallery + Buy Box */}
        <div className="pdp-main-grid">
          {/* Left Gallery */}
          <div className="pdp-gallery">
            <div className="pdp-thumbs">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveThumb(idx)}
                  className={`pdp-thumb-btn ${activeThumb === idx ? 'active' : ''}`}
                >
                  <img src={imgUrl} alt={`${product.name} view ${idx + 1}`} />
                </button>
              ))}
            </div>

            <div className={`pdp-stage ${zoomed ? 'zoomed' : ''}`}>
              <img
                src={galleryImages[activeThumb] || baseImg}
                alt={product.name}
                onClick={() => setZoomed((z) => !z)}
              />
              <button
                type="button"
                className="pdp-zoom-btn"
                onClick={() => setZoomed((z) => !z)}
                title="Toggle zoom"
                aria-label="Toggle zoom"
              >
                ⤢
              </button>
            </div>
          </div>

          {/* Right Buy Box */}
          <div>
            {product.is_new_arrival && <span className="pdp-badge-new">New</span>}

            <h1 className="pdp-title">{product.name}</h1>

            <div className="pdp-sold-line">
              <span>🔥</span>
              <span>
                <strong>15</strong> sold in last 12 hours
              </span>
            </div>

            <div className="pdp-price-row">
              <span className="pdp-price">
                Rs. {sellingPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              {hasDiscount && (
                <>
                  <span className="pdp-compare-price">
                    Rs. {originalPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="pdp-discount-pill">-{discountPct}%</span>
                </>
              )}
            </div>

            <div className="pdp-viewing-line">
              <span>👁</span>
              <span>
                <strong>40</strong> people are viewing this right now
              </span>
            </div>

            {/* Color Variant Swatches */}
            {colorVariants.length > 0 && (
              <>
                <div className="pdp-variant-label">
                  Colors: <strong>{activeColor}</strong>
                </div>
                <div className="pdp-swatches">
                  {colorVariants.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`pdp-swatch-btn ${activeColor === color ? 'active' : ''}`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Ask a Question & Share */}
            <div className="pdp-helper-links">
              <button
                type="button"
                className="pdp-link-btn"
                onClick={() => alert('For custom sizing or bulk inquiries, reach us at info@bilberryfurnishing.com')}
              >
                <span>?</span>
                <span>Ask a question</span>
              </button>
              <button type="button" className="pdp-link-btn" onClick={handleShare}>
                <span>⇪</span>
                <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
              </button>
            </div>

            {/* Low Stock Alert */}
            {stockCount > 0 && (
              <div className="pdp-stock-warning">
                Hurry up! Only <strong>{stockCount} item(s)</strong> left in stock
              </div>
            )}

            {/* Quantity + Add to Cart + Wishlist/Compare Circles */}
            <div className="pdp-cart-row">
              <div className="pdp-qty-box">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                className="pdp-add-btn"
                disabled={stockCount === 0}
                onClick={() =>
                  onAddToCart && onAddToCart(buildCartPayload(), quantity, { openDrawer: true })
                }
              >
                {stockCount === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>

              <button
                type="button"
                className="pdp-icon-circle"
                onClick={() => onToggleWishlist && onToggleWishlist(product)}
                title="Save to Wishlist"
                aria-label="Save to Wishlist"
              >
                <span style={{ color: isWishlisted ? '#D9383A' : '#1A1A1A', fontSize: '16px' }}>
                  {isWishlisted ? '♥' : '♡'}
                </span>
              </button>

              <button
                type="button"
                className="pdp-icon-circle"
                onClick={handleShare}
                title="Share product"
                aria-label="Share product"
              >
                <span>⇄</span>
              </button>
            </div>

            {/* Primary Buy It Now Button */}
            {stockCount > 0 && (
              <button type="button" className="pdp-buy-now-btn" onClick={handleBuyNow}>
                Buy it now
              </button>
            )}

            {/* Availability & Vendor */}
            <div className="pdp-meta-list">
              <div className="pdp-meta-row">
                <span className="pdp-meta-label">Available:</span>
                <span>{stockCount > 0 ? 'Instock' : 'Out of Stock'}</span>
              </div>
              <div className="pdp-meta-row">
                <span className="pdp-meta-label">Vendor:</span>
                <span>{product.craft_origin || 'Bilberry home & hangers'}</span>
              </div>
              {product.material && (
                <div className="pdp-meta-row">
                  <span className="pdp-meta-label">Material:</span>
                  <span>{product.material}</span>
                </div>
              )}
            </div>

            {/* Delivery & International Shipping Cards */}
            <div className="pdp-shipping-grid">
              <div className="pdp-shipping-card">
                <div>🚚</div>
                <strong>Estimated Delivery Time: 7 working days.</strong>
                <span>May vary based on location and shipping method</span>
              </div>
              <div className="pdp-shipping-card">
                <div>✈</div>
                <strong>International shipping</strong>
                <span>
                  charges will be additional and calculated based on the destination country&apos;s
                  regulations and the parcel&apos;s weight.
                </span>
              </div>
            </div>

            {/* Guaranteed Safe Checkout Strip */}
            <div className="pdp-safe-checkout">
              <div className="pdp-safe-checkout-title">Guaranteed Safe Checkout:</div>
              <div className="pdp-payment-badges">
                <span className="pdp-pay-pill">🔒 SSL SECURE</span>
                <span className="pdp-pay-pill">UPI / CARDS</span>
                <span className="pdp-pay-pill">VISA</span>
                <span className="pdp-pay-pill">MASTERCARD</span>
                <span className="pdp-pay-pill">AMEX</span>
              </div>
            </div>

            {/* Accordions */}
            <div>
              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className="pdp-accordion-trigger"
                  onClick={() => toggleAccordion('description')}
                >
                  <span>Description</span>
                  <span>{openAccordions.description ? '−' : '+'}</span>
                </button>
                {openAccordions.description && (
                  <div className="pdp-accordion-body">{productDescription}</div>
                )}
              </div>

              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className="pdp-accordion-trigger"
                  onClick={() => toggleAccordion('shipping')}
                >
                  <span>Shipping</span>
                  <span>{openAccordions.shipping ? '−' : '+'}</span>
                </button>
                {openAccordions.shipping && (
                  <div className="pdp-accordion-body">
                    Orders dispatch within 24–48 business hours and typically arrive in 5–7 working
                    days across India.
                  </div>
                )}
              </div>

              <div className="pdp-accordion-item">
                <button
                  type="button"
                  className="pdp-accordion-trigger"
                  onClick={() => toggleAccordion('returns')}
                >
                  <span>Return Policies</span>
                  <span>{openAccordions.returns ? '−' : '+'}</span>
                </button>
                {openAccordions.returns && (
                  <div className="pdp-accordion-body">
                    Easy replacement support is available if an item arrives damaged or with a
                    manufacturing defect. Please record an unboxing video upon delivery.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Product Editorial Section */}
      <article className="pdp-editorial-section">
        <h2>About the Product</h2>
        <p>{productDescription}</p>
        {product.material && (
          <p>
            <strong>Material &amp; Weave:</strong> {product.material}
          </p>
        )}

        {colorVariants.length > 0 && (
          <>
            <h2>Available Colour Combinations</h2>
            <ul>
              {colorVariants.map((c, idx) => (
                <li key={`${c}-${idx}`}>{c}</li>
              ))}
            </ul>
          </>
        )}

        {highlightsList.length > 0 && (
          <>
            <h2>Product Highlights</h2>
            <ul>
              {highlightsList.map((item, idx) => (
                <li key={`${item}-${idx}`}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {whatsIncludedList.length > 0 && (
          <>
            <h2>What&apos;s Included?</h2>
            <ul>
              {whatsIncludedList.map((item, idx) => (
                <li key={`${item}-${idx}`}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {perfectForList.length > 0 && (
          <>
            <h2>Perfect For</h2>
            <ul>
              {perfectForList.map((item, idx) => (
                <li key={`${item}-${idx}`}>{item}</li>
              ))}
            </ul>
          </>
        )}

        <h2>Why Shop at Bilberry Home &amp; Hangers?</h2>
        <ul>
          <li>Thoughtfully curated home &amp; bedding essentials at fair prices</li>
          <li>Reliable nationwide shipping and attentive customer support</li>
          <li>
            <strong>Care Instructions:</strong> {careText}
          </li>
        </ul>
      </article>

      {/* Sand Band 1: 3-Column Guarantee Strip */}
      <div className="pdp-sand-band">
        <div className="pdp-sand-3col">
          <div>
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>📦</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Free Shipping</div>
            <div style={{ fontSize: '12px', color: '#4A4744' }}>
              Enjoy free shipping and transparent delivery timelines across orders.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>✓</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
              Quality &amp; Replacement
            </div>
            <div style={{ fontSize: '12px', color: '#4A4744' }}>
              Easy assistance on damaged or defective items upon delivery.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '22px', marginBottom: '6px' }}>💬</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Support Online</div>
            <div style={{ fontSize: '12px', color: '#4A4744' }}>
              We support customers 24/7—reach out anytime for assistance.
            </div>
          </div>
        </div>
      </div>

      {/* Recently Viewed Grid */}
      {recentlyViewed.length > 0 && (
        <section className="pdp-recently-viewed">
          <h2 style={{ fontSize: '28px', fontWeight: 700, margin: '0 0 6px' }}>Recently Viewed</h2>
          <p style={{ fontSize: '13px', color: '#6E6A65', margin: 0 }}>
            Explore your recently viewed items, blending quality and style for a refined living experience.
          </p>

          <div className="pdp-rv-grid">
            {recentlyViewed.map((item) => {
              const itemWish = wishlist.some((w) => w.product_id === item.product_id);
              return (
                <div
                  key={item.product_id}
                  onClick={() => navigate(`/products/${item.product_id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    style={{
                      position: 'relative',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      aspectRatio: '1 / 1.05',
                      backgroundColor: '#F6F1EB',
                      marginBottom: '12px'
                    }}
                  >
                    <img
                      src={item.image_url || baseImg}
                      alt={item.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWishlist && onToggleWishlist(item);
                      }}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: 'none',
                        background: '#FFFFFF',
                        cursor: 'pointer'
                      }}
                    >
                      <span style={{ color: itemWish ? '#D9383A' : '#1A1A1A' }}>
                        {itemWish ? '♥' : '♡'}
                      </span>
                    </button>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>{item.name}</div>
                  <div style={{ fontSize: '13px', fontWeight: 600 }}>
                    Rs. {Number(item.base_price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Sand Band 2: 4-Column Values Strip */}
      <div className="pdp-sand-band">
        <div className="pdp-sand-4col">
          <div>
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>🏅</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Amazing Product</div>
            <div style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.6 }}>
              We use thoughtful materials and craft to give each product the attention it deserves.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>₹</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Economic pricing</div>
            <div style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.6 }}>
              Quality comes with a price—and with us, it&apos;s crafted to stay accessible.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>🌿</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Sustainability</div>
            <div style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.6 }}>
              Committed to responsible sourcing and durable home textiles.
            </div>
          </div>
          <div>
            <div style={{ fontSize: '20px', marginBottom: '6px' }}>💬</div>
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>Empowerment</div>
            <div style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.6 }}>
              Supporting skilled artisans and workshop teams with care.
            </div>
          </div>
        </div>
      </div>

      {/* Shop From Reels */}
      <section className="pdp-reels-section">
        <h2 style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>Shop From Reels</h2>
        <div className="pdp-reels-grid">
          {REEL_ITEMS.map((reel) => (
            <div key={reel.id} className="pdp-reel-card" onClick={() => navigate('/')}>
              <img src={reel.image} alt={reel.title} />
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.9)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px'
                }}
              >
                ▶
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Happy Faces Strip */}
      <section className="pdp-faces-section">
        <h2 style={{ fontSize: '28px', fontWeight: 700, margin: 0 }}>
          Happy Faces at Bilberry Furnishing!
        </h2>
        <div className="pdp-faces-grid">
          {HAPPY_FACES.map((photo, i) => (
            <div key={i} className="pdp-face-card">
              <img src={photo} alt={`Happy customer ${i + 1}`} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}