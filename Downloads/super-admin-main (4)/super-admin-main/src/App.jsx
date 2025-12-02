// import React from "react";
// import AppRoutes from "./routes/AppRoutes";
// import { ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// function App() {
//   return (
//     <>
//       <AppRoutes />
//       <ToastContainer
//         position="top-right"
//         autoClose={5000}
//         hideProgressBar={false}
//         newestOnTop={false}
//         closeOnClick
//         rtl={false}
//         pauseOnFocusLoss
//         draggable
//         pauseOnHover
//       />
//     </>
//   );
// }

// export default App;
import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// 🚀 GLOBAL FETCH INTERCEPTOR - Catches ALL 401 errors EXCEPT login
const originalFetch = window.fetch;
window.fetch = async function (...args) {
  const url = args[0];

  // Skip interception for login URLs
  const isLoginUrl =
    typeof url === "string" &&
    (url.includes("/login") || url.includes("/super-admin"));

  const response = await originalFetch.apply(this, args);

  // Check for 401 status but skip login URLs
  if (response.status === 401 && !isLoginUrl) {
    console.log("🔐 401 Unauthorized detected - Logging out...");

    // Clear token
    localStorage.removeItem("token");

    // Redirect to login page
    window.location.href = "/login";
  }

  return response;
};

function App() {
  return (
    <>
      <AppRoutes />
     <ToastContainer
  position="top-right"
  autoClose={1000}   // 1 seconds
  hideProgressBar={false}
  newestOnTop={false}
  closeOnClick
  rtl={false}
  pauseOnFocusLoss
  draggable
  pauseOnHover
/>

    </>
  );
}

export default App;
