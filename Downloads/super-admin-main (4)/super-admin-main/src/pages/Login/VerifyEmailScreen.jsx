import { Mail } from "lucide-react";

const VerifyEmailScreen = ({
  emailTxt, // from parent
  setEmailTxt, // from parent
  navigateToScreen,
  forgotPasswordSubmit,
}) => {
  return (
    <>
      {/* Title */}
      <h2 className="text-center text-xl sm:text-2xl text-[#3340d4] font-semibold mb-8 sm:mb-10 -mt-5">
        Verify Email
      </h2>

      {/* Input Field */}
      <div className="space-y-5 sm:space-y-6 -mt-2.5">
        <div className="relative">
          <Mail
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3340d4]"
            size={20}
          />
          <input
            type="email"
            value={emailTxt}
            onChange={(e) => setEmailTxt(e.target.value)}
            placeholder="Enter Email ID"
            className="w-full pl-12 px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
          />
        </div>

        {/* Back to Login aligned right */}
        <div className="flex justify-end text-xs sm:text-sm">
          <button
            onClick={() => navigateToScreen("login")}
            className="text-[#3340d4] font-medium hover:underline focus:outline-none"
          >
            Back to Login
          </button>
        </div>

        {/* Send OTP Button */}
        <div className="pt-2 sm:pt-3">
          <button
            onClick={forgotPasswordSubmit} // call parent function directly
            disabled={!emailTxt}
            className="w-full bg-[#3340d4] text-white py-3 sm:py-3.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#2630a8] transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Send OTP
          </button>
        </div>
      </div>
    </>
  );
};

export default VerifyEmailScreen;
