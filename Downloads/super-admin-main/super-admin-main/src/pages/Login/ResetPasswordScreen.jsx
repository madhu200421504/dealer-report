// components/ResetPasswordScreen.jsx
import { Lock, Eye, EyeOff } from "lucide-react";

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
  resetPasswordSub
}) => {
  return (
    <>
      <h2 className="text-center text-lg sm:text-xl md:text-2xl text-[#222fb9] font-medium mb-6 sm:mb-8 md:mb-10">
        Set New Password
      </h2>
      
      <div className="space-y-4 sm:space-y-5 md:space-y-6">
        <div className="relative">
          <Lock className="absolute left-3 top-3 text-[#222fb9]" size={16} />
          <input
            type={showPassword ? "text" : "password"}
            value={passwordTxt}
            onChange={(e) => setPasswordTxt(e.target.value)}
            placeholder="New Password"
            className="w-full pl-9 sm:pl-10 md:pl-12 pr-9 sm:pr-10 md:pr-12 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg text-gray-700 placeholder-gray-400 border-0 border-b border-gray-300 bg-transparent focus:outline-none focus:border-[#222fb9]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
        
        <div className="relative">
          <Lock className="absolute left-3 top-3 text-[#222fb9]" size={16} />
          <input
            type={showPassword2 ? "text" : "password"}
            value={confirmPasswordTxt}
            onChange={(e) => setConfirmPasswordTxt(e.target.value)}
            placeholder="Confirm Password"
            className="w-full pl-9 sm:pl-10 md:pl-12 pr-9 sm:pr-10 md:pr-12 py-2 sm:py-2.5 md:py-3 text-sm sm:text-base md:text-lg text-gray-700 placeholder-gray-400 border-0 border-b border-gray-300 bg-transparent focus:outline-none focus:border-[#222fb9]"
          />
          <button
            type="button"
            onClick={() => setShowPassword2(!showPassword2)}
            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 focus:outline-none"
          >
            {showPassword2 ? <Eye size={16} /> : <EyeOff size={16} />}
          </button>
        </div>
        
        {passwordTxt && confirmPasswordTxt && passwordTxt !== confirmPasswordTxt && (
          <div className="text-red-500 text-xs sm:text-sm">
            Passwords do not match!
          </div>
        )}
        
        <div className="text-xs sm:text-sm md:text-base">
          <button
            onClick={() => navigateToScreen("login")}
            className="text-[#222fb9] hover:underline focus:outline-none"
          >
            Back to Login
          </button>
        </div>
        
        <div className="pt-3 sm:pt-4 md:pt-5 flex justify-center">
          <button
            onClick={resetPasswordSub}
            disabled={!passwordTxt || !confirmPasswordTxt || passwordTxt !== confirmPasswordTxt || isLoading}
            className="px-16 bg-[#222fb9] text-white py-2.5 sm:py-3 md:py-3.5 rounded-full text-sm sm:text-base md:text-lg font-medium hover:bg-[#1a2490] transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <div className="px-16 animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Resetting...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default ResetPasswordScreen;