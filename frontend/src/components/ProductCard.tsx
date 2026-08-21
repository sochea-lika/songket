import React from 'react';

interface ProductCardProps {
  name: string;
  price: number;
  description: string;
  onSelect?: () => void;
}

export function ProductCard({ name, price, description, onSelect }: ProductCardProps) {
  return (
    <div style={{
      background: '#1a1400',
      border: '1px solid #2e2400',
      borderRadius: 12,
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
    }}>
      <div>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fffdf7', marginBottom: 4 }}>{name}</h3>
        <p style={{ fontSize: 12, color: '#c8b980' }}>{description}</p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 18, fontWeight: 800, color: '#D4A72C' }}>${price}</span>
        <button
          onClick={onSelect}
          style={{
            background: '#D4A72C',
            color: '#1a1200',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          Select
        </button>
      </div>
    </div>
  );
}
