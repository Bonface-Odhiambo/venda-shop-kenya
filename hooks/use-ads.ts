import { useState, useEffect } from "react";

interface Ad {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  placement: string;
  priority: number;
}

export function useAds(placement?: string) {
  const [ads, setAds] = useState<Ad[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAds() {
      try {
        setIsLoading(true);
        const url = placement
          ? `/api/ads/active?placement=${placement}`
          : "/api/ads/active";

        const response = await fetch(url);
        const data = await response.json();

        if (data.success) {
          setAds(data.ads);
        } else {
          setError(data.error || "Failed to fetch ads");
        }
      } catch (err) {
        setError("Failed to fetch ads");
        console.error("Error fetching ads:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAds();
  }, [placement]);

  return { ads, isLoading, error };
}
