import { useState } from "react";
import { toast } from "react-hot-toast";
import { FaEnvelope, FaUserCircle } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import HashLoader from "react-spinners/HashLoader";

import { BASE_URL } from "../../config.js";

const RequestLoginOtp = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        setEmail(e.target.value);
    };

    const submitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);

        await toast.promise(
            new Promise((resolve, reject) => {
                (async () => {
                    try {
                        const res = await fetch(`${BASE_URL}/auth/request-login-otp`, {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({ email }),
                        });

                        const result = await res.json();
                        if (!res.ok) throw new Error(result.message);

                        resolve(result.message);
                        setTimeout(() => navigate("/auth/verify-login-otp", { state: { email } }), 1500);
                    } catch (err) {
                        reject(err.message);
                    } finally {
                        setLoading(false);
                    }
                })();
            }),
            {
                loading: "Requesting OTP...",
                success: (message) => message || "OTP sent successfully!",
                error: (errMessage) => errMessage || "Failed to request OTP.",
            }
        );
    };

    return (
        <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-12 relative overflow-hidden">
            {/* Enhanced dynamic background */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-blue-300 to-indigo-400 rounded-full filter blur-3xl transform translate-x-1/2 -translate-y-1/2 opacity-20 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-t from-purple-300 to-indigo-400 rounded-full filter blur-3xl transform -translate-x-1/2 translate-y-1/2 opacity-20 animate-pulse" style={{animationDelay: "2s"}}></div>
                <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-gradient-to-tr from-indigo-200 to-blue-300 rounded-full filter blur-3xl opacity-10 animate-pulse" style={{animationDelay: "1s"}}></div>
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-bl from-purple-200 to-indigo-300 rounded-full filter blur-3xl opacity-10 animate-pulse" style={{animationDelay: "3s"}}></div>
                <div className="absolute top-0 left-1/3 w-1/3 h-screen bg-gradient-to-b from-white/30 to-transparent opacity-20 transform -rotate-15"></div>
                <div className="absolute top-0 right-1/4 w-1/4 h-screen bg-gradient-to-b from-white/20 to-transparent opacity-10 transform rotate-15"></div>
                <div className="absolute inset-0 opacity-5" 
                     style={{
                         backgroundImage: "linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent)",
                         backgroundSize: "50px 50px"
                     }}>
                </div>
            </div>
            
            <div className="max-w-md w-full relative z-10">
                <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                    <div className="bg-gradient-to-r from-primaryColor/10 to-primaryColor/20 px-8 py-6">
                        <div className="flex justify-center mb-4">
                            <div className="bg-gradient-to-br from-primaryColor to-primaryColor/70 rounded-full p-3 shadow-md">
                                <FaUserCircle className="w-12 h-12 text-white" />
                            </div>
                        </div>
                        <h2 className="text-2xl font-bold text-center text-gray-800">
                            Login with OTP
                        </h2>
                        <p className="text-center text-gray-600 mt-2 text-sm">
                            Enter your email to receive a login OTP
                        </p>
                    </div>

                    <div className="p-8">
                        <form onSubmit={submitHandler} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 block">
                                    Email Address
                                </label>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaEnvelope className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="email"
                                        name="email"
                                        value={email}
                                        onChange={handleInputChange}
                                        required
                                        autoFocus
                                        className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-900 placeholder:text-gray-500"
                                        placeholder="Enter your email"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-gradient-to-r from-primaryColor to-primaryColor/90 hover:from-primaryColor/90 hover:to-primaryColor focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor transition-all transform hover:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm font-medium"
                            >
                                {loading ? <HashLoader size={25} color="#ffffff" /> : "Request OTP"}
                            </button>

                            <p className="text-center text-sm text-gray-600">
                                Prefer password login?{" "}
                                <Link
                                    to="/auth/login"
                                    className="text-primaryColor hover:text-primaryColor/80 font-medium transition-colors"
                                >
                                    Log in with password
                                </Link>
                            </p>
                        </form>
                    </div>
                </div>
                
                {/* Subtle glow effect under the card */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-4/5 h-16 bg-indigo-300/20 filter blur-xl rounded-full"></div>
            </div>
        </section>
    );
};

export default RequestLoginOtp;