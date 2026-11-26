import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const [footerEmail, setFooterEmail] = useState('');
  const [signedUp, setSignedUp] = useState(false);

  return (
    <footer>
      {/* Top Dark Trust Strip */}
      <div style={{ backgroundColor: '#111111', color: '#FFFFFF', padding: '36px 32px' }}>
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '28px',
            textAlign: 'center'
          }}
        >
          <div>
            <div style={{ fontSize: '22px', marginBottom: '8px' }}>📦</div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>Free Shipping</div>
            <div style={{ fontSize: '12px', color: '#B5B2AE' }}>Delivery within 5-7 working days</div>
          </div>
          <div>
            <div style={{ fontSize: '22px', marginBottom: '8px' }}>↺</div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>Returns</div>
            <div style={{ fontSize: '12px', color: '#B5B2AE' }}>Easy exchange on damaged items</div>
          </div>
          <div>
            <div style={{ fontSize: '22px', marginBottom: '8px' }}>🎧</div>
            <div style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>Support Online</div>
            <div style={{ fontSize: '12px', color: '#B5B2AE' }}>We support customers 24/7</div>
          </div>
        </div>
      </div>

      {/* Main Sand Footer */}
      <div style={{ backgroundColor: '#DFD2C3', color: '#1A1A1A', padding: '56px 40px 44px' }}>
        <div
          style={{
            maxWidth: '1320px',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '40px'
          }}
        >
          {/* Column 1: Help Customers */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 16px 0' }}>Help Customers</h4>
            <p style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.7, margin: '0 0 14px 0' }}>
              Find a location nearest you to reduce shipping costs and make shopping easier:{' '}
              <span style={{ fontWeight: 700, color: '#1A1A1A', textDecoration: 'underline', cursor: 'pointer' }}>
                Show on google maps.
              </span>
            </p>
            <div style={{ fontSize: '12px', color: '#4A4744', lineHeight: 1.8 }}>
              <div>+91 92891 90767</div>
              <div>info@bilberryfurnishing.com</div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              {['f', 'ig', 'yt'].map((icon) => (
                <span
                  key={icon}
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    border: '1px solid #9E9182',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {icon}
                </span>
              ))}
            </div>
          </div>

          {/* Column 2: Shop Categories */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 16px 0' }}>Shop Categories</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '12px', lineHeight: 2.2 }}>
              <li>
                <Link to="/?category=AC%20Comforters" style={{ color: '#4A4744', textDecoration: 'none' }}>
                  Bedding Set
                </Link>
              </li>
              <li>
                <Link to="/?category=Bedsheets" style={{ color: '#4A4744', textDecoration: 'none' }}>
                  Bedsheet
                </Link>
              </li>
              <li>
                <Link to="/?category=Bathroom%20Accessories" style={{ color: '#4A4744', textDecoration: 'none' }}>
                  Bathroom Accessories
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Policy */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 16px 0' }}>Policy</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '12px', color: '#4A4744', lineHeight: 2.2 }}>
              <li>Terms of service</li>
              <li>Privacy Policy</li>
              <li>Refund Policy</li>
              <li>Shipping & Returns</li>
            </ul>
          </div>

          {/* Column 4: Sign Up to New Deals */}
          <div>
            <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 16px 0' }}>Sign Up to New Deals</h4>
            <p style={{ fontSize: '12px', color: '#4A4744', margin: '0 0 16px 0' }}>
              Sign up for Updates on Sales and Offers.
            </p>
            {signedUp ? (
              <div style={{ fontSize: '12px', fontWeight: 600 }}>Subscribed! Check your inbox for deals.</div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (footerEmail) setSignedUp(true);
                }}
                style={{ display: 'flex', gap: '8px' }}
              >
                <input
                  type="email"
                  required
                  value={footerEmail}
                  onChange={(e) => setFooterEmail(e.target.value)}
                  placeholder="Enter your email..."
                  style={{
                    flex: 1,
                    padding: '10px 16px',
                    borderRadius: '999px',
                    border: '1px solid #C8B9A6',
                    backgroundColor: 'rgba(255,255,255,0.45)',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    padding: '10px 20px',
                    borderRadius: '999px',
                    border: 'none',
                    backgroundColor: '#FFFFFF',
                    color: '#1A1A1A',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Sign Up
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div
        style={{
          backgroundColor: '#D6C7B6',
          padding: '16px 40px',
          fontSize: '11px',
          color: '#4A4744',
          borderTop: '1px solid #C8B8A6'
        }}
      >
        <div style={{ maxWidth: '1320px', margin: '0 auto' }}>
          © {new Date().getFullYear()} Bilberry home & hangers | All rights reserved.
        </div>
      </div>
    </footer>
  );
}