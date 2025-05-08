/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useState } from 'react';
import { AiFillStar } from 'react-icons/ai';
import { FaSmile, FaFrown } from 'react-icons/fa';
import { BASE_URL, token } from '../../config';
import HashLoader from 'react-spinners/HashLoader';
import { toast} from 'react-hot-toast';
import { useParams } from "react-router-dom";
import useFetchData from '../../hooks/useFetchData';

const FeedbackForm = () => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [loading, setLoading] = useState(false);
    const [layout, setLayout] = useState("moodSelection");
    const { id: doctorId } = useParams(); 
       
    const { data: userdata, error } = useFetchData(`${BASE_URL}/users/profile/me`);
    const  userId  = userdata?._id;
    
    

    if (error) {
        return <p>Error loading user data: {error}</p>;
    }

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!rating || !reviewText) {
                setLoading(false);
                return toast.error("Rating & review fields are required");
            }
            const res = await fetch(`${BASE_URL}/reviews/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    doctor: doctorId,
                    user: userId,
                    reviewText,
                    rating,
                }),
            });
            const result = await res.json();
            if (!res.ok) {
                throw new Error(result.message || "Failed to submit feedback");
            }
            setLoading(false);
            toast.success(result.message);
            setLayout("thankYou");
        } catch (err) {
            setLoading(false);
            toast.error(err.message);
        }
    };

    return (
        <div>
            {layout === "moodSelection" && (
                <div className="flex flex-col items-center space-y-4">
                    <h2 className="text-xl font-semibold text-gray-800">
                        How was your experience with us?
                    </h2>
                    <div className="flex items-center space-x-6">
                        <button
                            className="flex flex-col items-center p-4 bg-green-100 rounded-lg hover:bg-green-200"
                            onClick={() => setLayout("feedbackForm")}
                        >
                            <FaSmile className="text-4xl text-green-600" />
                            <span className="mt-2 text-green-600 font-medium"></span>
                        </button>
                        <button
                            className="flex flex-col items-center p-4 bg-red-100 rounded-lg hover:bg-red-200"
                            onClick={() => setLayout("feedbackForm")}
                        >
                            <FaFrown className="text-4xl text-red-600" />
                            <span className="mt-2 text-red-600 font-medium"></span>
                        </button>
                    </div>
                </div>
            )}

            {layout === "feedbackForm" && (
                <form onSubmit={handleSubmitReview} className="mt-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-800">
                        Please share your feedback
                    </h3>
                    <div>
                        {[...Array(5)].map((_, index) => (
                            <button
                                key={index + 1}
                                type="button"
                                className={`${
                                    index + 1 <= (hover || rating) ? "text-yellow-500" : "text-gray-400"
                                } text-[22px]`}
                                onClick={() => setRating(index + 1)}
                                onMouseEnter={() => setHover(index + 1)}
                                onMouseLeave={() => setHover(rating)}
                            >
                                <AiFillStar />                                
                            </button>
                        ))}
                    </div>
                    <textarea
                        className="w-full border border-gray-300 rounded-md p-3 mt-4"
                        rows="5"
                        placeholder="Write your feedback..."
                        onChange={(e) => setReviewText(e.target.value)}
                        value={reviewText}
                        required
                    ></textarea>
                    <button
                        type="submit"
                        className="mt-4 btn bg-primaryColor text-white py-2 rounded-md"
                    >
                        {loading ? <HashLoader size={25} color="#fff" /> : "Submit Feedback"}
                    </button>
                </form>
            )}

            {layout === "thankYou" && (
                <div className="mt-6 p-4 bg-gray-100 rounded-md text-center">
                    <h3 className="text-xl font-semibold">Thank You!</h3>
                    <p>Your feedback helps us improve.</p>
                </div>
            )}
           
        </div>
    );
};

export default FeedbackForm;
