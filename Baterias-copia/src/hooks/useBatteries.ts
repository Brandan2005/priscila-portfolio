import { useState, useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from '../lib/firebase';
import type { BatterySpec } from '../types';

export function useBatteries(options?: { includeHidden?: boolean }) {
  const [batteries, setBatteries] = useState<BatterySpec[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dbUrl = (db.app.options as { databaseURL?: string }).databaseURL ?? '';
    if (!dbUrl || dbUrl.includes('YOUR_PROJECT_ID')) {
      setLoading(false);
      return;
    }

    const batteriesRef = ref(db, 'batteries');

    const unsubscribe = onValue(
      batteriesRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const fromFirebase: BatterySpec[] = Object.entries(data).map(([id, raw]) => ({
            id,
            ...(raw as any),
          }));
          
          fromFirebase.sort((a, b) => (a.capacityWh || 0) - (b.capacityWh || 0));
          // Exclude products the admin has marked as hidden, unless requested
          setBatteries(options?.includeHidden ? fromFirebase : fromFirebase.filter(b => !b.hidden));
        } else {
          setBatteries([]);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('[useBatteries] Firebase error:', err.message);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => off(batteriesRef, 'value', unsubscribe);
  }, []);

  return { batteries, loading, error };
}