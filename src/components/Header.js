import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ANNOUNCEMENTS = [
  'Free Shipping on All Prepaid Orders',
  'Handcrafted Luxury Bedding & Home Furnishings',
  'COD Available Across Major Metro Cities'
];

export default function Header({
  cartCount = 0,
  wishlistCount = 0,
  currentUser,
  handleLogout,
  setIsAuthOpen,
  onSearch
}) {
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(searchQuery);
    navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const displayName =
    currentUser?.name ||
    currentUser?.full_name ||
    (currentUser?.email ? currentUser.email.split('@')[0] : 'Account');

  const userInitial = (displayName.charAt(0) || 'U').toUpperCase();

  const menuItemStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '13px',
    color: '#1A1A1A',
    textDecoration: 'none',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    boxSizing: 'border-box'
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: '#FFFFFF',
        borderBottom: '1px solid #EAE4DC'
      }}
    >
      {/* Top Sand Announcement Bar */}
      <div
        style={{
          backgroundColor: '#E6D8C7',
          color: '#1A1A1A',
          fontSize: '12px',
          padding: '8px 40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={() =>
              setAnnouncementIdx((prev) => (prev === 0 ? ANNOUNCEMENTS.length - 1 : prev - 1))
            }
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#1A1A1A',
              padding: 0
            }}
            aria-label="Previous announcement"
          >
            ‹
          </button>
          <span style={{ fontWeight: 500 }}>{ANNOUNCEMENTS[announcementIdx]}</span>
          <button
            type="button"
            onClick={() => setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#1A1A1A',
              padding: 0
            }}
            aria-label="Next announcement"
          >
            ›
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', fontSize: '12px' }}>
          <Link to="/help" style={{ color: '#1A1A1A', textDecoration: 'none' }}>
            Help Center
          </Link>
          <Link to="/about" style={{ color: '#1A1A1A', textDecoration: 'none' }}>
            About Us
          </Link>
          <Link to="/stores" style={{ color: '#1A1A1A', textDecoration: 'none' }}>
            Our Store
          </Link>
        </div>
      </div>

      {/* Main 3-Column Navigation Bar */}
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          padding: '16px 40px',
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: '20px'
        }}
      >
        {/* Left Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
          <Link
            to="/?category=AC%20Comforters"
            style={{ color: '#1A1A1A', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}
          >
            Bedding Set
          </Link>
          <Link
            to="/?category=Bedsheets"
            style={{ color: '#1A1A1A', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}
          >
            Bedsheet
          </Link>
          <Link
            to="/?category=Bathroom%20Accessories"
            style={{ color: '#1A1A1A', textDecoration: 'none', fontSize: '14px', fontWeight: 500 }}
          >
            Bath &amp; Decor
          </Link>
        </nav>

        {/* Center Brand Logo */}
        <Link to="/" style={{ textDecoration: 'none', textAlign: 'center', color: '#1A1A1A' }}>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '26px',
              fontWeight: 700,
              letterSpacing: '-0.5px',
              lineHeight: 1
            }}
          >
            Handi Craft
          </div>
          <div
            style={{
              fontSize: '8px',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              color: '#6E6A65',
              marginTop: '3px'
            }}
          >
            HOME &amp; HANGER
          </div>
        </Link>

        {/* Right Search Pill + User Dropdown + Action Icons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '14px' }}>
          <form
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#F7F5F2',
              border: '1px solid #E5DFD7',
              borderRadius: '999px',
              padding: '8px 16px',
              width: '210px'
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#6E6A65"
              strokeWidth="2"
              style={{ marginRight: '8px', flexShrink: 0 }}
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (onSearch) onSearch(e.target.value);
              }}
              placeholder="I'm looking for..."
              style={{
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: '13px',
                color: '#1A1A1A',
                width: '100%'
              }}
            />
          </form>
 

          {/* User Icon + Dropdown Menu */}
          {currentUser ? (
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                title={currentUser.email || displayName}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                  backgroundColor: userMenuOpen ? '#F2EDE4' : '#F7F5F2',
                  border: '1px solid #E5DFD7',
                  borderRadius: '999px',
                  padding: '4px 10px 4px 5px',
                  cursor: 'pointer',
                  color: '#1A1A1A'
                }}
              >
                <span
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    backgroundColor: '#1A1A1A',
                    color: '#FAF8F5',
                    fontSize: '11px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {userInitial}
                </span>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    maxWidth: '96px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {displayName}
                </span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#6E6A65"
                  strokeWidth="2"
                  style={{
                    transform: userMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.15s ease'
                  }}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 10px)',
                    width: '240px',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #DFD8CC',
                    borderRadius: '14px',
                    boxShadow: '0 12px 32px rgba(26, 26, 26, 0.12)',
                    padding: '8px',
                    zIndex: 1200
                  }}
                >
                  {/* User Identity Header */}
                  <div
                    style={{
                      padding: '10px 12px 12px',
                      borderBottom: '1px solid #EFEAE2',
                      marginBottom: '6px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: '#1A1A1A',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {displayName}
                      </div>
                      {currentUser.role === 'admin' && (
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            backgroundColor: '#F2EDE4',
                            color: '#1A1A1A',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}
                        >
                          Admin
                        </span>
                      )}
                    </div>
                    {currentUser.email && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: '#6E6A65',
                          marginTop: '3px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {currentUser.email}
                      </div>
                    )}
                  </div>

                  {/* Account & Store Links */}
                  {currentUser.role === 'admin' && (
                    <Link
                      to="/admin"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      style={menuItemStyle}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F7F5F2')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <span>Admin Dashboard</span>
                      <span style={{ fontSize: '12px', color: '#6E6A65' }}>↗</span>
                    </Link>
                  )}

                  <Link
                    to="/orders"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    style={menuItemStyle}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F7F5F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>My Orders</span>
                  </Link>

                  <Link
                    to="/wishlist"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    style={menuItemStyle}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F7F5F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>Saved Wishlist</span>
                    {wishlistCount > 0 && (
                      <span
                        style={{
                          fontSize: '11px',
                          backgroundColor: '#F2EDE4',
                          padding: '1px 7px',
                          borderRadius: '999px'
                        }}
                      >
                        {wishlistCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    to="/cart"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    style={menuItemStyle}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F7F5F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>Shopping Bag</span>
                    {cartCount > 0 && (
                      <span
                        style={{
                          fontSize: '11px',
                          backgroundColor: '#F2EDE4',
                          padding: '1px 7px',
                          borderRadius: '999px'
                        }}
                      >
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  <Link
                    to="/help"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    style={menuItemStyle}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F7F5F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>Help &amp; Support</span>
                  </Link>

                  <div style={{ borderTop: '1px solid #EFEAE2', margin: '6px 0' }} />

                  {/* Sign Out Action */}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserMenuOpen(false);
                      if (handleLogout) handleLogout();
                    }}
                    style={{
                      ...menuItemStyle,
                      color: '#B91C1C',
                      fontWeight: 500
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <span>Sign Out</span>
                    <span>→</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              title="Sign In"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          )}

          <Link
            to="/wishlist"
            style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '4px', color: '#1A1A1A' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-4px',
                backgroundColor: '#D9383A',
                color: '#FFF',
                fontSize: '10px',
                fontWeight: 700,
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {wishlistCount}
            </span>
          </Link>

          <Link
            to="/cart"
            style={{ position: 'relative', display: 'flex', alignItems: 'center', padding: '4px', color: '#1A1A1A' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span
              style={{
                position: 'absolute',
                top: '-2px',
                right: '-4px',
                backgroundColor: '#D9383A',
                color: '#FFF',
                fontSize: '10px',
                fontWeight: 700,
                width: '16px',
                height: '16px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {cartCount}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}