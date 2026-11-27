import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Loading({ text = 'Loading...' }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 20px',
        color: '#475569',
        gap: 12,
      }}
    >
      <Loader2 size={28} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
      <span style={{ fontWeight: 500 }}>{text}</span>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
