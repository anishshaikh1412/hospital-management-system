/* eslint-disable no-unused-vars */
import {jwtDecode} from "jwt-decode";
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaCamera,FaEye, FaEyeSlash } from 'react-icons/fa';
import { useLocation,useNavigate } from "react-router-dom";
import HashLoader from 'react-spinners/HashLoader';

import signupImg from '../../assets/images/signup.gif';
import { BASE_URL } from '../../config.js';
import uploadImageToCloudinary from '../../utils/uploadCloudinary.js';

const SignUp = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        photo: null,
        gender: "",
        role: "",
        specialization: "",
        department: "",
    });
    const [email , setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [photoUploading, setPhotoUploading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [genderError, setGenderError] = useState("");
    const [uploadStatus, setUploadStatus] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewURL, setPreviewURL] = useState("");
    
    const location = useLocation();
    const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get("token");
    
    // Check if token exists first
    if(!token) {
        toast.error("Contact your admin for registration link.");
        setTimeout(() => navigate("/home"), 2000);
        return;
    }
    
    try {
        // Only decode if token exists
        const decoded = jwtDecode(token);
        const expiryTime = decoded.exp;
        
        // Check token expiration
        if(expiryTime < Date.now() / 1000) {
            toast.error("Expired registration link.");
            setTimeout(() => navigate("/home"), 2000); 
            return;
        }
        
        // Set form data if token is valid
        setEmail(decoded.email);         
        setFormData((prev) => ({
            ...prev,
            email: decoded.email,                
            role: decoded.role,
        }));
    } catch (error) {
        toast.error("Invalid or expired registration link.");
        setTimeout(() => navigate("/home"), 2000);
    }
}, [location.search, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));

        if (name === "password") {
            validatePassword(value);
        }
    };

    const validatePassword = (password) => {
        const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
        setError(regex.test(password) ? "" : "Password must be at least 8 characters, include a number & a special character.");
    };

    const handleFileInputChange = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        // eslint-disable-next-line no-undef
        const reader = new FileReader();
        reader.onloadend = () => setPreviewURL(reader.result);
        reader.readAsDataURL(file);

        setPhotoUploading(true);
        try {
            const data = await uploadImageToCloudinary(file);
            setPreviewURL(data.url);
            setSelectedFile(data.url);
            setFormData((prev) => ({ ...prev, photo: data.url }));
            toast.success("Photo uploaded successfully!");
            setUploadStatus("success");
        } catch (err) {
            toast.error("Failed to upload photo. Please try again.");
            setUploadStatus("error");
        } finally {
            setPhotoUploading(false);
        }
    };


    const submitHandler = async (event) => {
        event.preventDefault();

        if (error) {
            toast.error("Please fix the errors before submitting.");
            return;
        }
        if (!formData.gender) {
            setGenderError("Please select your gender.");
            toast.error("Please select your gender.");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const { message } = await res.json();
            if (!res.ok) throw new Error(message);

            toast.success(message);
            setTimeout(() => navigate('/auth/confirm-registration', { state: { email } }), 1500);
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-2">
                        {/* Left side - Image */}
                        <div className="hidden lg:block bg-primaryColor/10">
                            <div className="flex items-center justify-center h-full p-12">
                                <img src={signupImg} alt="Signup" className="w-full max-w-md rounded-lg" />
                            </div>
                        </div>

                        {/* Right side - Form */}
                        <div className="p-8 lg:p-12">
                            <div className="max-w-md mx-auto">
                                <h2 className="text-3xl font-bold text-gray-900 mb-6">
                                    Complete Your <span className="text-primaryColor">Registration</span>
                                </h2>
                                <p className='font-bold mb-4 text-black'>All the fields marked with
                                  <span className="font-extrabold text-red-600 mx-2"> * </span>
                                 are required</p>

                                <form onSubmit={submitHandler} className="space-y-6">
                                    {/* Profile Picture Preview */}
                                    <div className="flex items-center justify-center mb-6">
                                        <div className="relative">
                                            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                                                {previewURL ? (
                                                    <img src={previewURL} alt="Preview" className="w-full h-full object-cover" />
                                                ) : (
                                                    <FaCamera className="w-8 h-8 text-gray-400" />
                                                )}
                                            </div>
                                            <label className="absolute bottom-0 right-0 bg-primaryColor text-white p-2 rounded-full cursor-pointer">
                                                <FaCamera className="w-4 h-4" />
                                                <input type="file" className="hidden" onChange={handleFileInputChange} accept=".jpg,.png,.jpeg" />
                                            </label>
                                        </div>
                                    </div>

                                    {/* Form Fields */}
                                    <div className="space-y-4">
                                        {/* Name Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Full Name*</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                                required
                                                autoFocus
                                            />
                                        </div>

                                        {/* Email Input (Read-only) */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Email*</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={formData.email}
                                                readOnly
                                                className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm cursor-not-allowed"
                                            />
                                        </div>

                                        {/* Phone Number input  */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Phone Number*</label>
                                            <input
                                                type="tel"
                                                name="phoneNumber"
                                                value={formData.phoneNumber}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                                required
                                            />
                                        </div>

                                        {/* Password Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Password*</label>
                                            <div className="mt-1 relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    value={formData.password}
                                                    onChange={handleInputChange}
                                                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                                >
                                                    {showPassword ? (
                                                        <FaEyeSlash className="h-5 w-5 text-gray-400" />
                                                    ) : (
                                                        <FaEye className="h-5 w-5 text-gray-400" />
                                                    )}
                                                </button>
                                            </div>
                                            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                                        </div>

                                        {/* Role Input (Read-only) */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Role*</label>
                                            <input
                                                type="text"
                                                name="role"
                                                value={formData.role}
                                                readOnly
                                                className="mt-1 block w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-md shadow-sm cursor-not-allowed"
                                            />
                                        </div>

                                        {/* Gender Selection */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Gender*</label>
                                            <select
                                                name="gender"
                                                value={formData.gender}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                                required
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="others">Others</option>
                                            </select>
                                            {genderError && <p className="mt-2 text-sm text-red-600">{genderError}</p>}
                                        </div>

                                        {/* Specialization Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Specialization</label>
                                            <input
                                                type="text"
                                                name="specialization"
                                                value={formData.specialization}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                            />
                                        </div>

                                        {/* Department Input */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Department</label>
                                            <input
                                                type="text"
                                                name="department"
                                                value={formData.department}
                                                onChange={handleInputChange}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primaryColor focus:border-primaryColor"
                                            />
                                        </div>
                                    </div>

                                    {/* Submit Button */}
                                    <button
                                        type="submit"
                                        disabled={loading || photoUploading}
                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-white bg-primaryColor hover:bg-primaryColor/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor disabled:opacity-50"
                                    >
                                        {loading ? (
                                            <HashLoader size={25} color="#ffffff" />
                                        ) : (
                                            "Complete Registration"
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SignUp;