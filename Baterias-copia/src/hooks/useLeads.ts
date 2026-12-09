import { useState, useEffect } from 'react';
import { ref, onValue, off, update } from 'firebase/database';
import { db } from '../lib/firebase';
import type { Lead } from '../types';

function deepSanitize(obj: any): any {
  if (obj === undefined) return null;
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(deepSanitize);
  const res: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    res[k] = v === undefined ? null : deepSanitize(v);
  }
  return res;
}

/**
 * Fetches leads from Firebase /leads in real time.
 * Returns helpers to archive/unarchive and update a lead.
 */
export function useLeads() {
  const [leads, setLeads]     = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    const dbUrl = (db.app.options as { databaseURL?: string }).databaseURL ?? '';
    if (!dbUrl || dbUrl.includes('YOUR_PROJECT_ID')) {
      setLoading(false);
      return;
    }

    const leadsRef = ref(db, 'leads');

    const unsubscribe = onValue(
      leadsRef,
      (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const loaded: Lead[] = Object.entries(data).map(([id, val]) => ({
            ...(val as Omit<Lead, 'id'>),
            id,
          }));
          // Sort newest first
          loaded.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setLeads(loaded);
        } else {
          setLeads([]);
        }
        setLoading(false);
      },
      (err) => {
        console.warn('[useLeads] Firebase error:', err.message);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => off(leadsRef, 'value', unsubscribe);
  }, []);

  /** Toggle archived state */
  const toggleArchive = async (id: string, archived: boolean) => {
    // Optimistic update
    setLeads(prev => prev.map(l => (l.id === id ? { ...l, archived } : l)));
    try {
      await update(ref(db, `leads/${id}`), { archived });
    } catch (err) {
      console.error('[useLeads] toggleArchive error:', err);
    }
  };

  /** Update any fields on a lead — recursively cleans undefined values for Firebase */
  const updateLead = async (id: string, data: Partial<Omit<Lead, 'id'>>) => {
    const sanitized = deepSanitize(data);

    setLeads(prev => prev.map(l => (l.id === id ? { ...l, ...sanitized } : l)));
    try {
      await update(ref(db, `leads/${id}`), sanitized);
    } catch (err) {
      console.error('[useLeads] updateLead error:', err);
      throw err;
    }
  };

  return { leads, loading, error, toggleArchive, updateLead };
}
