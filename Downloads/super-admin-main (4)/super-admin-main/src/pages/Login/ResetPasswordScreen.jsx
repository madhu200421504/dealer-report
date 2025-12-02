import { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const ResetPasswordScreen = ({
  passwordTxt,
  setPasswordTxt,
  confirmPasswordTxt,
  setConfirmPasswordTxt,
  showPassword,
  setShowPassword,
  showPassword2,
  setShowPassword2,
  isLoading,
  navigateToScreen,
  resetPasswordSub,
  validateNewPassword,
}) => {
  const handleResetPassword = () => {
    console.log("Reset button clicked");

    // First check if passwords match (basic validation)
    if (passwordTxt !== confirmPasswordTxt) {
      toast.error("Passwords do not match!", {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }

    // Validate password strength
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

    if (!passwordRegex.test(passwordTxt)) {
      toast.error(
        "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
        {
          position: "top-right",
          autoClose: 4000,
        }
      );
      return;
    }

    // If validateNewPassword exists, call it and check return value
    if (validateNewPassword) {
      const isValid = validateNewPassword();
      console.log("Password validation result:", isValid);

      if (isValid === false) {
        return; // Stop if validation fails
      }
    }

    // If validation passes, call the reset function
    resetPasswordSub(passwordTxt, confirmPasswordTxt);
  };

  return (
    <>
      {/* Title */}
      <h2 className="text-center text-xl sm:text-2xl text-[#3340d4] font-semibold mb-8 sm:mb-10 -mt-5">
        Set New Password
      </h2>

      {/* Input Fields */}
      <div className="space-y-5 sm:space-y-6 -mt-2.5">
        {/* New Password */}
        <div className="relative">
          <Lock
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3340d4]"
            size={20}
          />
          <input
            type={showPassword ? "text" : "password"}
            value={passwordTxt}
            onChange={(e) => setPasswordTxt(e.target.value)}
            placeholder="Enter New Password"
            className="w-full pl-12 px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3340d4] hover:text-[#2630a8] focus:outline-none z-10"
          >
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>

        {/* Confirm Password */}
        <div className="relative">
          <Lock
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3340d4]"
            size={20}
          />
          <input
            type={showPassword2 ? "text" : "password"}
            value={confirmPasswordTxt}
            onChange={(e) => setConfirmPasswordTxt(e.target.value)}
            placeholder="Confirm Password"
            className="w-full pl-12 px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword2(!showPassword2)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3340d4] hover:text-[#2630a8] focus:outline-none z-10"
          >
            {showPassword2 ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>

        {/* Password validation requirements - Optional visual guide */}
        {/* <div className="text-xs text-gray-600 p-3 bg-gray-50 rounded-lg">
          <p className="font-medium mb-1">Password must contain:</p>
          <ul className="list-disc list-inside space-y-1">
            <li className={passwordTxt.length >= 8 ? "text-green-600" : ""}>
              At least 8 characters
            </li>
            <li
              className={
                /(?=.*[a-z])/.test(passwordTxt) ? "text-green-600" : ""
              }
            >
              One lowercase letter
            </li>
            <li
              className={
                /(?=.*[A-Z])/.test(passwordTxt) ? "text-green-600" : ""
              }
            >
              One uppercase letter
            </li>
            <li
              className={/(?=.*\d)/.test(passwordTxt) ? "text-green-600" : ""}
            >
              One number
            </li>
            <li
              className={
                /(?=.*[@$!%*?&#])/.test(passwordTxt) ? "text-green-600" : ""
              }
            >
              One special character (@$!%*?&#)
            </li>
          </ul>
        </div> */}

        {/* Back to Login */}
        <div className="flex justify-end text-xs sm:text-sm">
          <button
            onClick={() => navigateToScreen("login")}
            className="text-[#3340d4] font-medium hover:underline focus:outline-none"
          >
            Back to Login
          </button>
        </div>

        {/* Reset Password Button */}
        <div className="pt-2 sm:pt-3">
          <button
            onClick={handleResetPassword}
            disabled={
              !passwordTxt || !confirmPasswordTxt || isLoading
              // REMOVED: passwordTxt !== confirmPasswordTxt - so button is clickable even when passwords don't match
            }
            className="w-full bg-[#3340d4] text-white py-3 sm:py-3.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#2630a8] transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>
        </div>
      </div>
    </>
  );
};

export default ResetPasswordScreen;
