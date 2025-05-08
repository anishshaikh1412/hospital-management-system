import { useEffect, useState } from 'react';

const useFetchData = (url) => {
    const [data, setData] = useState([]); // Initialize data as an empty array
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true; // Flag to prevent state updates on unmounted component
        const fetchData = async () => {
            setLoading(true);
            try {
                // Retrieve token dynamically
                const token = localStorage.getItem('token');                // Ensure token exists
                
                const res = await fetch(url, {
                    headers: { Authorization: `Bearer ${token}` },
                    method: 'GET',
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
