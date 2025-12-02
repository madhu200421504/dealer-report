// import React, { useState } from "react";
// import axios from "axios";

// const UserCallLogsSubTable = ({
//   dealer,
//   userCallLogs,
//   loadingUsers,
//   onGetSortedCallLogs,
//   onGetUserCalls, // ✅ ADD THIS PROP - function from parent to get filtered calls
//   selectedTimePeriod = "MTD",
//   selectedDataType = "both",
// }) => {
//   const [usersToShow, setUsersToShow] = useState(10);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [userDetails, setUserDetails] = useState(null);
//   const [loadingUserDetails, setLoadingUserDetails] = useState(false);

//   // ✅ FIXED: Handle all loading states properly
//   const isLoading = loadingUsers === true || loadingUsers === undefined;
//   const hasData = userCallLogs && userCallLogs.length > 0;

//   console.log("🔍 UserCallLogsSubTable Debug:", {
//     selectedDataType,
//     userCallLogs,
//     sampleUser: userCallLogs?.[0],
//   });

//   // ✅ FIXED: Fetch detailed call summary when user clicked
//   const onViewDetails = async (user) => {
//     setSelectedUser(user);
//     setLoadingUserDetails(true);
//     setUserDetails(null);

//     try {
//       const token = localStorage.getItem("token");
//       const type = selectedTimePeriod;

//       // ✅ IMPORTANT: Don't pass any filter to API - always get complete data
//       // The API will return both summaryEnquiry and summaryColdCalls
//       const url = `https://dev.smartassistapp.in/api/superAdmin/dashboard/NoSM?dealer_id=${
//         dealer.dealerId
//       }&user_id=${user.userId}&type=${type || "MTD"}`;

//       console.log("🔍 Fetching user details from:", url);

//       const response = await axios.get(url, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       console.log("📦 User details response:", response.data);

//       if (response.data?.status === true || response.data?.status === 200) {
//         setUserDetails(response.data.data);
//         console.log("✅ User details set:", response.data.data);
//       } else {
//         console.error("Failed to load user summary:", response.data);
//       }
//     } catch (error) {
//       console.error("❌ Error fetching user details:", error);
//     } finally {
//       setLoadingUserDetails(false);
//     }
//   };

//   const closePopup = () => {
//     setSelectedUser(null);
//     setUserDetails(null);
//   };

//   const loadMoreUsers = () => setUsersToShow((prev) => prev + 10);
//   const showLessUsers = () => setUsersToShow(10);

//   // Handle missing props
//   if (!dealer || !onGetSortedCallLogs) {
//     return (
//       <tr className="sub-row bg-blue-25">
//         <td colSpan={10} className="p-4 text-center text-gray-500">
//           Loading user data...
//         </td>
//       </tr>
//     );
//   }

//   // Show loading state
//   if (isLoading) {
//     return (
//       <tr className="sub-row bg-blue-25">
//         <td colSpan={10} className="p-4 text-center text-gray-500">
//           <div className="flex items-center justify-center gap-2">
//             <div className="spinner w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
//             <span className="text-sm">
//               Loading users for {dealer.dealerName}...
//             </span>
//           </div>
//         </td>
//       </tr>
//     );
//   }

//   // Show empty state
//   if (!hasData) {
//     return (
//       <tr className="sub-row bg-blue-25">
//         <td colSpan={10} className="p-4 text-center text-gray-500">
//           No user data available for {dealer.dealerName}
//         </td>
//       </tr>
//     );
//   }

//   const currentUsers = onGetSortedCallLogs(dealer.dealerId);
//   const displayedUsers = currentUsers.slice(0, usersToShow);
//   const totalUsers = currentUsers.length;
//   const hasMoreUsers = usersToShow < totalUsers;
//   const hasLessUsers = usersToShow > 10;

//   // ✅ FIXED: Get user calls based on selectedDataType (same logic as dealer table)
//   const getUserCalls = (user) => {
//     if (!user) return {};

//     if (selectedDataType === "enquiries") {
//       return user.enquiriesCalls || {};
//     }

//     if (selectedDataType === "coldcalls") {
//       return user.coldCalls || {};
//     }

//     if (selectedDataType === "combinedCalls") {
//       // ✅ Combine both if backend doesn’t send combinedCalls
//       if (user.combinedCalls) return user.combinedCalls;

//       const e = user.enquiriesCalls || {};
//       const c = user.coldCalls || {};

//       return {
//         totalCalls: (e.totalCalls || 0) + (c.totalCalls || 0),
//         outgoing: (e.outgoing || 0) + (c.outgoing || 0),
//         incoming: (e.incoming || 0) + (c.incoming || 0),
//         connected: (e.connected || 0) + (c.connected || 0),
//         declined: (e.declined || 0) + (c.declined || 0),
//         duration: (e.duration || 0) + (c.duration || 0),
//         avgConnected: (e.avgConnected || 0) + (c.avgConnected || 0),
//         callsAbove1Min: (e.callsAbove1Min || 0) + (c.callsAbove1Min || 0),
//       };
//     }

//     // Default
//     return user.calls || {};
//   };

//   // Choose correct dataset based on selectedDataType for popup
//   const getFilteredData = () => {
//     if (!userDetails) return null;

//     if (selectedDataType === "coldcalls") {
//       return userDetails.summaryColdCalls;
//     } else if (selectedDataType === "enquiries") {
//       return userDetails.summaryEnquiry;
//     } else if (selectedDataType === "combinedCalls") {
//       // ✅ Use new combined field if backend sends it,
//       // otherwise safely merge enquiry + coldcalls as fallback
//       if (userDetails.summaryCombinedCalls) {
//         return userDetails.summaryCombinedCalls;
//       } else {
//         const e = userDetails.summaryEnquiry || {};
//         const c = userDetails.summaryColdCalls || {};

//         // merge both safely
//         return {
//           totalCalls: (e.totalCalls || 0) + (c.totalCalls || 0),
//           connectedCalls: (e.connectedCalls || 0) + (c.connectedCalls || 0),
//           outgoing: (e.outgoing || 0) + (c.outgoing || 0),
//           incoming: (e.incoming || 0) + (c.incoming || 0),
//           rejected: (e.declined || 0) + (c.declined || 0),
//           missed: (e.missed || 0) + (c.missed || 0),
//           callsAbove1Min: (e.callsAbove1Min || 0) + (c.callsAbove1Min || 0),
//           totalUniqueClients:
//             (e.totalUniqueClients || 0) + (c.totalUniqueClients || 0),
//           totalDurationSec:
//             (e.totalDurationSec || 0) + (c.totalDurationSec || 0),
//         };
//       }
//     }

//     return userDetails.summaryEnquiry;
//   };

//   const summaryData = getFilteredData();

//   const getDataTypeDisplayName = () => {
//     if (selectedDataType === "coldcalls") return "Cold Calls";
//     if (selectedDataType === "enquiries") return "Enquiries";
//     if (selectedDataType === "combinedCalls") return "Combined Calls";
//     return "Calls";
//   };

//   // --- CSV Export Function ---
//   const exportUsersToCSV = (users) => {
//     if (!users || users.length === 0) return;

//     const headers = [
//       "User",
//       "Total",
//       "Outgoing",
//       "Incoming",
//       "Connected",
//       "Declined",
//       "Duration",
//       "Avg Duration",
//       "No. of Calls",
//     ];

//     const rows = users.map((user) => {
//       const userCalls = getUserCalls(user);
//       return [
//         user.name,
//         userCalls?.totalCalls || userCalls?.total || 0,
//         userCalls?.outgoing || 0,
//         userCalls?.incoming || 0,
//         userCalls?.connected || userCalls?.connectedCalls || 0,
//         userCalls?.declined || 0,
//         userCalls?.duration || "00:00",
//         userCalls?.avgConnected || 0,
//         userCalls?.callsAbove1Min || 0,
//       ];
//     });

//     const csvContent =
//       "data:text/csv;charset=utf-8," +
//       [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
//     const encodedUri = encodeURI(csvContent);
//     const link = document.createElement("a");
//     link.setAttribute(
//       "download",
//       `${dealer.dealerName}_${selectedDataType}_UserCallLogs.csv`
//     );
//     link.setAttribute("href", encodedUri);
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   return (
//     <>
//       {/* ---- Main SubTable ---- */}
//       <tr className="sub-row bg-blue-25">
//         <td
//           colSpan={10}
//           className="sub-row-content p-0 border-t border-blue-200"
//         >
//           <div className="sub-row-inner p-2 bg-gradient-to-r from-blue-50 to-indigo-50">
//             <div className="sub-row-header flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
//               <div className="text-xs font-bold text-gray-700">
//                 User Call Logs — {dealer.dealerName} ({getDataTypeDisplayName()}
//                 )
//                 {isLoading && (
//                   <span className="ml-2 text-blue-600 text-xs">
//                     (Loading...)
//                   </span>
//                 )}
//               </div>

//               {/* Export CSV Button */}
//               <button
//                 className="text-xs bg-[#222fb9] text-white px-3 py-1 rounded hover:bg-[#1a259c] flex items-center"
//                 onClick={() => exportUsersToCSV(displayedUsers)}
//               >
//                 <i className="fas fa-download text-[10px] mr-1"></i>
//                 Export CSV
//               </button>
//             </div>

//             <div className="sub-table-container border border-gray-300 rounded-sm bg-white overflow-hidden">
//               <div className="max-h-60 overflow-y-auto">
//                 <table className="sub-table w-full min-w-[600px]">
//                   <thead className="bg-gray-100 sticky top-0 z-10">
//                     <tr>
//                       <th className="px-3 py-3 text-left text-xs font-semibold border-r border-gray-300">
//                         User
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Total
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Outgoing
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Incoming
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Connected
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Declined
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Duration
//                       </th>
//                       <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
//                         Avg Duration
//                       </th>
//                       <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
//                         No. of Calls
//                       </th>
//                       <th className="px-3 py-3 text-center text-xs font-semibold border-r border-gray-300">
//                         Action
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {displayedUsers.map((user, i) => {
//                       const userCalls = getUserCalls(user);

//                       return (
//                         <tr
//                           key={user.userId}
//                           className={`${
//                             i % 2 === 0 ? "bg-white" : "bg-gray-50"
//                           } hover:bg-blue-50`}
//                         >
//                           <td className="px-3 py-2 text-left border-b border-r border-gray-300 bg-inherit z-10">
//                             <p className="font-semibold text-xs text-gray-800">
//                               {user.name}
//                             </p>
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.totalCalls || userCalls?.total || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.outgoing || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.incoming || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.connected ||
//                               userCalls?.connectedCalls ||
//                               0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs text-red-600">
//                             {userCalls?.declined || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.duration || "00:00"}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.avgConnected || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300 text-xs">
//                             {userCalls?.callsAbove1Min || 0}
//                           </td>
//                           <td className="px-3 py-2 text-center border-b border-r border-gray-300">
//                             <button
//                               className="text-[#222fb9] hover:text-[#1a259c]"
//                               onClick={() => onViewDetails(user)}
//                             >
//                               <i className="fas fa-ellipsis-h text-sm"></i>
//                             </button>
//                           </td>
//                         </tr>
//                       );
//                     })}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Show More / Less */}
//               {totalUsers > 10 && (
//                 <div className="flex justify-end p-2 bg-gray-50 border-t border-gray-200">
//                   {hasMoreUsers ? (
//                     <button
//                       className="text-xs bg-[#222fb9] text-white px-3 py-1 rounded-sm"
//                       onClick={loadMoreUsers}
//                     >
//                       Show More
//                     </button>
//                   ) : (
//                     hasLessUsers && (
//                       <button
//                         className="text-xs bg-[#222fb9] text-white px-3 py-1 rounded-sm"
//                         onClick={showLessUsers}
//                       >
//                         Show Less
//                       </button>
//                     )
//                   )}
//                 </div>
//               )}
//             </div>
//           </div>
//         </td>
//       </tr>

//       {/* ---- Popup Modal ---- */}
//       {selectedUser && (
//         <div
//           className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm"
//           style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
//           onClick={closePopup}
//         >
//           <div
//             className="bg-white rounded-lg shadow-2xl p-6 max-w-2xl w-full mx-4"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="flex justify-between items-center mb-4 border-b pb-3">
//               <h2 className="text-lg font-bold text-gray-800">
//                 {getDataTypeDisplayName()} Summary 
//               </h2>
//               <button
//                 onClick={closePopup}
//                 className="text-gray-400 hover:text-gray-600"
//               >
//                 <i className="fas fa-times text-xl"></i>
//               </button>
//             </div>

//             {loadingUserDetails ? (
//               <div className="text-center py-8 text-gray-600 text-sm">
//                 <div className="flex items-center justify-center gap-2">
//                   <div className="spinner w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
//                   <span>Loading user details...</span>
//                 </div>
//               </div>
//             ) : summaryData ? (
//               <div className="space-y-4">
//                 {/* User Header */}
//                 <div className="flex items-center gap-3 pb-3 border-b">
//                   <div className="w-12 h-12 bg-[#222fb9] rounded-full flex items-center justify-center text-white font-bold text-lg">
//                     {selectedUser.name.charAt(0).toUpperCase()}
//                   </div>
//                   <div>
//                     <h3 className="font-semibold text-gray-800">
//                       {/* {selectedUser.name} */}
//                     </h3>
//                   </div>
//                 </div>

//                 {/* Summary Fields */}
//                 <div className="grid grid-cols-3 gap-3">
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Total Calls</p>
//                     <p className="text-lg font-bold text-gray-800">
//                       {summaryData.totalCalls}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Connected</p>
//                     <p className="text-lg font-bold text-green-600">
//                       {summaryData.connectedCalls}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Outgoing</p>
//                     <p className="text-lg font-bold text-blue-600">
//                       {summaryData.outgoing}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Incoming</p>
//                     <p className="text-lg font-bold text-purple-600">
//                       {summaryData.incoming}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Rejected</p>
//                     <p className="text-lg font-bold text-red-600">
//                       {summaryData.declined}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Missed</p>
//                     <p className="text-lg font-bold text-yellow-600">
//                       {summaryData.missed}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-3 gap-3">
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Calls Above 1 Min</p>
//                     <p className="text-lg font-bold text-indigo-600">
//                       {summaryData.callsAbove1Min}
//                     </p>
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">Unique Clients</p>
//                     <p className="text-lg font-bold text-teal-600">
//                       {summaryData.totalUniqueClients}
//                     </p>4 
//                   </div>
//                   <div className="bg-gray-50 p-3 rounded">
//                     <p className="text-xs text-gray-500">
//                       Total Duration (sec)
//                     </p>
//                     <p className="text-lg font-bold text-gray-800">
//                       {summaryData.totalDurationSec}
//                     </p>
//                   </div>
//                 </div>
//               </div>
//             ) : (
//               <div className="text-center text-gray-500 text-sm py-6">
//                 No data available for this user.
//               </div>
//             )}

//             {/* Footer */}
//             <div className="mt-6 flex gap-2">
//               <button
//                 onClick={closePopup}
//                 className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default UserCallLogsSubTable;
