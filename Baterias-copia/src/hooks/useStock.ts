import { useState, useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from '../lib/firebase';
import type { StockUnit } from '../types';

export function useStock() {
  const [stock, setStock] = useState<StockUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dbUrl = (db.app.options as { databaseURL?: string }).databaseURL ?? '';
    if (!dbUrl || dbUrl.includes('YOUR_PROJECT_ID')) {
      setLoading(false);
      return;
    }

    const stockRef = ref(db, 'stock_units');

    const unsubscribe = onValue(
      stockRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const fromFirebase: StockUnit[] = Object.entries(data).map(([id, raw]) => ({
            id,
            ...(raw as any),
          }));
          
          // Sort by serial number or updated date
          fromFirebase.sort((a, b) => {
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          });
          
          setStock(fromFirebase);
        } else {
          setStock([]);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('[useStock] Firebase error:', err.message);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => off(stockRef, 'value', unsubscribe);
  }, []);

  return { stock, loading, error };
}
