"use client";

import { useState, useEffect } from "react";
import { RentalData } from "@/types";

export function useRentalData() {
  const [data, setData] = useState<RentalData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("/api/data");
        const result = await response.json();

        if (!response.ok || !result.success) {
          const errorMsg = result.error || "Failed to fetch rental data";
          // Provide more helpful error message
          if (errorMsg.includes("GOOGLE_SHEETS") || errorMsg.includes("environment")) {
            throw new Error(
              `${errorMsg}\n\nTip: Make sure your .env.local file has GOOGLE_SHEETS_API_KEY and GOOGLE_SHEETS_ID set, and restart the dev server.`
            );
          }
          throw new Error(errorMsg);
        }

        setData(result.data || []);
      } catch (err) {
        console.error("Error fetching rental data:", err);
        setError(err instanceof Error ? err.message : "Unknown error occurred");
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  return { data, isLoading, error, refetch: () => {
    setIsLoading(true);
    fetch("/api/data")
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data || []);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  } };
}

