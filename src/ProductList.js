import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_BASE_URL, resolveImageUrl, FALLBACK_PRODUCT_IMAGE } from './App';
import ProductCard from './components/ProductCard';

const BEDSHEET_SUBCATS = [
  {
    label: 'Summer Bedsheets',
    query: 'Summer Bedsheets',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=700&q=80'
  },
  {
    label: 'Winter Bedsheets',
    query: 'Winter Bedsheets',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=700&q=80'
  },
  {
    label: 'Kids Bedsheets',
    query: 'Kids Bedsheets',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=700&q=80'
  },
  {
    label: 'Traditional Bedsheets',
    query: 'Traditional Bedsheets',
    image: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=700&q=80'
  }
];

const BATH_SUBCATS = [
  {
    label: 'Bath Robes',
    query: 'Bath Robes',
    image: 'https://images.unsplash.com/photo-1583845112203-29329902332e?auto=format&fit=crop&w=700&q=80'
  },
  {
    label: 'Turby Towels',
    query: 'Turby Towels',
    image: 'https://images.unsplash.com/photo-1616627561950-9f746e330187?auto=format&fit=crop&w=700&q=80'
  },
  {
    label: 'Towels',
    query: 'Towels',
    image: 'https://images.unsplash.com/photo-1600369672770-985fd30004eb?auto=format&fit=crop&w=700&q=80'
  }
];

const COLLECTION_CARDS = [
  {
    title: 'Bedsheet',
    subtitle: 'Handcrafted Prints',
    category: 'Bedsheets',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=700&q=80'
  },
  {
    title: 'Soyabean Comforter',
    subtitle: 'Comforter',
    category: 'AC Comforters',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=700&q=80'
  },
  {
    title: 'Blanket',
    subtitle: 'Plush Warmth',
    category: 'Blankets',
    image: 'https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?auto=format&fit=crop&w=700&q=80'
  },
  {
    title: 'Elegant Chair Covers',
    subtitle: 'Chair Covers',
    category: 'Chair Covers',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=700&q=80'
  }
];

const VIDEO_REELS = [
  {
    id: 1,
    title: 'Pastel Floral Bedsheet Drape',
    poster: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80',
    category: 'Bedsheets'
  },
  {
    id: 2,
    title: 'Organic Soyabean AC Comforter',
    poster: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=600&q=80',
    category: 'AC Comforters'
  },
  {
    id: 3,
    title: 'Embroidered Cushion & Quilt Set',
    poster: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=600&q=80',
    category: 'Bedsheets'
  },
  {
    id: 4,
    title: 'Velvet Winter Bedding Collection',
    poster: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80',
    category: 'Blankets'
  },
  {
    id: 5,
    title: 'Luxury Cotton Bath Robe & Towels',
    poster: 'https://images.unsplash.com/photo-1583845112203-29329902332e?auto=format&fit=crop&w=600&q=80',
    category: 'Bathroom Accessories'
  }
];

const TESTIMONIALS = [
  {
    id: 1,
    author: 'Manisha Sharma',
    review:
      'Absolutely love this product! It gives the perfect warmth without feeling too hot. The sizing is spot on, and I’m really happy with my purchase. Thank you!',
    productTitle: 'Tuckin Embroidered Comforter',
    price: 'Rs. 3,650.00',
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2,
    author: 'Tanisha Dutta',
    review:
      'A perfect product, it keeps you very warm without over heating. True to size. I couldn’t be happier with the purchase... Thank you!',
    productTitle: 'Vensora Winter Bedsheet',
    price: 'Rs. 2,650.00',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80'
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

const handleImgFallback = (e) => {
  if (e.currentTarget.src !== FALLBACK_PRODUCT_IMAGE) {
    e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
  }
};

export default function ProductList({
  onAddToCart,
  wishlist = [],
  onToggleWishlist,
  searchQuery = ''
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const params = new URLSearchParams(location.search);
  const activeCategory = params.get('category') || '';
  const activeSubCategory = params.get('sub') || '';
  const urlSearch = params.get('search') || searchQuery;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE_URL}/api/products`);
        const list = Array.isArray(res.data) ? res.data : res.data.products || [];
        setProducts(
          list.map((p) => ({
            ...p,
            image_url: resolveImageUrl(p.image_url)
          }))
        );
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const isWishlisted = (id) => wishlist.some((item) => item.product_id === id);

  const isFiltered = Boolean(activeCategory || activeSubCategory || urlSearch);
  const filteredProducts = products.filter((p) => {
    const matchesCat = activeCategory
      ? (p.category || '').toLowerCase() === activeCategory.toLowerCase()
      : true;
    const matchesSub = activeSubCategory
      ? (p.sub_category || '').toLowerCase() === activeSubCategory.toLowerCase()
      : true;
    const matchesSearch = urlSearch
      ? (p.name || '').toLowerCase().includes(urlSearch.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(urlSearch.toLowerCase())
      : true;
    return matchesCat && matchesSub && matchesSearch;
  });

  const newArrivals = (
    products.filter((p) => p.is_new_arrival !== false).length > 0
      ? products.filter((p) => p.is_new_arrival !== false)
      : products
  ).slice(0, 4);

  const acComforters = (
    products.filter((p) => (p.category || '').toLowerCase() === 'ac comforters').length > 0
      ? products.filter((p) => (p.category || '').toLowerCase() === 'ac comforters')
      : products
  ).slice(0, 4);

  const sectionTitleStyle = {
    fontSize: 'clamp(1.6rem, 2.6vw, 2.15rem)',
    fontWeight: 700,
    color: '#1A1A1A',
    textAlign: 'center',
    margin: '0 0 36px 0',
    letterSpacing: '-0.3px'
  };

  const pillButtonStyle = {
    display: 'inline-block',
    padding: '12px 34px',
    backgroundColor: '#1A1A1A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '999px',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '32px'
  };

  if (isFiltered) {
    return (
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '48px 32px 80px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '36px',
            paddingBottom: '20px',
            borderBottom: '1px solid #EAE4DC'
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: '#6E6A65', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
              Curated Collection
            </span>
            <h2 style={{ fontSize: '28px', fontWeight: 700, margin: '6px 0 0 0' }}>
              {urlSearch
                ? `Search results for "${urlSearch}"`
                : activeSubCategory || activeCategory}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('/')}
            style={{
              padding: '10px 24px',
              backgroundColor: 'transparent',
              border: '1px solid #1A1A1A',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            ← Back to Full Storefront
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', padding: '48px 0', color: '#6E6A65' }}>Loading collection...</p>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 20px', backgroundColor: '#F6F1EB', borderRadius: '16px' }}>
            <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>No pieces matched this selection yet.</h3>
            <p style={{ color: '#6E6A65', fontSize: '14px', marginBottom: '24px' }}>
              Explore our full studio catalog or browse another category.
            </p>
            <button type="button" onClick={() => navigate('/')} style={pillButtonStyle}>
              View All Products
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '28px'
            }}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.product_id}
                product={product}
                isWishlisted={isWishlisted(product.product_id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div>
      {/* 1. NEW ARRIVALS */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '64px 32px 48px', textAlign: 'center' }}>
        <h2 style={sectionTitleStyle}>New Arrivals</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '26px'
          }}
        >
          {newArrivals.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              isWishlisted={isWishlisted(product.product_id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('/?category=Bedsheets')}
          style={pillButtonStyle}
        >
          View All
        </button>
      </section>

      {/* 2. BEDSHEETS SUB-CATEGORY PILL CARDS */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '48px 32px', textAlign: 'center' }}>
        <h2 style={sectionTitleStyle}>Bedsheets</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '24px'
          }}
        >
          {BEDSHEET_SUBCATS.map((item) => (
            <div
              key={item.label}
              onClick={() => navigate(`/?sub=${encodeURIComponent(item.query)}`)}
              style={{
                position: 'relative',
                aspectRatio: '1 / 1',
                borderRadius: '18px',
                overflow: 'hidden',
                cursor: 'pointer',
                backgroundColor: '#F3EFEA'
              }}
            >
              <img
                src={item.image}
                alt={item.label}
                onError={handleImgFallback}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s ease' }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '18px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1A1A',
                  padding: '10px 24px',
                  borderRadius: '999px',
                  fontSize: '13px',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.08)'
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => navigate('/?category=Bedsheets')}
          style={pillButtonStyle}
        >
          View All
        </button>
      </section>

      {/* 3. AC COMFORTERS ROW */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '48px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px', marginBottom: '32px' }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 2.6vw, 2.15rem)', fontWeight: 700, margin: 0 }}>
            AC Comforters
          </h2>
          <button
            type="button"
            onClick={() => navigate('/?category=AC%20Comforters')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              color: '#1A1A1A',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            View All
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '26px'
          }}
        >
          {acComforters.map((product) => (
            <ProductCard
              key={product.product_id}
              product={product}
              isWishlisted={isWishlisted(product.product_id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* 4. BATHROOM ACCESSORIES */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '48px 32px 72px', textAlign: 'center' }}>
        <h2 style={sectionTitleStyle}>Bathroom Accessories</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 340px))',
            justifyContent: 'center',
            gap: '24px'
          }}
        >
          {BATH_SUBCATS.map((item) => (
            <div
              key={item.label}
              onClick={() => navigate(`/?sub=${encodeURIComponent(item.query)}`)}
              style={{
                position: 'relative',
                aspectRatio: '1 / 1',
                borderRadius: '18px',
                overflow: 'hidden',
                cursor: 'pointer',
                backgroundColor: '#F3EFEA'
              }}
            >
              <img
                src={item.image}
                alt={item.label}
                onError={handleImgFallback}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  bottom: '18px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: '#FFFFFF',
                  color: '#1A1A1A',
                  padding: '10px 26px',
                  borderRadius: '999px',
                  fontSize: '13px',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.08)'
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. SAND COLLECTION LIST */}
      <section style={{ backgroundColor: '#DFD2C3', padding: '72px 32px' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          <h2 style={sectionTitleStyle}>Collection list</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '24px'
            }}
          >
            {COLLECTION_CARDS.map((col) => (
              <div
                key={col.title}
                onClick={() => navigate(`/?category=${encodeURIComponent(col.category)}`)}
                style={{
                  position: 'relative',
                  aspectRatio: '3 / 4.2',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  backgroundColor: '#CFC1B0'
                }}
              >
                <img
                  src={col.image}
                  alt={col.title}
                  onError={handleImgFallback}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.68) 100%)'
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    bottom: '24px',
                    left: '20px',
                    right: '20px',
                    textAlign: 'center',
                    color: '#FFFFFF'
                  }}
                >
                  <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.15 }}>{col.title}</div>
                  <div style={{ fontSize: '13px', opacity: 0.85, marginTop: '6px' }}>{col.subtitle}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. DARK PROMO BANNER ("ONE-TIME ONLY") */}
      <section
        style={{
          position: 'relative',
          height: '440px',
          backgroundColor: '#24201E',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <img
          src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1800&q=80"
          alt="Luxury You Can Feel"
          onError={handleImgFallback}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.55
          }}
        />
        <div
          style={{
            position: 'relative',
            maxWidth: '1320px',
            width: '100%',
            margin: '0 auto',
            padding: '0 48px',
            color: '#FFFFFF'
          }}
        >
          <div style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '10px' }}>
            LUXURY YOU CAN FEEL
          </div>
          <h2 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)', fontWeight: 800, margin: '0 0 12px 0' }}>
            One-Time Only
          </h2>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.88)', marginBottom: '26px' }}>
            Explore our considered collection for the new season.
          </p>
          <button
            type="button"
            onClick={() => navigate('/?category=AC%20Comforters')}
            style={{
              padding: '13px 34px',
              backgroundColor: '#1A1A1A',
              color: '#FFFFFF',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '999px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Shop Now
          </button>
        </div>
      </section>

      {/* 7. SHOP FROM THE VIDEO */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '72px 32px', textAlign: 'center' }}>
        <h2 style={{ ...sectionTitleStyle, marginBottom: '10px' }}>Shop From The Video</h2>
        <p style={{ fontSize: '13px', color: '#6E6A65', margin: '0 0 36px 0' }}>
          Watch The Videos Or Visit Our Instagram Page For In-Detail Demonstration Of Every Product Available In Our Store.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '18px'
          }}
        >
          {VIDEO_REELS.map((reel) => (
            <div
              key={reel.id}
              onClick={() => navigate(`/?category=${encodeURIComponent(reel.category)}`)}
              style={{
                position: 'relative',
                aspectRatio: '9 / 15',
                borderRadius: '16px',
                overflow: 'hidden',
                cursor: 'pointer',
                backgroundColor: '#1A1A1A'
              }}
            >
              <img
                src={reel.poster}
                alt={reel.title}
                onError={handleImgFallback}
                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.2)'
                }}
              >
                <span style={{ color: '#1A1A1A', fontSize: '15px', marginLeft: '2px' }}>▶</span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '16px 14px',
                  background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.75))',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontWeight: 600,
                  textAlign: 'left'
                }}
              >
                {reel.title}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. CUSTOMER SAY! (TESTIMONIALS) */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '32px 32px 72px', textAlign: 'center' }}>
        <h2 style={{ ...sectionTitleStyle, marginBottom: '8px' }}>Customer Say!</h2>
        <p style={{ fontSize: '13px', color: '#6E6A65', margin: '0 0 36px 0' }}>
          Customers love our products and we always strive to please them all.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
            gap: '28px',
            textAlign: 'left'
          }}
        >
          {TESTIMONIALS.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '1.2fr 1fr',
                backgroundColor: '#FFFFFF',
                border: '1px solid #EAE4DC',
                borderRadius: '18px',
                overflow: 'hidden'
              }}
            >
              <div style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ color: '#F5A623', fontSize: '14px', marginBottom: '8px' }}>★★★★★</div>
                  <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '12px' }}>
                    {item.author}{' '}
                    <span style={{ fontSize: '11px', fontWeight: 500, color: '#6E6A65', marginLeft: '6px' }}>
                      ✓ Verified Buyer
                    </span>
                  </div>
                  <p style={{ fontSize: '13px', color: '#4A4744', lineHeight: 1.65, margin: 0 }}>{item.review}</p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px solid #F0ECE6'
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.productTitle}
                    onError={handleImgFallback}
                    style={{ width: '44px', height: '44px', borderRadius: '8px', objectFit: 'cover' }}
                  />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 600 }}>{item.productTitle}</div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#1A1A1A' }}>{item.price}</div>
                  </div>
                </div>
              </div>

              <img
                src={item.image}
                alt={item.productTitle}
                onError={handleImgFallback}
                style={{ width: '100%', height: '100%', minHeight: '260px', objectFit: 'cover' }}
              />
            </div>
          ))}
        </div>
      </section>

      {/* 9. NEWSLETTER STRIP ("LET'S STAY IN TOUCH") */}
      <section style={{ backgroundColor: '#DFD2C3', padding: '56px 24px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '26px', fontWeight: 700, margin: '0 0 8px 0' }}>Let's stay in touch</h2>
        <p style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 24px 0', color: '#2C2A29' }}>
          Can't wait to connect!
        </p>

        {newsletterSubscribed ? (
          <div style={{ fontSize: '14px', fontWeight: 600, color: '#1A1A1A' }}>
            Thank you for subscribing to Bilberry updates!
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newsletterEmail) setNewsletterSubscribed(true);
            }}
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px',
              maxWidth: '480px',
              margin: '0 auto',
              flexWrap: 'wrap'
            }}
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter Your email address..."
              style={{
                flex: 1,
                minWidth: '240px',
                padding: '13px 20px',
                borderRadius: '999px',
                border: '1px solid #C8B9A6',
                backgroundColor: 'rgba(255,255,255,0.45)',
                fontSize: '13px',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              style={{
                padding: '13px 28px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#FFFFFF',
                color: '#1A1A1A',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              🔔 Subscribe
            </button>
          </form>
        )}
      </section>

      {/* 10. BRAND STORY & HAPPY FACES GALLERY */}
      <section style={{ maxWidth: '1240px', margin: '0 auto', padding: '76px 32px 48px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '48px',
            alignItems: 'center'
          }}
        >
          <div style={{ fontSize: '14px', lineHeight: 1.85, color: '#4A4744' }}>
            <p style={{ marginTop: 0 }}>
              Bilberry is a proudly homegrown brand rooted in craftsmanship and timeless home comfort. What started as a humble dream has transformed into a thriving studio—with dedicated fabric ateliers, production units, and a strong presence across homes nationwide.
            </p>
            <p>
              Our collections are more than just decor. From vintage floral print bedsheets, complete bedding sets, and dining accessories to handcrafted cushions—every product tells a story of thoughtful craftsmanship.
            </p>
            <p style={{ marginBottom: '24px' }}>
              We believe in creating beauty that travels—from cozy, love-filled homes to grand residences—while remaining affordable and accessible.
            </p>
            <div style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '24px', color: '#1A1A1A' }}>
              Bilberry Studio
            </div>
          </div>

          <div style={{ borderRadius: '18px', overflow: 'hidden', boxShadow: '0 12px 32px rgba(0,0,0,0.08)' }}>
            <img
              src="https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=900&q=85"
              alt="Bilberry Craftsmanship"
              onError={handleImgFallback}
              style={{ width: '100%', height: '420px', objectFit: 'cover', display: 'block' }}
            />
          </div>
        </div>
      </section>

      {/* Happy Faces Gallery Strip */}
      <section style={{ maxWidth: '1320px', margin: '0 auto', padding: '32px 32px 80px', textAlign: 'center' }}>
        <h2 style={sectionTitleStyle}>Happy Faces at Bilberry Furnishing!</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px'
          }}
        >
          {HAPPY_FACES.map((photo, idx) => (
            <div
              key={idx}
              style={{
                aspectRatio: '1 / 1.15',
                borderRadius: '14px',
                overflow: 'hidden',
                backgroundColor: '#F3EFEA'
              }}
            >
              <img
                src={photo}
                alt={`Happy customer ${idx + 1}`}
                onError={handleImgFallback}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}