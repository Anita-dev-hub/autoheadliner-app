import { useCallback, useEffect, useRef, useState } from "react";

export default function useAsync(loader) {
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (silent) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const result = await loaderRef.current();
      setData(result);
      return result;
    } catch (e) {
      setError(e?.message || "Възникна грешка при зареждане на данните.");
      return null;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    run(false);
  }, [run]);

  return {
    data,
    loading,
    error,
    refreshing,
    reload: () => run(true),
    refresh: () => run(true),
  };
}