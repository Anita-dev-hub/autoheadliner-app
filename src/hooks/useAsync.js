
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

export default function useAsync(loader) {
  const loaderRef = useRef(loader);
  const mountedRef = useRef(true);

  loaderRef.current = loader;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const result = await loaderRef.current();

      if (mountedRef.current) {
        setData(result);
      }

      return result;
    } catch (e) {
      if (mountedRef.current) {
        setError(
          e?.message ||
            "Възникна грешка при зареждане на данните."
        );
      }

      return null;
    } finally {
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    run(false);

    return () => {
      mountedRef.current = false;
    };
  }, [run]);

  const reload = useCallback(() => run(true), [run]);
  const refresh = useCallback(() => run(true), [run]);

  return {
    data,
    loading,
    error,
    refreshing,
    reload,
    refresh,
  };
}
