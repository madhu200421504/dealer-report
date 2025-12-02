// // src/pages/Dashboard/DashboardPage.jsx
// import React, { useState, useRef, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { User, LogOut, LayoutDashboard, TrendingUp, AlertTriangle, MessageSquare } from "lucide-react";
// import IssuesDash from "./IssuesDash";
// import FeedbackPage from "./FeedbackPage";
// import Dashboard from "../../components/MainDashboard";
// import TrendChart from "../../components/MainTrendChart/TrendChart";

// const DashboardPage = () => {
//   const [activeTab, setActiveTab] = useState("dashboard");
//   const [userDropdownOpen, setUserDropdownOpen] = useState(false);
//   const [showLogoutModal, setShowLogoutModal] = useState(false);
//   const dropdownRef = useRef(null);
//   const navigate = useNavigate();

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
//         setUserDropdownOpen(false);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     setShowLogoutModal(true);
//     setUserDropdownOpen(false);
//   };

//   const confirmLogout = () => {
//     // Add your logout logic here
//     console.log("Logging out...");
//     setShowLogoutModal(false);
//     navigate("/login");
//   };

//   // Tab configuration for consistent styling and icons
//   const tabs = [
//     { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
//     { id: "trends", label: "Trend Chart", icon: TrendingUp },
//     { id: "issues", label: "Issues", icon: AlertTriangle },
//     { id: "feedbacks", label: "Feedbacks", icon: MessageSquare },
//   ];

//   // Render active tab content
//   const renderTabContent = () => {
//     switch (activeTab) {
//       case "dashboard":
//         return <Dashboard />;
//       case "trends":
//         return <TrendChart />;
//       case "issues":
//         return <IssuesDash />;
//       case "feedbacks":
//         return <FeedbackPage />;
//       default:
//         return <Dashboard />;
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Header */}
//       <header className="bg-white border-b border-gray-200 top-0 z-40">
//         <div className="max-w-7xl mx-auto px-6 py-3">
//           {/* Single Horizontal Row */}
//           <div className="flex items-center justify-between gap-4">
//             {/* Left Side - Title */}
//             <div className="flex-shrink-0">
//               <h1 className="text-lg font-bold text-gray-900 tracking-tight">
//                 SA - Admin Dashboard
//               </h1>
//               <p className="text-xs text-gray-600 mt-0.5">
//                 Monitor system performance
//               </p>
//             </div>

//             {/* Center - Navigation Tabs */}
//             <nav className="inline-flex rounded-full p-1 mx-auto">
//               {tabs.map((tab) => {
//                 const IconComponent = tab.icon;
//                 return (
//                   <button
//                     key={tab.id}
//                     onClick={() => setActiveTab(tab.id)}
//                     className={`flex items-center gap-2 px-4 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
//                       activeTab === tab.id
//                         ? "bg-[#222fb9] text-white shadow-sm"
//                         : "text-gray-700 hover:bg-white hover:text-[#222fb9]"
//                     }`}
//                   >
//                     <IconComponent className="w-3 h-3" />
//                     {tab.label}
//                   </button>
//                 );
//               })}
//             </nav>

//             {/* Right Side - User Dropdown */}
//             <div className="relative flex-shrink-0" ref={dropdownRef}>
//               <button
//                 onClick={() => setUserDropdownOpen(!userDropdownOpen)}
//                 className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-300 bg-white hover:border-[#222fb9] transition-colors"
//               >
//                 <User className="w-4 h-4 text-gray-600" />
//               </button>

//               {userDropdownOpen && (
//                 <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
//                   <button
//                     onClick={handleLogout}
//                     className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50 transition-colors"
//                   >
//                     <LogOut className="w-3 h-3" />
//                     Logout
//                   </button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* Main Content */}
//       <main className="flex-1">
//         <div className="py-1">
//           {renderTabContent()}
//         </div>
//       </main>

//       {/* Logout Confirmation Modal */}
//       {showLogoutModal && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl p-5 max-w-xs w-full shadow-2xl">
//             <h3 className="text-base font-semibold text-gray-900 mb-1">
//               Confirm Logout
//             </h3>
//             <p className="text-xs text-gray-600 mb-4">
//               Are you sure you want to logout from your account?
//             </p>
//             <div className="flex gap-2 justify-end">
//               <button
//                 onClick={() => setShowLogoutModal(false)}
//                 className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={confirmLogout}
//                 className="px-3 py-1.5 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
//               >
//                 Logout
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DashboardPage;