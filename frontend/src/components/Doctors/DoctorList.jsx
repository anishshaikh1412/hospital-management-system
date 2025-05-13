// eslint-disable-next-line simple-import-sort/imports
import { useEffect,useState } from 'react';

import Error from '../../components/Error/Error';
import Loader from '../../components/Loader/Loading';

import { BASE_URL } from './../../config';
import DoctorCard from './DoctorCard';

const DoctorList = () => {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            setError(null);

            try {
                // const response = await fetch(`${BASE_URL}/doctors/approved`);
                const response = await fetch(`${BASE_URL}`);
                if (!response.ok) throw new Error(`Error: ${response.status}`);

                const result = await response.json();
                console.log("Fetched doctors data:", result);

                // Extract the array from the "data" field
                setDoctors(Array.isArray(result.data) ? result.data : []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, []);

    return (
        <>
            {loading && <Loader />}
            {error && <Error />}
            {!loading && !error && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 mt-10">
                    {doctors.map((doctor) => (
                        <DoctorCard key={doctor._id} doctor={doctor} />
                    ))}
                </div>
            )}
        </>
    );
};

export default DoctorList;
