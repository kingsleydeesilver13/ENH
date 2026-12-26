import { useEffect, useState, useCallback } from 'react';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULT_PRICING, DEFAULT_SITE_CONFIG, DEFAULT_TESTIMONIES } from '../lib/constants';
import type { PricingPackage, SiteConfig, Testimony } from '../lib/types';

export function usePublicData() {
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [pricing, setPricing] = useState<PricingPackage[]>(DEFAULT_PRICING);
  const [testimonies, setTestimonies] = useState<Testimony[]>(DEFAULT_TESTIMONIES);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [configSnap, pricingSnap, testimoniesSnap] = await Promise.all([
        getDoc(doc(db, 'siteConfig', 'main')).catch(() => null),
        getDocs(query(collection(db, 'pricing'), orderBy('sortOrder', 'asc'), limit(6))).catch(() => null),
        getDocs(query(collection(db, 'testimonies'), limit(12))).catch(() => null),
      ]);

      if (configSnap && configSnap.exists()) {
        setSiteConfig({ ...DEFAULT_SITE_CONFIG, ...(configSnap.data() as Partial<SiteConfig>) });
      }

      if (pricingSnap && !pricingSnap.empty) {
        setPricing(
          pricingSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PricingPackage, 'id'>) })),
        );
      }

      if (testimoniesSnap && !testimoniesSnap.empty) {
        setTestimonies(
          testimoniesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Testimony, 'id'>) })),
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { siteConfig, pricing, testimonies, loading, refresh: load };
}
