import { useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";

const LoginScreen = ({
  emailTxt,
  setEmailTxt,
  passwordTxt,
  setPasswordTxt,
  showPassword,
  setShowPassword,
  signInText,
  signIn,
  isLoading,
  navigateToScreen,
}) => {
  // ✅ Clear email and password when component mounts
  useEffect(() => {
    setEmailTxt("");
    setPasswordTxt("");
  }, [setEmailTxt, setPasswordTxt]); // dependencies to avoid warnings

  // ✅ Handle form submit (Enter key or button click)
  const handleSubmit = (e) => {
    e.preventDefault(); // prevent page reload
    signIn(); // call your sign-in function
  };

  return (
    <>
      <h2 className="text-center text-xl sm:text-2xl text-[#3340d4] font-semibold mb-8 sm:mb-10 -mt-5">
        Login to Smart Assist
      </h2>

      {/* ✅ Wrap everything inside a form */}
      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 -mt-2.5">
        {/* Email Field */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-2">
            Email
          </label>
          <input
            type="email"
            value={emailTxt}
            onChange={(e) => setEmailTxt(e.target.value)}
            placeholder="Enter Email ID"
            className="w-full px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
            required
          />
        </div>

        {/* Password Field */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-2">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={passwordTxt}
              onChange={(e) => setPasswordTxt(e.target.value)}
              placeholder="Enter Password"
              className="w-full px-4 py-3 sm:py-3.5 pr-12 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-[#3340d4] hover:text-[#2630a8] focus:outline-none z-10"
            >
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          </div>
        </div>

        {/* Login Button */}
        <div className="pt-2 sm:pt-3">
          <button
            type="submit" // ✅ important for Enter key
            disabled={isLoading}
            className="w-full bg-[#3340d4] text-white py-3 sm:py-3.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#2630a8] transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {signInText}
          </button>
        </div>
      </form>

      {/* Footer Links */}
      <div className="mt-5 sm:mt-6 text-center space-y-2">
        <div className="text-xs sm:text-sm">
          <span className="text-gray-500">Forgot Password ? </span>
          <button
            onClick={() => navigateToScreen("forgotPassword")}
            className="text-[#3340d4] font-medium hover:underline focus:outline-none"
          >
            Reset Password
          </button>
        </div>
        <div className="text-xs sm:text-sm">
          <span className="text-gray-500">First time logging in ? </span>
          <button
            onClick={() => navigateToScreen("forgotPassword")} // ✅ go to Verify Email first
            className="text-[#3340d4] font-medium hover:underline focus:outline-none"
          >
            Verify OTP
          </button>
        </div>
      </div>
    </>
  );
};

export default LoginScreen;
