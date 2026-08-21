import React, { useState } from 'react';
import { useProducts, createGroup } from '../hooks/useApi';
import { ProductCard } from '../components/ProductCard';

export function UserProducts({ userId }: { userId: number }) {
  const { products, loading, error } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);

  const handleSelectProduct = async (productId: number) => {
    setSelectedProduct(productId);
    const product = products.find(p => p.id === productId);
    if (product) {
      try {
        await createGroup(userId, `My ${product.name}`);
        alert(`✅ Group created for ${product.name}!`);
        setSelectedProduct(null);
      } catch (err) {
        alert(`❌ Error: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    }
  };

  if (loading) return <div style={{ padding: '32px', textAlign: 'center', color: '#c8b980' }}>🔄 Loading products...</div>;
  if (error) return <div style={{ padding: '16px', color: '#e04040' }}>⚠️ Error: {error}</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12, color: '#fffdf7' }}>Available Products</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          {products.map(product => (
            <ProductCard
              key={product.id}
              name={product.name}
              price={product.price}
              description={product.description}
              onSelect={() => handleSelectProduct(product.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
