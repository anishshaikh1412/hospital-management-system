import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';
import { FaKey, FaUserCircle } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import HashLoader from 'react-spinners/HashLoader';

import { Button } from '../../components/UI/Button.jsx';
import { BASE_URL } from '../../config.js';

const VerifyResetPasswordOtp = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);

  // Fixed startResendCountdown function
  const startResendCountdown = (initialTime = 100) => {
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

  // Extract email from location state
  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    } else {
      toast.error('No email found. Redirecting to Forgot Password Page.');
      setTimeout(() => navigate('/auth/forgot-password'), 2000);
    }
  }, [location, navigate]);

  // Handle Input Change - only allow numbers
  const handleInputChange = (e) => {
    const value = e.target.value.replace(/\D/g, ''); // Remove all non-digits
    if (value.length <= 6) {
      // Limit to 6 digits for OTP
      setOtp(value);
    }
  };

  // Handle OTP Verification
  const submitHandler = async (event) => {
    event.preventDefault();
    if (otp.length < 4) {
      toast.error('Please enter a valid OTP');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/verify-reset-password-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, otp }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      setLoading(false);
      toast.success(result.message);
      setTimeout(() => navigate('/auth/reset-password', { state: { email } }), 2000);
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/auth/resend-reset-password-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message);

      toast.success('OTP resent successfully');
      startResendCountdown();
      setLoading(false);
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  };

  return (
    <section className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 px-4 py-12 relative overflow-hidden">
      {/* Enhanced dynamic background */}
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

      <div className="max-w-lg w-full relative z-10">
        <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-primaryColor/10 to-primaryColor/20 px-8 py-6">
            <div className="flex justify-center mb-4">
              <div className="bg-gradient-to-br from-primaryColor to-primaryColor/70 rounded-full p-3 shadow-md">
                <FaUserCircle className="w-12 h-12 text-white" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-center text-gray-800">Verify OTP</h2>
            <p className="text-center text-gray-600 mt-2 text-sm">
              Enter the verification code we sent to your email
            </p>
          </div>

          <div className="p-8">
            {/* Email Display Section */}
            <div className="mb-4">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
                <div className="flex items-center justify-center space-x-3">                 
                  <div className="text-center">
                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">
                      OTP sent to
                    </p>
                    <p className="text-base font-semibold text-gray-800 break-all">{email}</p>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={submitHandler} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700 block">Enter OTP</label>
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
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength="6"
                    className="block w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primaryColor focus:outline-none transition-colors text-gray-900 placeholder:text-gray-500 text-center text-lg font-mono tracking-widest"
                    placeholder="000000"
                  />
                </div>
                <p className="text-xs text-gray-500 text-center">{otp.length}/6 digits entered</p>
              </div>

              <Button
                type="submit"
                title={loading ? <HashLoader size={20} color="#fff" /> : 'Verify OTP'}
                variant="primary"
                className="w-full"
                disabled={loading || otp.length < 4}
              />

              {countdown > 0 && (
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
                  <p className="text-sm text-primaryColor font-medium">
                    Resend OTP in {countdown} seconds
                  </p>
                </div>
              )}

              {countdown === 0 && email && (
                <div className="flex items-start justify-center space-x-2  text-center">
                  <p className="text-sm text-gray-600 mb-3">Didn't receive the code?</p>
                  <Button
                    type="button"
                    onClick={handleResendOTP}
                    title={loading ? <HashLoader size={18} color="#6366f1" /> : 'Resend OTP'}
                    variant="outline"
                    className="w-auto text-sm font-medium"
                    disabled={loading}
                  />
                </div>
              )}

              <p className="text-center text-sm text-gray-600">
                Remember your password?{' '}
                <Link
                  to="/auth/login"
                  className="text-primaryColor hover:text-primaryColor/80 font-medium transition-colors"
                >
                  Sign in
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

export default VerifyResetPasswordOtp;
