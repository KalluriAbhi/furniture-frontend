import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SLIDES = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1800&q=85',
    topLine: 'DRAPE YOURSELF IN',
    highlightLine: 'RICHNESS.',
    highlightColor: '#BEE3EB',
    ctaLink: '/?category=Bedsheets'
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1800&q=85',
    topLine: 'CRAFTED FOR PURE',
    highlightLine: 'COMFORT.',
    highlightColor: '#F5E6D3',
    ctaLink: '/?category=AC%20Comforters'
  }
];

export default function HeroBanner() {
  const [activeSlide, setActiveSlide] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const current = SLIDES[activeSlide];

  return (
    <section
      onClick={() => navigate(current.ctaLink)}
      style={{
        position: 'relative',
        width: '100%',
        height: '82vh',
        minHeight: '540px',
        maxHeight: '780px',
        overflow: 'hidden',
        cursor: 'pointer',
        backgroundColor: '#D8C7B6'
      }}
    >
      {/* Background Lifestyle Image */}
      <img
        src={current.image}
        alt={current.highlightLine}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transition: 'transform 0.8s ease'
        }}
      />

      {/* Subtle Bottom-Left Gradient for Text Readability */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.04) 40%, rgba(0,0,0,0.42) 100%)'
        }}
      />

      {/* Stacked Bold Display Typography */}
      <div
        style={{
          position: 'absolute',
          bottom: '56px',
          left: '48px',
          right: '48px',
          maxWidth: '1320px',
          margin: '0 auto',
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            fontSize: 'clamp(1.75rem, 3.8vw, 3.2rem)',
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '1px',
            lineHeight: 1.05,
            textTransform: 'uppercase'
          }}
        >
          {current.topLine}
        </div>
        <div
          style={{
            fontSize: 'clamp(3.2rem, 8.5vw, 7.2rem)',
            fontWeight: 800,
            color: current.highlightColor,
            letterSpacing: '-1.5px',
            lineHeight: 0.95,
            textTransform: 'uppercase',
            marginTop: '4px'
          }}
        >
          {current.highlightLine}
        </div>
      </div>

      {/* Bottom Pagination Dots */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'absolute',
          bottom: '22px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: '10px'
        }}
      >
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            onClick={() => setActiveSlide(idx)}
            aria-label={`Slide ${idx + 1}`}
            style={{
              width: activeSlide === idx ? '10px' : '7px',
              height: activeSlide === idx ? '10px' : '7px',
              borderRadius: '50%',
              border: '1px solid #FFFFFF',
              backgroundColor: activeSlide === idx ? '#FFFFFF' : 'transparent',
              padding: 0,
              cursor: 'pointer',
              transition: 'all 0.25s ease'
            }}
          />
        ))}
      </div>
    </section>
  );
}