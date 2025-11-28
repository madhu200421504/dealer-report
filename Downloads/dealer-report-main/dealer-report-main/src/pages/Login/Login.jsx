import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { Eye, EyeOff } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  // Login data state
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
    otp: null,
    confirmPassword: "",
    newPwd: "",
  });

  const [verifyData, setVerifyData] = useState({
    email: "",
  });

  // UI state
  const [currentStep, setCurrentStep] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const API_BASE_URL = "https://dev.smartassistapp.in/api/";

  // Input focus handlers
  const addClass = (event) => {
    const parent = event.target.parentNode?.parentNode;
    if (parent) {
      parent.classList.add("focus");
    }
  };

  const removeClass = (event) => {
    const parent = event.target.parentNode?.parentNode;
    if (parent && event.target.value === "") {
      parent.classList.remove("focus");
    }
  };

  useEffect(() => {
    // Add event listeners to inputs
    inputRefs.current.forEach((input) => {
      if (input) {
        input.addEventListener("focus", addClass);
        input.addEventListener("blur", removeClass);
      }
    });

    return () => {
      // Cleanup
      inputRefs.current.forEach((input) => {
        if (input) {
          input.removeEventListener("focus", addClass);
          input.removeEventListener("blur", removeClass);
        }
      });
    };
  }, []);

  // Countdown timer
  useEffect(() => {
    let interval;
    if (countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [countdown]);

  // Navigation methods
  const showVerifyEmail = () => {
    setCurrentStep("verifyEmail");
    resetFormExceptEmail();
    // Clear passwords when going to verify email
    setLoginData((prev) => ({
      ...prev,
      password: "",
      newPwd: "",
      confirmPassword: "",
    }));
  };

  const showVerifyOtp = () => {
    setCurrentStep("verifyOtp");
  };

  // Add this with your other validation methods
  const isValidPassword = (password) => {
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  };

  // Update your validateNewPassword function to use this
  const validateNewPassword = () => {
    if (!loginData.newPwd || !loginData.confirmPassword) {
      toast.error("Please enter both passwords");
      return false;
    }
    if (!isValidPassword(loginData.newPwd)) {
      toast.error(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character"
      );
      return false;
    }
    if (loginData.newPwd !== loginData.confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }
    return true;
  };

  const showNewPasswordStep = () => {
    setCurrentStep("newPassword");
  };

  const backToLogin = () => {
    setCurrentStep("login");
    resetForm();
    setVerifyData({ email: "" }); // Clear verify data too
    setCountdown(0);
  };

  const resetForm = () => {
    setLoginData({
      email: "",
      newPwd: "",
      otp: null,
      confirmPassword: "",
      password: "",
    });
    setVerifyData({
      email: "",
    });
  };

  const resetFormExceptEmail = () => {
    const email = loginData.email;
    resetForm();
    setLoginData((prev) => ({ ...prev, email }));
  };

  // Validation methods
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateLoginInput = () => {
    if (!loginData.email || !loginData.password) {
      toast.error("Please enter valid email and password");
      return false;
    }
    if (!isValidEmail(loginData.email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    return true;
  };

  // Login handler
  // const onLogin = async (e) => {
  //   e?.preventDefault();
  //   if (!validateLoginInput()) return;

  //   // Clear old login info
  //   localStorage.clear();

  //   try {
  //     const response = await axios.post(
  //       `${API_BASE_URL}login/GM`,
  //       {
  //         email: loginData.email,
  //         password: loginData.password,
  //       },
  //       {
  //         headers: { "Content-Type": "application/json" },
  //         timeout: 10000, // 10 seconds timeout
  //       }
  //     );

  //     if (
  //       response.data.status === 200 &&
  //       response.data.data?.token &&
  //       response.data.data?.user
  //     ) {
  //       handleLoginSuccess(response.data);
  //     } else {
  //       toast.error(response.data.message || "Invalid credentials");
  //       setIsLoading(false);
  //     }
  //   } catch (err) {
  //     setIsLoading(false);

  //     // Better error handling
  //     if (err.code === "NETWORK_ERROR" || err.code === "ECONNABORTED") {
  //       toast.error(
  //         "Network error: Please check your internet connection and try again."
  //       );
  //     } else if (err.response?.status === 401) {
  //       toast.error("Invalid email or password. Please try again.");
  //     } else if (err.response?.status >= 500) {
  //       toast.error("Server error. Please try again later.");
  //     } else {
  //       const msg =
  //         err.response?.data?.message ||
  //         err.message ||
  //         "Unable to connect to server";
  //       toast.error(msg);
  //     }
  //   }
  // };
  const onLogin = async (e) => {
    e?.preventDefault();
    if (!validateLoginInput()) return;

    // Clear old login info
    localStorage.clear();

    try {
      const response = await axios.post(
        `${API_BASE_URL}login/GM`,
        {
          email: loginData.email,
          password: loginData.password,
        },
        {
          headers: { "Content-Type": "application/json" },
          timeout: 10000, // 10 seconds timeout
        }
      );

      if (
        response.data.status === 200 &&
        response.data.data?.token &&
        response.data.data?.user
      ) {
        handleLoginSuccess(response.data);
      } else {
        // Use backend message first, fallback to frontend only if backend message doesn't exist
        const errorMessage = response.data.message || "Invalid credentials";
        toast.error(errorMessage);
        setIsLoading(false);
      }
    } catch (err) {
      setIsLoading(false);

      // Better error handling - always try to get backend message first
      let errorMessage = "An unexpected error occurred";

      if (err.response?.data?.message) {
        // Primary: Use backend error message
        errorMessage = err.response.data.message;
      } else if (err.code === "NETWORK_ERROR" || err.code === "ECONNABORTED") {
        // Secondary: Network errors (frontend fallback)
        errorMessage =
          "Network error: Please check your internet connection and try again.";
      } else if (err.response?.status === 401) {
        // If backend doesn't provide message for 401, use generic
        errorMessage = "Invalid email or password. Please try again.";
      } else if (err.response?.status >= 500) {
        errorMessage = "Server error. Please try again later.";
      } else if (err.message) {
        // Tertiary: Use axios/network error message
        errorMessage = err.message;
      }

      toast.error(errorMessage);
    }
  };
  const handleLoginSuccess = (response) => {
    const token = response.data.token;
    let user = response.data.user || response.data.userContext;
    let userType = response.data.userRole;

    if (!userType && user) {
      userType = user.role === "DP" ? "GM" : "DEALER";
    }

    // Prepare user data for auth context
    let userData = {};
    let finalRole = userType;

    if (userType === "GM" && user) {
      userData = {
        id: user.generalManager_id || user.id,
        name: user.name,
        email: user.email,
      };
      finalRole = "GM";
    } else if (userType === "CEO" && user) {
      userData = {
        id: user.dealerId || user.id,
        name: user.dealerName || user.name,
        email: user.email,
      };
      finalRole = "CEO";
    } else if (userType === "DEALER" && user) {
      userData = {
        id: user.dealerId || user.id,
        name: user.dealerName || user.name,
        email: user.email,
        gmId: user.createdByGM || user.generalManager_id || "",
      };
      finalRole = "DEALER";
    }

    // Call login function from auth context
    login(userData, token, finalRole);

    // Show success message
    toast.success(`Welcome back, ${userData.name}!`);

    // Navigate to dashboard or appropriate page
    if (finalRole === "GM") navigate("/gm/dashboard");
    else navigate("/dealer/dashboard");
  };

  // Verify email handler
  const onVerifyEmail = async (e) => {
    e?.preventDefault();
    if (!verifyData.email || !isValidEmail(verifyData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    // setIsLoading(true);

    const gmPayload = { email: verifyData.email };
    const dealerPayload = { dealer_email: verifyData.email };

    try {
      // Try GM API first
      await axios.post(
        `${API_BASE_URL}login/GM/forgot-pwd/verify-email`,
        gmPayload
      );
      setIsLoading(false);
      toast.success("OTP sent to your email");
      showVerifyOtp();
      setCountdown(60); // Start countdown
    } catch (gmError) {
      // If GM fails, try Dealer API
      try {
        await axios.post(
          `${API_BASE_URL}login/dealer/forgot-pwd/verify-email`,
          dealerPayload
        );
        setIsLoading(false);
        toast.success("OTP sent to your email");
        showVerifyOtp();
        setCountdown(60); // Start countdown
      } catch (dealerError) {
        setIsLoading(false);
        const errorMessage =
          dealerError.response?.data?.message || "An error occurred";
        toast.error(errorMessage);
      }
    }
  };

  // Verify OTP handler
  const onVerifyOtp = async (e) => {
    e?.preventDefault();
    if (loginData.otp === null || isNaN(Number(loginData.otp))) {
      toast.error("Please enter a valid OTP");
      return;
    }

    const gmPayload = {
      otp: Number(loginData.otp),
      email: verifyData.email,
    };

    const dealerPayload = {
      otp: Number(loginData.otp),
      dealer_email: verifyData.email,
    };

    // setIsLoading(true);

    try {
      // Try GM API first
      await axios.post(
        `${API_BASE_URL}login/GM/forgot-pwd/verify-otp`,
        gmPayload
      );
      setIsLoading(false);
      toast.success("OTP verified successfully");
      showNewPasswordStep();
    } catch (gmError) {
      // If GM fails, try Dealer API
      try {
        await axios.post(
          `${API_BASE_URL}login/dealer/forgot-pwd/verify-otp`,
          dealerPayload
        );
        setIsLoading(false);
        toast.success("OTP verified successfully");
        showNewPasswordStep();
      } catch (dealerError) {
        setIsLoading(false);
        toast.error("Entered OTP is invalid");
      }
    }
  };

  // OTP input handler
  const onOtpInput = (e) => {
    const numericValue = e.target.value.replace(/[^0-9]/g, "");
    setLoginData((prev) => ({
      ...prev,
      otp: numericValue ? Number(numericValue) : 0,
    }));
    e.target.value = numericValue;
  };

  // Set new password handler
  const onSetNewPassword = async (e) => {
    e.preventDefault();
    if (!validateNewPassword()) return;

    const gmPayload = {
      email: verifyData.email,
      newPwd: loginData.newPwd,
      confirmPwd: loginData.confirmPassword,
    };

    const dealerPayload = {
      dealer_email: verifyData.email,
      newPwd: loginData.newPwd,
      confirmPwd: loginData.confirmPassword,
    };

    // setIsLoading(true);

    try {
      // Try GM API first
      await axios.put(`${API_BASE_URL}login/GM/forgot-pwd/new-pwd`, gmPayload);
      setIsLoading(false);
      toast.success("Password reset successfully");
      backToLogin();
    } catch (gmError) {
      // If GM fails, try Dealer API
      try {
        await axios.put(
          `${API_BASE_URL}login/dealer/forgot-pwd/new-pwd`,
          dealerPayload
        );
        setIsLoading(false);
        toast.success("Password reset successfully");
        backToLogin();
      } catch (dealerError) {
        setIsLoading(false);
        if (dealerError.response?.status === 400) {
          toast.error("Invalid request. Please check your inputs.");
        } else if (dealerError.response?.status === 404) {
          toast.error("User not found");
        } else {
          const errorMessage =
            dealerError.response?.data?.error || "An error occurred";
          toast.error(errorMessage);
        }
      }
    }
  };

  // Update form data
  const updateLoginData = (field, value) => {
    setLoginData((prev) => ({ ...prev, [field]: value }));
  };

  const updateVerifyData = (field, value) => {
    setVerifyData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="w-full min-h-screen flex items-center justify-center p-4 fixed inset-0 overflow-auto bg-gray-50">
      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {isLoading && (
        <div className="fixed inset-0 bg-gray-50 bg-opacity-80 flex items-center justify-center z-50">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
        </div>
      )}

      <div className="w-full max-w-xs my-auto">
        {/* Login Form */}
        {currentStep === "login" && (
          <form onSubmit={onLogin}>
            {/* Hidden dummy fields to trick browser autofill */}
            <input
              style={{ display: "none" }}
              type="text"
              name="username"
              autoComplete="username"
            />
            <input
              style={{ display: "none" }}
              type="password"
              name="password"
              autoComplete="current-password"
              maxLength={20}
            />

            <img
              src="logo.svg"
              alt="Logo"
              className="w-[100px] h-[80px] mx-auto mb-4"
            />
            <h2 className="text-[#222fb9] text-lg font-medium text-center mb-6">
              Login to Smart Assist
            </h2>

            {/* Email Input */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2 text-left">
                Email
              </label>
              <input
                ref={(el) => (inputRefs.current[0] = el)}
                value={loginData.email}
                onChange={(e) => updateLoginData("email", e.target.value)}
                type="email"
                name="login-email"
                autoComplete="email"
                required
                placeholder="Enter Email ID"
                className="w-full px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
              />
            </div>

            {/* Password Input */}
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-medium mb-2 text-left">
                Password
              </label>
              <div className="relative">
                <input
                  id="loginPasswordInput"
                  ref={(el) => (inputRefs.current[1] = el)}
                  value={loginData.password}
                  onChange={(e) => updateLoginData("password", e.target.value)}
                  type={showPassword ? "text" : "password"}
                  name="login-password"
                  autoComplete="new-password"
                  required
                  maxLength={20}
                  placeholder="Enter Password"
                  className="w-full px-4 py-3 sm:py-3.5 pr-12 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none transition-colors duration-200"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#222fb9] text-white font-semibold rounded-lg hover:bg-[#1a237e] transition-all duration-300 shadow mb-4"
            >
              LOGIN
            </button>

            <div className="text-center space-y-2">
              <a
                href="javascript:void(0)"
                className="text-xs text-gray-600 block hover:text-[#222fb9] transition-colors"
                onClick={showVerifyEmail}
              >
                Forgot Password?{" "}
                <span className="text-[#222fb9] underline">Reset Password</span>
              </a>
              <a
                href="javascript:void(0)"
                className="text-xs text-gray-600 block hover:text-[#222fb9] transition-colors"
                onClick={showVerifyEmail}
              >
                First time logging in?{" "}
                <span className="text-[#222fb9] underline">Verify OTP</span>
              </a>
            </div>
          </form>
        )}

        {/* Verify Email Form */}
        {currentStep === "verifyEmail" && (
          <form onSubmit={onVerifyEmail}>
            <div className="flex justify-center">
              <img src="logo.svg" alt="Logo" className="w-[100px] h-[80px]" />
            </div>

            <h2 className="text-[#222fb9] text-lg font-medium text-center mt-4 mb-4">
              Verify Email
            </h2>

            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-normal mb-2 text-left">
                Verify Email
              </label>
              <div className="relative">
                <input
                  ref={(el) => (inputRefs.current[2] = el)}
                  value={verifyData.email}
                  onChange={(e) => updateVerifyData("email", e.target.value)}
                  name="dealer_email"
                  type="email"
                  required
                  placeholder="Enter Email"
                  className="w-full px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
                />
              </div>
            </div>

            <div className="flex justify-between w-full mb-4">
              <a
                href="javascript:void(0)"
                className="text-gray-500 text-sm hover:text-[#3b86e9] transition-colors text-right block w-full"
                onClick={backToLogin}
              >
                Back to Login
              </a>
            </div>

            <input
              type="submit"
              className="w-full py-2.5 bg-[#222fb9] text-white font-semibold rounded-lg hover:bg-[#1e2999] transition-all duration-300 shadow cursor-pointer"
              value="Send OTP"
            />
          </form>
        )}

        {/* Verify OTP Form */}
        {currentStep === "verifyOtp" && (
          <form onSubmit={onVerifyOtp}>
            <div className="flex justify-center">
              <img src="logo.svg" alt="Logo" className="w-[100px] h-[80px]" />
            </div>

            <h2 className="text-[#222fb9] text-lg font-medium text-center mt-4 mb-4">
              Verify OTP
            </h2>

            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-normal mb-2 text-left">
                OTP
              </label>
              <div className="relative">
                <input
                  ref={(el) => (inputRefs.current[3] = el)}
                  onInput={onOtpInput}
                  type="text"
                  value={loginData.otp || ""}
                  name="otp"
                  required
                  placeholder="Enter OTP"
                  className="w-full px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-2 items-end w-full mb-4">
              <a
                className="text-gray-500 text-sm hover:text-[#3b86e9] transition-colors cursor-pointer text-right"
                onClick={backToLogin}
              >
                Back to Login
              </a>

              <a
                className={`text-sm transition-colors cursor-pointer text-right ${
                  countdown > 0
                    ? "text-gray-400 cursor-not-allowed"
                    : "text-[#3b86e9] hover:text-[#222fb9] hover:underline"
                }`}
                onClick={countdown > 0 ? undefined : onVerifyEmail}
              >
                {countdown > 0 ? `Resend OTP in ${countdown}s` : "Resend OTP"}
              </a>
            </div>

            <input
              type="submit"
              className="w-full py-2.5 bg-[#222fb9] text-white font-semibold rounded-lg hover:bg-[#1e2999] transition-all duration-300 shadow cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              value="Verify OTP"
              disabled={!loginData.otp}
            />
          </form>
        )}

        {/* New Password Form */}
        {currentStep === "newPassword" && (
          <form onSubmit={onSetNewPassword}>
            <div className="flex justify-center">
              <img src="logo.svg" alt="Logo" className="w-[100px] h-[80px]" />
            </div>

            <h2 className="text-[#222fb9] text-lg font-medium text-center mt-4 mb-4">
              Set New Password
            </h2>

            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-normal mb-2 text-left">
                New Password
              </label>
              <div className="relative">
                <input
                  id="newPasswordInput"
                  ref={(el) => (inputRefs.current[4] = el)}
                  value={loginData.newPwd}
                  onChange={(e) => updateLoginData("newPwd", e.target.value)}
                  name="password"
                  type={showNewPassword ? "text" : "password"}
                  required
                  placeholder="Enter New Password"
                  className="w-full px-4 py-3 sm:py-3.5 pr-12 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showNewPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-normal mb-2 text-left">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPasswordInput"
                  ref={(el) => (inputRefs.current[5] = el)}
                  value={loginData.confirmPassword}
                  onChange={(e) =>
                    updateLoginData("confirmPassword", e.target.value)
                  }
                  name="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Enter Confirm Password"
                  className="w-full px-4 py-3 sm:py-3.5 pr-12 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showConfirmPassword ? (
                    <Eye size={16} />
                  ) : (
                    <EyeOff size={16} />
                  )}
                </button>
              </div>
              {/* Show password mismatch error below confirm password field */}
              {loginData.confirmPassword &&
                loginData.newPwd &&
                loginData.newPwd !== loginData.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    Passwords do not match
                  </p>
                )}
            </div>

            <div className="flex justify-end w-full mb-4">
              <a
                className="text-gray-500 text-sm hover:text-[#3b86e9] transition-colors cursor-pointer text-right"
                onClick={backToLogin}
              >
                Back to Login
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#222fb9] text-white font-semibold rounded-lg hover:bg-[#1e2999] transition-all duration-300 shadow cursor-pointer"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
