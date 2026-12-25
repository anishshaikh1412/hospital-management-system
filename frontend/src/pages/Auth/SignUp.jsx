/* eslint-disable no-unused-vars */
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import {
  FaCalendarAlt,
  FaCamera,
  FaEnvelope,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaPhone,
  FaUser,
} from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import HashLoader from 'react-spinners/HashLoader';

import { Button } from '../../components/UI/Button.jsx';
import { BASE_URL } from '../../config.js';
import uploadImageToCloudinary from '../../utils/uploadCloudinary.js';

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    password: '',
    photo: null,
    gender: '',
    dob: '',
    role: '',
    specialization: '',
    department: '',
  });
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [, setPhotoUploading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [genderError, setGenderError] = useState('');
  const [, setUploadStatus] = useState(null);
  const [, setSelectedFile] = useState(null);
  const [previewURL, setPreviewURL] = useState('');

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get('token');

    if (!token) {
      toast.error('Contact your admin for registration link.');
      setTimeout(() => navigate('/home'), 2000);
      return;
    }

    try {
      const decoded = jwtDecode(token);
      const expiryTime = decoded.exp;

      if (expiryTime < Date.now() / 1000) {
        toast.error('Expired registration link.');
        setTimeout(() => navigate('/home'), 2000);
        return;
      }

      setEmail(decoded.email);
      setFormData((prev) => ({
        ...prev,
        email: decoded.email,
        role: decoded.role,
      }));
    } catch (error) {
      toast.error('Invalid or expired registration link.');
      setTimeout(() => navigate('/home'), 2000);
    }
  }, [location.search, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'password') {
      validatePassword(value);
    }
  };

  const validatePassword = (password) => {
    const regex = /^(?=.*[0-9])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,}$/;
    setError(
      regex.test(password)
        ? ''
        : 'Password must be at least 8 characters, include a number & a special character.'
    );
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
      toast.success('Photo uploaded successfully!');
      setUploadStatus('success');
    } catch (err) {
      toast.error('Failed to upload photo. Please try again.');
      setUploadStatus('error');
    } finally {
      setPhotoUploading(false);
    }
  };

  const submitHandler = async (event) => {
    event.preventDefault();

    if (error) {
      toast.error('Please fix the errors before submitting.');
      return;
    }
    if (!formData.gender) {
      setGenderError('Please select your gender.');
      toast.error('Please select your gender.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detailedError = result.errors?.[0]?.message || result.message;
        throw new Error(detailedError || 'Registration failed');
      }

      toast.success(result.message);
      setTimeout(() => navigate('/auth/confirm-registration', { state: { email } }), 1500);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-blue-300 to-indigo-400 rounded-full filter blur-3xl transform translate-x-1/2 -translate-y-1/2 opacity-20 animate-pulse"></div>
        <div
          className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-t from-purple-300 to-indigo-400 rounded-full filter blur-3xl transform -translate-x-1/2 translate-y-1/2 opacity-20 animate-pulse"
          style={{ animationDelay: '2s' }}
        ></div>
        <div
          className="absolute top-1/3 left-1/4 w-72 h-72 bg-gradient-to-tr from-indigo-200 to-blue-300 rounded-full filter blur-3xl opacity-10 animate-pulse"
          style={{ animationDelay: '1s' }}
        ></div>
        <div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-bl from-purple-200 to-indigo-300 rounded-full filter blur-3xl opacity-10 animate-pulse"
          style={{ animationDelay: '3s' }}
        ></div>
        <div className="absolute top-0 left-1/3 w-1/3 h-screen bg-gradient-to-b from-white/30 to-transparent opacity-20 transform -rotate-15"></div>
        <div className="absolute top-0 right-1/4 w-1/4 h-screen bg-gradient-to-b from-white/20 to-transparent opacity-10 transform rotate-15"></div>
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              'linear-gradient(0deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(255, 255, 255, .3) 25%, rgba(255, 255, 255, .3) 26%, transparent 27%, transparent 74%, rgba(255, 255, 255, .3) 75%, rgba(255, 255, 255, .3) 76%, transparent 77%, transparent)',
            backgroundSize: '50px 50px',
          }}
        ></div>
      </div>

      <div className="max-w-2xl w-full relative z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-primaryColor/10 to-primaryColor/20 px-8 py-6">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-primaryColor to-primaryColor/70 rounded-full p-3 shadow-md">
                <FaUser className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-gray-800">
              Complete Your Registration
            </h2>
            <p className="text-center text-gray-600 mt-2 text-sm">Please fill in your details</p>
          </div>

          <div className="p-8">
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
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileInputChange}
                      accept=".jpg,.png,.jpeg"
                    />
                  </label>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                {/* Name Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Full Name*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaUser className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      autoFocus
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                {/* Email Input (Read-only) */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Email Address*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaEnvelope className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      readOnly
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                {/* Phone Number Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Phone Number*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaPhone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      required
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Password*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaLock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <FaEyeSlash className="w-5 h-5" />
                      ) : (
                        <FaEye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
                </div>

                {/* Role Input (Read-only) */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Role*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <input
                      type="text"
                      name="role"
                      value={formData.role}
                      readOnly
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg bg-gray-50 cursor-not-allowed text-gray-900 placeholder:text-gray-500"
                      placeholder="Role"
                    />
                  </div>
                </div>

                {/* Gender Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Gender*</label>
                  <div className="relative rounded-lg shadow-sm">
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                      required
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  {genderError && <p className="mt-2 text-sm text-red-600">{genderError}</p>}
                </div>

                {/* Date of Birth Input */}
                <div className="space-y-2">
                  <label htmlFor="signup-dob" className="text-sm font-medium text-gray-700 block">
                    Date of Birth*
                  </label>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FaCalendarAlt className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="signup-dob"
                      type="date"
                      name="dob"
                      value={formData.dob}
                      onChange={handleInputChange}
                      max={new Date().toISOString().slice(0, 10)}
                      required
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                    />
                  </div>
                </div>

                {/* Specialization Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Specialization</label>
                  <div className="relative rounded-lg shadow-sm">
                    <input
                      type="text"
                      name="specialization"
                      value={formData.specialization}
                      onChange={handleInputChange}
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your specialization"
                    />
                  </div>
                </div>

                {/* Department Input */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 block">Department</label>
                  <div className="relative rounded-lg shadow-sm">
                    <input
                      type="text"
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500"
                      placeholder="Enter your department"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                title={loading ? <HashLoader size={20} color="#fff" /> : 'Sign Up'}
                variant="primary"
                className="w-full"
                disabled={loading}
              />
            </form>
          </div>
        </div>

        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-4/5 h-16 bg-indigo-300/20 filter blur-xl rounded-full"></div>
      </div>
    </section>
  );
};

export default SignUp;
