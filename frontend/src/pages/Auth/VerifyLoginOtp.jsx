import { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { BASE_URL } from "../../config.js";
import { authContext } from "../../context/AuthContext.jsx";
import { toast } from "react-hot-toast";
import HashLoader from "react-spinners/HashLoader";
import { FaUserCircle, FaKey } from "react-icons/fa";

const VerifyLoginOtp = () => {
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const location = useLocation();
    const navigate = useNavigate();
    const { dispatch, token, role, isLoading } = useContext(authContext);
    const email = location.state?.email || "";

    useEffect(() => {
        if (!email) {
            toast.error("No email found, Redirecting to Login Page.");
            setTimeout(() => {
                navigate("/auth/login-with-otp", { replace: true });
            }, 2000);
        }
    }, [email, navigate]);

    const redirectToDashboard = (role) => {
        const rolePaths = {
            doctor: "/doctor/dashboard/home",
            admin: "/admin/dashboard/home",
            receptionist: "/receptionist/dashboard/home",
            pharmacist: "/pharmacist/dashboard/home",
            labtechnician: "/lab-technician/dashboard/home",
        };
        const redirectPath = location.state?.from || rolePaths[role] || "/";
        navigate(redirectPath, { replace: true });
    };

    useEffect(() => {
        if (!isLoading && token && role) {
            redirectToDashboard(role);
        }
    }, [isLoading, token, role]);

    const handleInputChange = (e) => {
        const value = e.target.value.replace(/\D/g, "");
        setOtp(value);
    };

    const startResendCountdown = (initialTime = 120) => {
        setCountdown(initialTime);
        const timer = setInterval(() => {
            setCountdown((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const submitHandler = async (event) => {
        event.preventDefault();
        setLoading(true);
        dispatch({ type: "LOGIN_START" });
        try {
            const res = await fetch(`${BASE_URL}/auth/verify-login-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp }),
                credentials: "include",
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));
                toast.error("Login failed");
                throw new Error(errorData.message || "Login failed");
            }

            const data = await res.json();
            const authToken = data.token || data.data?.token;

            if (!authToken) {
                await fetchUserRole();
            } else {
                await fetchUserRole(authToken);
            }
        } catch (err) {
            toast.error(err.message || "Login failed");
            dispatch({ type: "LOGOUT" });
        } finally {
            setLoading(false);
        }
    };

    const fetchUserRole = async () => {
        try {
            const res = await fetch(`${BASE_URL}/users/me`, {
                method: "GET",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
            });

            if (!res.ok) throw new Error("Failed to fetch user profile");

            const data = await res.json();
            const userRole = data.data?.role || data.role;

            if (!userRole) {
                throw new Error("Role information not found in response");
            }

            dispatch({
                type: "LOGIN_SUCCESS",
                payload: { role: userRole, token: true },
            });

            toast.success("Login successful!");
            setTimeout(() => redirectToDashboard(userRole), 2000);
        } catch (err) {
            toast.error(err.message || "Failed to fetch user role");
            dispatch({ type: "LOGOUT" });
        }
    };

    const handleResendOTP = async () => {
        if (countdown > 0) return;
        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/auth/resend-login-otp`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const result = await res.json();
            if (!res.ok) throw new Error(result.message);

            toast.success("OTP resent successfully");
            startResendCountdown();
            setLoading(false);
        } catch (err) {
            toast.error(err.message);
            setLoading(false);
        }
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
                            Verify OTP
                        </h2>
                        <p className="text-center text-gray-600 mt-2 text-sm">
                            Enter the OTP sent to <span className="font-medium">{email}</span>
                        </p>
                    </div>

                    <div className="p-8">
                        <form onSubmit={submitHandler} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700 block">
                                    OTP
                                </label>
                                <div className="relative rounded-lg shadow-sm">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <FaKey className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        name="otp"
                                        value={otp}
                                        onChange={handleInputChange}
                                        required
                                        autoFocus
                                        className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-900 placeholder:text-gray-500"
                                        placeholder="Enter OTP"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-gradient-to-r from-primaryColor to-primaryColor/90 hover:from-primaryColor/90 hover:to-primaryColor focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor transition-all transform hover:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 text-sm font-medium"
                            >
                                {loading ? <HashLoader size={25} color="#ffffff" /> : "Verify OTP"}
                            </button>

                            {countdown > 0 && (
                                <p className="text-center text-sm text-gray-600">
                                    Resend OTP in {countdown} seconds
                                </p>
                            )}

                            {countdown === 0 && email && (
                                <button
                                    type="button"
                                    onClick={handleResendOTP}
                                    disabled={loading}
                                    className="w-full text-primaryColor hover:text-primaryColor/80 text-sm font-medium transition-colors"
                                >
                                    {loading ? <HashLoader size={25} color="#ffffff" /> : "Resend OTP"}
                                </button>
                            )}
                        </form>
                    </div>
                </div>
                
                {/* Subtle glow effect under the card */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-4/5 h-16 bg-indigo-300/20 filter blur-xl rounded-full"></div>
            </div>
        </section>
    );
};

export default VerifyLoginOtp;