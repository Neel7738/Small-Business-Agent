import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function NotificationToast({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((t) => {
        const typeClass = t.type || 'info';
        return (
          <div key={t.id} className={`toast ${typeClass}`}>
            {typeClass === 'success' && <CheckCircle2 size={18} style={{ color: '#10B981', flexShrink: 0 }} />}
            {typeClass === 'danger' && <AlertTriangle size={18} style={{ color: '#F43F5E', flexShrink: 0 }} />}
            {typeClass === 'warning' && <AlertTriangle size={18} style={{ color: '#F59E0B', flexShrink: 0 }} />}
            {typeClass === 'info' && <Info size={18} style={{ color: '#3B82F6', flexShrink: 0 }} />}

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: '600', color: '#F9FAFB' }}>{t.message}</div>
            </div>

            <button
              onClick={() => onDismiss(t.id)}
              style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: '2px' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
