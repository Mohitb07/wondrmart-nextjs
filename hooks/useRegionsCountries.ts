"use client";

import { useEffect, useState } from "react";

export type RegionItem = {
  name: string;
  shortCode?: string;
};

export type CountryRegions = {
  countryName: string;
  countryShortCode: string;
  regions: RegionItem[];
};

let cachedRegionsCountries: CountryRegions[] | null = null;

export default function useRegionsCountries() {
  const [regionsCountries, setRegionsCountries] = useState<CountryRegions[]>(
    () => cachedRegionsCountries || []
  );

  useEffect(() => {
    if (cachedRegionsCountries) {
      setRegionsCountries(cachedRegionsCountries);
      return;
    }

    let cancelled = false;
    import("@/constants").then((mod) => {
      cachedRegionsCountries = mod.REGIONS_COUNTRIES as CountryRegions[];
      if (!cancelled) {
        setRegionsCountries(cachedRegionsCountries);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return regionsCountries;
}
