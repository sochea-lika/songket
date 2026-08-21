import { useState, useEffect } from 'react';

export interface ApiProduct {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
}

export interface ApiGroup {
  id: number;
  userId: number;
  name: string;
  createdAt: string;
  members: number;
  status: 'active' | 'inactive';
}

export function useProducts() {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(d => {
        if (d.ok) setProducts(d.data);
        else setError(d.error);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { products, loading, error };
}

export function useUserGroups(userId: number | null) {
  const [groups, setGroups] = useState<ApiGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    fetch(`/api/products?userId=${userId}`)
      .then(r => r.json())
      .then(d => {
        if (d.ok) setGroups(d.data);
        else setError(d.error);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [userId]);

  return { groups, loading, error };
}

export async function createGroup(userId: number, groupName: string): Promise<ApiGroup> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, groupName }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error);
  return data.data;
}
