import { useState, useEffect } from "react";
import {
        FaSearch as Search,
        FaStar as Star,       
    } from "react-icons/fa";
import { FaX as X} from "react-icons/fa6";

import DoctorCard from "../../components/Doctors/DoctorCard";
import Testimonial from "../../components/Testimonial/Testimonial";
import { BASE_URL } from "../../config";
import Loader from "../../components/Loader/Loading";
import Error from "../../components/Error/Error";

const Doctors = () => {
    const [query, setQuery] = useState("");
    // eslint-disable-next-line no-unused-vars
    const [debounceQuery, setDebounceQuery] = useState("");
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [suggestions, setSuggestions] = useState([]);
    const [selectedSpecialties, setSelectedSpecialties] = useState([]);

    const predefinedKeywords = [
        "Neurologist",
        "Heart Surgeon",
        "Ophthalmologist",
        "Orthopedic Surgeon",
        "Dentist",
        "Pediatrician",
        "Family Physician",
    ];

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);

        if (value.length > 0) {
            const filtered = predefinedKeywords.filter((keyword) =>
                keyword.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(filtered);
        } else {
            setSuggestions([]);
        }
    };

    const handleKeywordClick = (keyword) => {
        if (!selectedSpecialties.includes(keyword)) {
            setSelectedSpecialties([...selectedSpecialties, keyword]);
        }
        setQuery("");
        setSuggestions([]);
        setDebounceQuery(selectedSpecialties.join(","));
    };

    const removeSpecialty = (specialty) => {
        const updated = selectedSpecialties.filter(s => s !== specialty);
        setSelectedSpecialties(updated);
        setDebounceQuery(updated.join(","));
    };

    const handleSearch = () => {
        if (query.trim()) {
            handleKeywordClick(query.trim());
        }
    };

    useEffect(() => {
        const timeout = setTimeout(() => {
            setDebounceQuery(query);
        }, 800);
        return () => clearTimeout(timeout);
    }, [query]);

    useEffect(() => {
        const fetchDoctors = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(
                    `${BASE_URL}/doctors/approved`
                    // `${BASE_URL}/doctors/approved?query=${selectedSpecialties.join(",") || ""}`
                );
                if (!response.ok) throw new Error(`Error: ${response.status}`);

                const result = await response.json();
                setDoctors(Array.isArray(result.data) ? result.data : []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctors();
    }, [selectedSpecialties]);

    return (
        <>
            <section className="bg-white py-12">
                <div className="container px-4 mx-auto text-center">
                    <h2 className="text-3xl font-bold text-primaryColor mb-8">Find Your Perfect Doctor</h2>

                    <div className="max-w-2xl mx-auto">
                        <div className="relative">
                            <div className="flex items-center bg-white rounded-lg shadow-md">
                                <Search className="w-5 h-5 text-gray-400 ml-4" />
                                <input
                                    type="search"
                                    placeholder="Search by specialization..."
                                    className="w-full py-4 px-4 bg-transparent focus:outline-none"
                                    value={query}
                                    onChange={handleInputChange}
                                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                />
                                <button
                                    className="bg-primaryColor text-white px-6 py-3 rounded-r-lg hover:bg-blue-700 transition-colors"
                                    onClick={handleSearch}
                                >
                                    Search
                                </button>
                            </div>

                            {suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg z-10">
                                    {suggestions.map((suggestion, index) => (
                                        <div
                                            key={index}
                                            onClick={() => handleKeywordClick(suggestion)}
                                            className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-left flex items-center justify-between"
                                        >
                                            <span>{suggestion}</span>
                                            <Star className="w-4 h-4 text-gray-400" />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {selectedSpecialties.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {selectedSpecialties.map((specialty, index) => (
                                    <span
                                        key={index}
                                        className="bg-primaryColor bg-opacity-10 text-primaryColor px-3 py-1 rounded-full flex items-center"
                                    >
                                        {specialty}
                                        <button
                                            onClick={() => removeSpecialty(specialty)}
                                            className="ml-2 hover:text-red-500"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="py-12">
                <div className="container px-4 mx-auto">
                    {loading && <Loader />}
                    {error && <Error />}
                    {!loading && !error && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {doctors.length === 0 ? (
                                <div className="col-span-full text-center">
                                    <Error message="No doctors found matching your criteria" />
                                </div>
                            ) : (
                                doctors.map((doctor) => (
                                    <DoctorCard key={doctor._id} doctor={doctor} />
                                ))
                            )}
                        </div>
                    )}
                </div>
            </section>

            <section className="bg-white py-12">
                <div className="container px-4 mx-auto">
                    <div className="max-w-2xl mx-auto text-center mb-12">
                        <h2 className="text-3xl font-bold text-primaryColor mb-4">
                            What Our Patients Say
                        </h2>
                        <p className="text-gray-600">
                            World-class care for everyone. Our health system offers unmatched,
                            expert health care.
                        </p>
                    </div>
                    <Testimonial />
                </div>
            </section>
        </>
    );
};

export default Doctors;