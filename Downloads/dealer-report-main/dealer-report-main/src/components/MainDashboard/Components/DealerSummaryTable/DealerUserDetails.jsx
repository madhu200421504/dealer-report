import React, { useState } from "react";

const DealerUserDetails = ({
  dealer,
  loadingUsers,
  onGetSortedUsers,
  dealerUsers,
}) => {
  const [userTableLength, setUserTableLength] = useState(20);

  // Export CSV function for user details - FIXED to match UI data
  const handleExportUserCSV = () => {
    const dealerId = dealer.dealerId || dealer.id;

    // ✅ FIX: Use dealerUsers if available, otherwise fallback to onGetSortedUsers
    const users = dealerUsers?.[dealerId] || onGetSortedUsers(dealerId) || [];
    const dealerName = dealer.dealerName || dealer.name || "Unknown Dealer";

    console.log("📊 Exporting user data:", {
      dealerId,
      dealerName,
      usersCount: users.length,
      dataSource: dealerUsers?.[dealerId] ? "dealerUsers" : "onGetSortedUsers",
    });

    if (users.length === 0) {
      alert("No user data available to export");
      return;
    }

    const headers = [
      "User Name",
      "Role",
      "Registered",
      "Status",
      "Last Login",
      "SA Leads",
      "Digital Leads",
      "SA Follow-ups",
      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",
      "Total Test Drives",
      "Completed Test Drives",
      "Unique Test Drives",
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
          user.followups?.sa ?? 0,
          user.followups?.completed ?? 0,
          user.followups?.open ?? 0,
          user.followups?.closed ?? 0,
          user.testdrives?.total ?? 0,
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

  // ✅ FIX: Use dealerUsers if available, otherwise fallback to onGetSortedUsers
  const dealerId = dealer.dealerId || dealer.id;
  const users = dealerUsers?.[dealerId] || onGetSortedUsers(dealerId) || [];
  const displayedUsers = users.slice(0, userTableLength);
  const totalUsers = users.length;

  return (
    <div className="relative z-30 w-full h-full flex flex-col">
      {/* ✅ ADDED: Export Button Header */}
      <div className="flex justify-between items-center mb-3 px-1 border-b border-gray-200 pb-2">
        <h3 className="text-sm font-semibold text-gray-800">
          User Details {totalUsers > 0 && `(${totalUsers} users)`}
        </h3>
        <button
          onClick={handleExportUserCSV}
          className="px-3 py-1.5 bg-[#222fb9] text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
          disabled={loadingUsers[dealerId] || totalUsers === 0}
        >
          <i className="fas fa-download text-xs mr-1"></i>
          Export CSV
        </button>
      </div>

      {loadingUsers[dealerId] ? (
        <div className="text-center py-3 text-gray-500 relative z-30">
          <i className="fas fa-spinner fa-spin mr-2"></i>
          Loading users...
        </div>
      ) : totalUsers === 0 ? (
        <div className="text-center py-3 text-gray-500 relative z-30">
          <i className="fas fa-users-slash mr-2"></i>
          No users found for this dealer
        </div>
      ) : (
        <div className="relative z-30 w-full h-full flex flex-col">
          {/* Main table container with fixed height and proper overflow */}
          <div className="bg-white border border-gray-200 relative z-30 w-full h-full overflow-hidden flex flex-col">
            {/* Table wrapper with scroll */}
            <div className="flex-1 overflow-auto">
              <table className="w-full text-[11px] border-collapse min-w-[1400px] relative">
                {/* Sticky Header - Now it will work properly */}
                <thead className="bg-gray-50 sticky top-0 z-40">
                  <tr>
                    <th className="bg-gray-50 sticky left-0 z-[45] px-2 py-1.5 text-left font-semibold text-gray-700 border-r border-gray-200 min-w-[120px]">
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
                      Digital Enquiries
                    </th>
                    {/* Follow-ups */}
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                      SA Follow-ups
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
                    {/* Test Drives */}
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                      Total Test Drives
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
                      Neworders
                    </th>
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                      netorders
                    </th>
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                      retail
                    </th>
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                      Cancellations
                    </th>
                    {/* Opportunities */}
                    <th className="px-1 py-1.5 text-center font-medium text-gray-600 min-w-[80px] bg-purple-50">
                      Opp. Converted
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white">
                  {displayedUsers.map((user, userIndex) => (
                    <tr
                      key={user.user_id || user.userId || userIndex}
                      className={`border-b border-gray-100 hover:bg-gray-50 ${
                        userIndex % 2 === 0 ? "bg-white" : "bg-gray-50/30"
                      }`}
                    >
                      {/* User Info - Sticky for horizontal scroll */}
                      <td className="sticky left-0 z-[35] bg-white px-2 py-1 text-left font-medium text-gray-900 border-r border-gray-200 whitespace-nowrap text-[11px]">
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
                      <td className="px-1 py-1 text-center border-r border-gray-200 text-gray-600">
                        {user.leads?.manuallyEntered ?? 0}
                      </td>

                      {/* Follow-ups Data */}
                      <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                        {user.followups?.sa ?? 0}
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

                      {/* Test Drives Data */}
                      <td className="px-1 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                        {user.testdrives?.total ?? 0}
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
                        {user.newOrders ?? 0}
                      </td>
                      <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                        {user.netOrders ?? 0}
                      </td>
                      <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                        {user.retail ?? 0}
                      </td>
                      <td className="px-1 py-1 text-center border-r border-gray-300 font-semibold text-red-600">
                        {user.cancellations ?? 0}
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

            {/* Show More/Less buttons for users */}
            {totalUsers > 20 && (
              <div className="flex justify-between items-center mt-3 px-2 py-2 border-t border-gray-200 bg-white">
                <div className="text-xs text-gray-500">
                  Showing {Math.min(userTableLength, totalUsers)} of{" "}
                  {totalUsers} users
                </div>
                <div className="flex gap-2">
                  {userTableLength < totalUsers && (
                    <button
                      className="px-3 py-1 bg-[#222fb9] text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                      onClick={() => setUserTableLength((prev) => prev + 20)}
                    >
                      <i className="fas fa-chevron-down text-[10px]"></i>
                      Show More
                    </button>
                  )}
                  {userTableLength > 20 && (
                    <button
                      className="px-3 py-1 bg-gray-600 text-white rounded text-xs hover:bg-gray-700 transition-colors font-medium flex items-center gap-1"
                      onClick={() => setUserTableLength(20)}
                    >
                      <i className="fas fa-chevron-up text-[10px]"></i>
                      Show Less
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DealerUserDetails;
