import React from 'react';
import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search by vehicle name, brand, or model...' }) {
  return (
    <div style={{ position: 'relative', flex: 1 }}>
      <Search
        size={18}
        color="#64748b"
        style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
      />
      <input
        type="text"
        className="form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ paddingLeft: 38 }}
      />
    </div>
  );
}
