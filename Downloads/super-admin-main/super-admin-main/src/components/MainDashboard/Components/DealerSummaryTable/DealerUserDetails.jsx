import React, { useState } from "react";

const DealerUserDetails = ({ dealer, loadingUsers, onGetSortedUsers }) => {
  const [userTableLength, setUserTableLength] = useState(10);

  // Function to handle different field names from user data
  const getUserValue = (user, fieldNames) => {
    for (let field of fieldNames) {
      if (user[field] !== undefined && user[field] !== null) {
        return user[field];
      }
    }
    return 0;
  };

  // Export CSV function for user details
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
      "Total Calls",
      "Connected Calls",
      "CXP Sync Follow-ups",
      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",
      "SA Test Drives",
      "CXP Sync Test Drives",
      "Completed Test Drives",
      "Unique Test Drives",
      "Upcoming Test Drives",
      "Overdue Test Drives",
      "Opportunities Converted",
    ];

    const csvContent = [
      headers.join(","),
      ...users.map((user) =>
        [
          `"${(user.user || "").replace(/"/g, '""')}"`,
          `"${(user.user_role || "").replace(/"/g, '""')}"`,
          user.registered ? "Yes" : "No",
          user.active ? "Active" : "Inactive",
          `"${(user.last_login || "Never").replace(/"/g, '""')}"`,
          getUserValue(user, ["leads.sa"]),
          getUserValue(user, ["leads.digital"]),
          getUserValue(user, ["leads.cxp_sync"]),
          getUserValue(user, ["leads.ics_sync"]),
          getUserValue(user, ["followups.sa"]),
          getUserValue(user, ["calls.total"]),
          getUserValue(user, ["calls.connected"]),
          getUserValue(user, ["followups.cxp_sync"]),
          getUserValue(user, ["followups.completed"]),
          getUserValue(user, ["followups.upcoming"]),
          getUserValue(user, ["followups.overdue"]),
          getUserValue(user, ["test_drives.sa"]),
          getUserValue(user, ["test_drives.cxp_sync"]),
          getUserValue(user, ["test_drives.completed"]),
          getUserValue(user, ["test_drives.unique"]),
          getUserValue(user, ["test_drives.upcoming"]),
          getUserValue(user, ["test_drives.overdue"]),
          user.opportunitiesConverted || 0,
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
      <td colSpan={22} className="p-0 border-t border-blue-200 relative z-10">
        <div className="bg-white border border-blue-200 relative z-20">
          {/* Compact Header with Export Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-1 border-b border-blue-100 bg-blue-50 gap-2 sm:gap-0 relative z-30">
            <div className="flex items-center gap-2">
              <i className="fas fa-users text-[#222fb9] text-xs"></i>
              <span className="text-xs font-semibold text-gray-800">
                Users — {dealer.dealerName || dealer.name}
              </span>
            </div>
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
          </div>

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
              <div
                className="overflow-auto bg-white border border-gray-200 relative"
                style={{
                  maxHeight: "300px",
                }}
              >
                <table className="w-full text-[11px] border-collapse min-w-[1400px] relative">
                  {/* Sticky Header - Only for vertical scroll */}
                  <thead className="bg-gray-50 sticky top-0 z-40">
                    <tr>
                      <th className="bg-gray-50 z-50 px-2 py-1.5 text-left font-semibold text-gray-700 border-r border-gray-200 min-w-[120px] sticky left-0">
                        User
                      </th>
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px]">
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

                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[80px] bg-green-50">
                        Connected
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
                        Calls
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
                      <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-orange-50">
                        Unique
                      </th>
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
                        {/* User Info - Sticky for horizontal scroll only */}
                        <td className="sticky left-0 bg-inherit z-50 px-2 py-1 text-left font-medium text-gray-900 border-r border-gray-200 whitespace-nowrap text-[11px]">
                          {user.user}
                        </td>
                        <td className="px-1 py-1 text-center text-gray-600 border-r border-gray-200">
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
                                  hour12: false, // 24-hour format
                                })
                                .replace(",", "")
                            : "-"}
                        </td>

                        {/* Leads Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.leads?.sa ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                          {user.leads?.manuallyEntered ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                          {user.leads?.cxp ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-300 text-gray-600">
                          {user.leads?.ics ?? 0}
                        </td>

                        {/* Follow-ups Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.followups?.sa ?? 0}
                        </td>

                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-green-600">
                          {user.enquiriesCalls?.connectedCalls ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                          {user.followups?.cxp ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-green-600">
                          {user.followups?.completed ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-blue-600">
                          {user.followups?.open ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                          {user.followups?.closed ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                          {user.enquiriesCalls?.totalCalls ?? 0}
                        </td>
                        {/* Test Drives Data */}
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.testdrives?.sa ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                          {user.testdrives?.cxp ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-green-600">
                          {user.testdrives?.completed ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                          {user.testdrives?.unique ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-200 text-blue-600">
                          {user.testdrives?.upcoming ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                          {user.testdrives?.closed ?? 0}
                        </td>
                        <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                          {user.testdrives?.planned_not_completed ?? 0}
                        </td>

                        {/* Opportunities */}
                        <td className="px-1 py-1 text-center font-semibold text-green-600">
                          {user.opportunitiesConverted ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Show More/Less Buttons for Users */}
              {totalUsers > 10 && (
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
              )}
            </div>
          )}
        </div>
      </td>
    </tr>
  );
};

export default DealerUserDetails;
