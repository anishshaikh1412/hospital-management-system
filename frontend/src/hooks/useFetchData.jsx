import { useEffect, useState } from 'react';

const useFetchData = (url) => {
  const [data, setData] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true; 
    const fetchData = async () => {
      setLoading(true);
      try {
        // Get token from cookies
        const token = document.cookie
          .split('; ')
          .find((row) => row.startsWith('token='))
          ?.split('=')[1];

        if (!token) {
          setError('Authentication required');
          setLoading(false);
          return;
        }

        const res = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', 
        });
        const result = await res.json();

        if (!res.ok) {
          throw new Error(result.message || 'Something went wrong!');
        }
        if (isMounted) setData(result.data);
      } catch (error) {
        if (isMounted) setError(error.message || 'Something went wrong!');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (url) fetchData(); // Ensure the URL exists before fetching

    return () => {
      isMounted = false; // Cleanup on component unmount
    };
  }, [url]); // Remove `token` from dependencies since it's dynamically fetched

  return { data, loading, error };
};

export default useFetchData;
