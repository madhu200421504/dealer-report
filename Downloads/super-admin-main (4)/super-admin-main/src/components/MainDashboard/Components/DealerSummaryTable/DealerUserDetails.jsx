import React, { useState } from "react";

const DealerUserDetails = ({ dealer, loadingUsers, onGetSortedUsers, onScroll }) => {
  const [userTableLength, setUserTableLength] = useState();

  // Export CSV function for user details - FIXED to match UI data
  const handleExportUserCSV = () => {
    const users = onGetSortedUsers(dealer.dealerId || dealer.id) || [];
    const dealerName = dealer.dealerName || dealer.name || "Unknown Dealer";

    const headers = [
      "User Name",
      "Role",
      "Registered",
      "Status",
      "Last Login",
      "SA Leads",
      "Digital Leads",
      "CXP Sync Leads",
      "ICS Sync Leads",
      "SA Follow-ups",
      "Connected Calls",
      "CXP Sync Follow-ups",
      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",
      "Total Calls",
      "SA Test Drives",
      "CXP Sync Test Drives",
      "Completed Test Drives",
      // "Unique Test Drives",
      "Upcoming Test Drives",
      "Overdue Test Drives",
      "Planned Test Drives",
      "Opportunities Converted",
    ];

    const csvContent = [
      headers.join(","),
      ...users.map((user) =>
        [
          `"${(user.user || "").replace(/"/g, '""')}"`,
          `"${(user.user_role || "").replace(/"/g, '""')}"`,
          user.registerUser ? "Yes" : "No",
          user.active ? "Active" : "Inactive",
          user.last_login
            ? `"${new Date(user.last_login)
                .toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  hour12: false,
                })
                .replace(",", "")
                .replace(/"/g, '""')}"`
            : '"-"',
          user.leads?.sa ?? 0,
          user.leads?.manuallyEntered ?? 0,
          user.leads?.cxp ?? 0,
          user.leads?.ics ?? 0,
          user.followups?.sa ?? 0,
          user.enquiriesCalls?.connectedCalls ?? 0,
          user.followups?.cxp ?? 0,
          user.followups?.completed ?? 0,
          user.followups?.open ?? 0,
          user.followups?.closed ?? 0,
          user.enquiriesCalls?.totalCalls ?? 0,
          user.testdrives?.sa ?? 0,
          user.testdrives?.cxp ?? 0,
          user.testdrives?.completed ?? 0,
          user.testdrives?.unique ?? 0,
          user.testdrives?.upcoming ?? 0,
          user.testdrives?.closed ?? 0,
          user.testdrives?.planned_not_completed ?? 0,
          user.opportunitiesConverted ?? 0,
        ].join(",")
      ),
    ].join("\n");

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `users-${dealerName.replace(/\s+/g, "-")}-${
        new Date().toISOString().split("T")[0]
      }.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const users = onGetSortedUsers(dealer.dealerId || dealer.id) || [];
  const displayedUsers = users.slice(0, userTableLength);
  const totalUsers = users.length;

  return (
    <tr className="bg-blue-50 relative z-10">
      <td colSpan={22} className="p-0   relative z-10">
        <div className="bg-white relative z-20">
          {/* Compact Header with Export Button */}
          {/* <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-1  gap-2 sm:gap-0 relative z-30">
            {
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-800">
                  Users — {dealer.dealerName || dealer.name}
                </span>
              </div>
            }
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200">
                {totalUsers} users
              </span>
              <button
                className="btn-export px-2 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-1 transition-colors shadow-sm"
                onClick={handleExportUserCSV}
                disabled={
                  loadingUsers[dealer.dealerId || dealer.id] || totalUsers === 0
                }
              >
                <i className="fas fa-download text-[10px]"></i>
                Export CSV
              </button>
            </div>
          </div> */}

          {loadingUsers[dealer.dealerId || dealer.id] ? (
            <div className="text-center py-3 text-gray-500 relative z-10">
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Loading users...
            </div>
          ) : totalUsers === 0 ? (
            <div className="text-center py-3 text-gray-500 relative z-10">
              <i className="fas fa-users-slash mr-2"></i>
              No users found for this dealer
            </div>
          ) : (
            <div className="p-2 relative z-10">
              <div className=" bg-white border border-gray-200 relative">
                <table className="w-full text-[11px] border-collapse min-w-[1400px] relative">
                  {/* Sticky Header - Fixed for both horizontal and vertical scroll */}
                  <thead className="bg-gray-50 sticky top-15 z-40">
                    <tr>
                      <th className="bg-gray-50 sticky left-0 z-[60] px-2 py-1.5 text-left font-semibold text-gray-700 border-r border-gray-200 min-w-[120px]">
                        User
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px]">
                        Role
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px]">
                        Registered
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px]">
                        Status
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[80px]">
                        Last Login
                      </th>

                      {/* Leads */}
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-blue-50">
                        SA Leads
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-blue-50">
                        Digital Leads
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-blue-50">
                        Sync with CXP
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[70px] bg-blue-50">
                        Sync with ICS
                      </th>

                      {/* Follow-ups */}
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        SA Follow-ups
                      </th>

                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        Sync with CXP
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        Completed
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        Upcoming
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-green-50">
                        Overdue
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[50px] bg-green-50">
                        Total Calls
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[80px] bg-green-50">
                        Connected Calls
                      </th>
                      {/* Test Drives */}
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        SA Test Drives
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        Sync with CXP
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        Completed
                      </th>
                      {/* <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-orange-50">
                        Unique
                      </th> */}
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        Upcoming
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                        Overdue
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                        Planned
                      </th>

                      {/* Opportunities */}
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 min-w-[80px] bg-purple-50">
                        Opp. Converted
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white relative z-10">
                    {displayedUsers.map((user, userIndex) => (
                      <tr
                        key={user.userId}
                        className={`border-b border-gray-100 hover:bg-gray-50 relative z-10 ${
                          userIndex % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                        }`}
                      >
                        {/* User Info - Sticky for horizontal scroll */}
                        <td className="sticky left-0 z-[50] bg-white px-2 py-1 text-left font-medium text-gray-900 border-r border-gray-200 whitespace-nowrap text-[11px]">
                          {user.user}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.user_role}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          <span
                            className={`inline-block px-1 py-0.5 rounded text-[10px] font-medium ${
                              user.registerUser
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {user.registerUser ? "Yes" : "No"}
                          </span>
                        </td>

                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          <span
                            className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${
                              user.active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            <span
                              className={`w-1 h-1 rounded-full mr-1 ${
                                user.active ? "bg-green-500" : "bg-gray-400"
                              }`}
                            ></span>
                            {user.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-1 py-1 text-center text-gray-500 border-r border-gray-300 text-[10px]">
                          {user.last_login
                            ? new Date(user.last_login)
                                .toLocaleString("en-IN", {
                                  timeZone: "Asia/Kolkata",
                                  day: "2-digit",
                                  month: "2-digit",
                                  year: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: false,
                                })
                                .replace(",", "")
                            : "-"}
                        </td>

                        {/* Leads Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.leads?.sa ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.leads?.manuallyEntered ?? 0}
                        </td>

                        {/* CXP Leads with comparison */}
                        <td
                          className={`px-1 py-1 text-center border-r border-gray-200 ${
                            Number(user.leads?.cxp ?? 0) <
                            Number(user.leads?.sa ?? 0)
                              ? "text-red-600"
                              : "text-gray-700"
                          }`}
                        >
                          {user.leads?.cxp ?? 0}
                        </td>

                        {/* ICS Leads with comparison */}
                        <td
                          className={`px-1 py-1 text-center border-r border-gray-300 font-semibold ${
                            Number(user.leads?.sa ?? 0) +
                              Number(user.leads?.manuallyEntered ?? 0) !==
                            Number(user.leads?.ics ?? 0)
                              ? "text-red-600"
                              : "text-gray-700"
                          }`}
                        >
                          {user.leads?.ics ?? 0}
                        </td>

                        {/* Follow-ups Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.followups?.sa ?? 0}
                        </td>

                        {/* CXP Follow-ups with comparison */}
                        <td
                          className={`px-1 py-1 text-center border-r border-gray-300 font-semibold ${
                            Number(user.followups?.cxp ?? 0) <
                            Number(user.followups?.sa ?? 0)
                              ? "text-red-600"
                              : "text-gray-700"
                          }`}
                        >
                          {user.followups?.cxp ?? 0}
                        </td>

                        {/* Completed Follow-ups - Green */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.followups?.completed ?? 0}
                        </td>

                        {/* Open Follow-ups - Blue */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.followups?.open ?? 0}
                        </td>

                        {/* Closed Follow-ups - Red */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.followups?.closed ?? 0}
                        </td>

                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.enquiriesCalls?.totalCalls ?? 0}
                        </td>

                        {/* Connected Calls - Green */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.enquiriesCalls?.connectedCalls ?? 0}
                        </td>

                        {/* Test Drives Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.testdrives?.sa ?? 0}
                        </td>

                        {/* CXP Test Drives with comparison */}
                        <td
                          className={`px-1 py-1 text-center border-r border-gray-300 font-semibold ${
                            Number(user.testdrives?.cxp ?? 0) <
                            Number(user.testdrives?.sa ?? 0)
                              ? "text-red-600"
                              : "text-gray-700"
                          }`}
                        >
                          {user.testdrives?.cxp ?? 0}
                        </td>

                        {/* Completed Test Drives - Green */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.testdrives?.completed ?? 0}
                        </td>

                        {/* Unique Test Drives - Blue
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.testdrives?.unique ?? 0}
                        </td> */}

                        {/* Upcoming Test Drives - Blue */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.testdrives?.upcoming ?? 0}
                        </td>

                        {/* Closed Test Drives - Red */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.testdrives?.closed ?? 0}
                        </td>

                        {/* Planned Test Drives - Blue */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.testdrives?.planned_not_completed ?? 0}
                        </td>

                        {/* Opportunities Converted - Green */}
                        <td className="px-1 py-1 text-center border-r border-gray-200">
                          {user.opportunitiesConverted ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Show More/Less Buttons for Users */}
              {/* {totalUsers > 10 && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 px-2 gap-2 sm:gap-0 relative z-30">
                  <div className="text-xs text-gray-500">
                    Showing {Math.min(userTableLength, totalUsers)} of{" "}
                    {totalUsers} users
                  </div>
                  <div className="flex gap-1 self-end sm:self-auto">
                    {userTableLength < totalUsers && (
                      <button
                        className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                        onClick={() => setUserTableLength((prev) => prev + 10)}
                      >
                        <i className="fas fa-chevron-down text-[10px]"></i>
                        Show More
                      </button>
                    )}
                    {userTableLength > 10 && (
                      <button
                        className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#222fb9] transition-colors font-medium flex items-center gap-1"
                        onClick={() => setUserTableLength(10)}
                      >
                        <i className="fas fa-chevron-up text-[10px]"></i>
                        Show Less
                      </button>
                    )}
                  </div>
                </div>
              )} */}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
};

export default DealerUserDetails;
