import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3000) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        removeToast(id);
      }, duration);
    },
    [removeToast]
  );

  const badgeColors = {
    success: '#2E7D32',
    error: '#D9383A',
    info: '#1059D2'
  };

  const badgeIcons = {
    success: '✓',
    error: '!',
    info: 'i'
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Global Site-Wide Toast Container (Bottom-Left so it never overlaps CartDrawer) */}
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '24px',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          pointerEvents: 'none',
          maxWidth: '90vw'
        }}
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            style={{
              pointerEvents: 'auto',
              backgroundColor: '#1A1A1A',
              color: '#FFFFFF',
              padding: '12px 18px',
              borderRadius: '999px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.22)',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              fontSize: '13px',
              fontWeight: 500,
              fontFamily: 'var(--font-sans, "Plus Jakarta Sans", sans-serif)'
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: badgeColors[toast.type] || badgeColors.success,
                color: '#FFFFFF',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 700,
                flexShrink: 0
              }}
            >
              {badgeIcons[toast.type] || '✓'}
            </span>

            <span>{toast.message}</span>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
              style={{
                background: 'none',
                border: 'none',
                color: '#B5B2AE',
                fontSize: '16px',
                cursor: 'pointer',
                padding: '0 0 0 6px',
                lineHeight: 1
              }}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}