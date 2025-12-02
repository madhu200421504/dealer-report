import { Key } from "lucide-react";

const VerifyOtpScreen = ({
  emailTxt,
  otpTxt,
  setOtpTxt,
  onOtpInput,
  countdown,
  navigateToScreen,
  verifyOtpSubmit,
  resendOtp,
}) => {
  return (
    <>
      {/* Title */}
      <h2 className="text-center text-xl sm:text-2xl text-[#3340d4] font-semibold mb-8 sm:mb-10 -mt-5">
        Verify OTP
      </h2>

      {/* Countdown
      {countdown > 0 && (
        <div className="text-center text-sm sm:text-base mb-4 text-gray-600">
          Time remaining: {Math.floor(countdown / 60)}:
          {(countdown % 60).toString().padStart(2, "0")}
        </div>
      )} */}

      {/* OTP Input and Buttons */}
      <div className="space-y-5 sm:space-y-6 -mt-2.5">
        {/* OTP Field */}
        <div className="relative">
          <Key
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#3340d4]"
            size={20}
          />
          <input
            type="text"
            value={otpTxt}
            onChange={onOtpInput}
            placeholder="Enter OTP"
            maxLength={6}
            className="w-full pl-12 px-4 py-3 sm:py-3.5 text-sm sm:text-base text-gray-700 placeholder-gray-400 bg-gray-50 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3340d4] focus:bg-white transition-all"
          />
        </div>

        {/* Back / Resend Links */}
        <div className="flex justify-end text-xs sm:text-sm">
          <div className="flex flex-col space-y-1 items-end">
            {/* Back button */}
            <button
              onClick={() => navigateToScreen("login")}
              className="text-[#3340d4] font-medium hover:underline focus:outline-none"
            >
              Back to Login
            </button>

            {/* Resend OTP — DISABLED UNTIL TIMER ENDS */}
            {countdown > 0 ? (
              <span className="text-gray-400 cursor-not-allowed">
                Resend OTP {Math.floor(countdown / 60)}:
                {(countdown % 60).toString().padStart(2, "0")}
              </span>
            ) : (
              <button
                onClick={resendOtp}
                className="text-[#3340d4] font-medium hover:underline focus:outline-none"
              >
                Resend OTP
              </button>
            )}
          </div>
        </div>

        {/* Verify OTP Button */}
        <div className="pt-2 sm:pt-3">
          <button
            onClick={verifyOtpSubmit}
            disabled={!otpTxt}
            className="w-full bg-[#3340d4] text-white py-3 sm:py-3.5 rounded-lg text-sm sm:text-base font-semibold hover:bg-[#2630a8] transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Verify OTP
          </button>
        </div>
      </div>
    </>
  );
};

export default VerifyOtpScreen;
