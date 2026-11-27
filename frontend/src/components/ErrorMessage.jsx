import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function ErrorMessage({ message = 'Unable to load information. Please try again.', onRetry }) {
  return (
    <div className="alert alert-error" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <AlertCircle size={18} />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-outline btn-sm">
          Try Again
        </button>
      )}
    </div>
  );
}
