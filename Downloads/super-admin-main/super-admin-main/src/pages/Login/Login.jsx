// Login.jsx
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import LoginScreen from "./LoginScreen";
import VerifyEmailScreen from "./VerifyEmailScreen";
import VerifyOtpScreen from "./VerifyOtpScreen";
import ResetPasswordScreen from "./ResetPasswordScreen";

const Login = () => {
  const [emailTxt, setEmailTxt] = useState("");
  const [passwordTxt, setPasswordTxt] = useState("");
  const [confirmPasswordTxt, setConfirmPasswordTxt] = useState("");
  const [otpTxt, setOtpTxt] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const [currentScreen, setCurrentScreen] = useState("login");
  const [signInText, setSignInText] = useState("LOGIN");
  const [countdown, setCountdown] = useState(0);
  const [loginPageType, setLoginPageType] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const API_BASE_URL = "https://api.smartassistapp.in/api/";

  useEffect(() => {
    setCurrentScreen("login");
    const pageType = localStorage.getItem("login_page_type");
    setLoginPageType(pageType);
  }, []);

  const validateEmail = (email) => {
    const reg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return reg.test(email);
  };

  const validateNewPassword = () => {
    if (!passwordTxt || !confirmPasswordTxt) {
      toast.error("Please enter both passwords");
      return false;
    }

    if (passwordTxt !== confirmPasswordTxt) {
      toast.error("Passwords do not match");
      return false;
    }

    const strongPwdRegex = " ";
    if (!strongPwdRegex.test(passwordTxt)) {
      toast.error(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character"
      );
      return false;
    }

    return true;
  };

  const navigateToScreen = (screen) => {
    setCurrentScreen(screen);
    if (screen === "login") {
      setPasswordTxt("");
      setConfirmPasswordTxt("");
      setOtpTxt("");
      setCountdown(0);
      setIsLoading(false);
    }
  };

  // Verify Email - Send OTP
  const forgotPasswordSubmit = async () => {
    if (!validateEmail(emailTxt)) {
      toast.error("Please enter a valid email address");
      return false;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}login/s-admin/forgot-pwd/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify({ email: emailTxt }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("OTP sent to your email");
        setCurrentScreen("verifyOtp");
        setCountdown(5 * 60);
      } else {
        toast.error(result.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("Verify email error:", error);
      toast.error("An error occurred while sending OTP");
    }
  };

  // Verify OTP
  const verifyOtpSubmit = async () => {
    if (!otpTxt || isNaN(Number(otpTxt))) {
      toast.error("Please enter a valid OTP");
      return;
    }

    const otpPayload = {
      otp: Number(otpTxt),
      email: emailTxt,
    };

    try {
      const response = await fetch(
        `${API_BASE_URL}login/s-admin/forgot-pwd/verify-otp`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify(otpPayload),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("OTP verified successfully");
        setCurrentScreen("resetPassword");
      } else {
        toast.error(result.message || "Invalid OTP");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      toast.error("Entered OTP is invalid");
    }
  };

  // Reset Password
  const resetPasswordSub = async () => {
    if (!validateNewPassword()) {
      return;
    }

    setIsLoading(true);

    const resetPasswordData = {
      email: emailTxt,
      newPwd: passwordTxt,
      confirmPwd: confirmPasswordTxt,
    };

    try {
      const response = await fetch(
        `${API_BASE_URL}login/s-admin/forgot-pwd/new-pwd`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify(resetPasswordData),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("Password reset successfully");
        navigateToScreen("login");
      } else {
        toast.error(result.message || "Failed to reset password");
      }
    } catch (error) {
      console.error("Password reset error:", error);
      toast.error("An error occurred while resetting password");
    } finally {
      setIsLoading(false);
    }
  };

  // Resend OTP
  const resendOtp = async () => {
    if (!validateEmail(emailTxt)) {
      toast.error("Please enter a valid email address");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}login/s-admin/forgot-pwd/verify-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify({ email: emailTxt }),
        }
      );

      const result = await response.json();

      if (response.ok) {
        toast.success("OTP resent to your email");
        setCountdown(5 * 60);
      } else {
        toast.error(result.message || "Failed to resend OTP");
      }
    } catch (error) {
      console.error("Resend OTP error:", error);
      toast.error("An error occurred while resending OTP");
    }
  };

  // Countdown effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [countdown]);

  // OTP input handler
  const onOtpInput = (e) => {
    const numericValue = e.target.value.replace(/[^0-9]/g, "");
    setOtpTxt(numericValue);
  };

  // Login function
  // Login function
  const signIn = async () => {
    if (!emailTxt || !passwordTxt) {
      toast.error("Please enter email and password");
      return;
    }

    if (!validateEmail(emailTxt)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setSignInText("Logging in...");
    setIsLoading(true);

    try {
      const response = await fetch(
        "https://api.smartassistapp.in/api/login/super-admin",
        {
          method: "POST",
          headers: {
            accept: "application/json",
            Authorization: "ffgyh",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: emailTxt,
            password: passwordTxt,
          }),
        }
      );

      const result = await response.json();

      if (response.ok && result.data?.token) {
        localStorage.setItem("token", result.data.token);
        navigate("/Admin/dashboard", { replace: true });
        toast.success("Login Successful");
      } else {
        // Show specific error message from API or generic message
        const errorMessage = result.message || "Invalid email or password";
        toast.error(errorMessage);
        setSignInText("LOGIN");
      }
    } catch (error) {
      console.error("Login error:", error);
      setSignInText("LOGIN");
      toast.error("Something went wrong! Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "login":
        return (
          <LoginScreen
            emailTxt={emailTxt}
            setEmailTxt={setEmailTxt}
            passwordTxt={passwordTxt}
            setPasswordTxt={setPasswordTxt}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            signInText={signInText}
            signIn={signIn}
            navigateToScreen={navigateToScreen}
            isLoading={isLoading}
          />
        );
      case "forgotPassword":
        return (
          <VerifyEmailScreen
            emailTxt={emailTxt}
            setEmailTxt={setEmailTxt}
            navigateToScreen={navigateToScreen}
            forgotPasswordSubmit={forgotPasswordSubmit}
          />
        );
      case "verifyOtp":
        return (
          <VerifyOtpScreen
            emailTxt={emailTxt}
            otpTxt={otpTxt}
            setOtpTxt={setOtpTxt}
            onOtpInput={onOtpInput}
            countdown={countdown}
            navigateToScreen={navigateToScreen}
            verifyOtpSubmit={verifyOtpSubmit}
            resendOtp={resendOtp}
          />
        );
      case "resetPassword":
        return (
          <ResetPasswordScreen
            passwordTxt={passwordTxt}
            setPasswordTxt={setPasswordTxt}
            confirmPasswordTxt={confirmPasswordTxt}
            setConfirmPasswordTxt={setConfirmPasswordTxt}
            showPassword={showPassword}
            setShowPassword={setShowPassword}
            showPassword2={showPassword2}
            setShowPassword2={setShowPassword2}
            isLoading={isLoading}
            navigateToScreen={navigateToScreen}
            resetPasswordSub={resetPasswordSub}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 sm:p-6 scale-[0.9] origin-top">
      <div className="!w-[439px] max-w-sm sm:max-w-md md:max-w-lg p-4 sm:p-6 md:p-8 rounded-lg">
        <div className="flex justify-center mb-4 sm:mb-6 md:mb-8">
          <div className="text-4xl sm:text-5xl md:text-6xl font-bold text-black tracking-wider">
            <img
              src="logo.svg"
              alt="Logo"
              style={{ width: "120px", height: "100px" }}
              className="w-auto"
            />
          </div>
        </div>
        {renderScreen()}
      </div>
    </div>
  );
};

export default Login;
