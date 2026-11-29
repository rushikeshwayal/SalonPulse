"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Customer } from "@/lib/types";

interface SearchResult {
  query: string;
  customers: Customer[];
  error: string;
}

export function useCustomerSearch(enabled: boolean, query: string) {
  const normalizedQuery = query.trim();
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!enabled || normalizedQuery.length < 2) return;

    let active = true;
    const timer = window.setTimeout(() => {
      api<Customer[]>(
        "/api/customers/search?q=" + encodeURIComponent(normalizedQuery),
      )
        .then((customers) => {
          if (active) {
            setResult({
              query: normalizedQuery,
              customers: Array.isArray(customers) ? customers : [],
              error: "",
            });
          }
        })
        .catch((cause) => {
          if (active) {
            setResult({
              query: normalizedQuery,
              customers: [],
              error:
                cause instanceof Error
                  ? cause.message
                  : "Customer search failed.",
            });
          }
        });
    }, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [enabled, normalizedQuery]);

  const currentResult = result?.query === normalizedQuery ? result : null;

  return {
    customers: enabled ? (currentResult?.customers ?? []) : [],
    loading: enabled && !currentResult,
    error: enabled ? (currentResult?.error ?? "") : "",
  };
}
