import React, { useState } from "react";

const DealerUserDetails = ({
  dealer,
  loadingUsers,
  onGetSortedUsers,
  parentRowIndex,
}) => {
  const [userTableLength, setUserTableLength] = useState(10);

  const getUserValue = (user, fieldPath) => {
    if (!user) return 0;

    if (fieldPath.includes(".")) {
      const fields = fieldPath.split(".");
      let value = user;
      for (const field of fields) {
        value = value?.[field];
        if (value === undefined || value === null) return 0;
      }
      return value || 0;
    }

    return user[fieldPath] || 0;
  };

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
      "SA Follow-ups",
      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",
      "SA Test Drives",
      "Completed Test Drives",
      "Unique Test Drives",
      "Upcoming Test Drives",
      "Overdue Test Drives",
      "New Orders",
      "Net Orders",
      "Retail",
      "Cancellations",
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
          `"${(user.last_login || "Never").replace(/"/g, '""')}"`,
          getUserValue(user, "leads.sa"),
          getUserValue(user, "leads.manuallyEntered"),
          getUserValue(user, "followups.sa"),
          getUserValue(user, "followups.completed"),
          getUserValue(user, "followups.open"),
          getUserValue(user, "followups.closed"),
          getUserValue(user, "testdrives.sa"),
          getUserValue(user, "testdrives.completed"),
          getUserValue(user, "testdrives.unique"),
          getUserValue(user, "testdrives.upcoming"),
          getUserValue(user, "testdrives.closed"),
          getUserValue(user, "newOrders"),
          getUserValue(user, "netOrders"),
          getUserValue(user, "retail"),
          getUserValue(user, "cancellations"),
          getUserValue(user, "opportunitiesConverted"),
        ].join(",")
      ),
    ].join("\n");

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
    <tr className="bg-blue-50">
      <td colSpan={21} className="p-0 border-t-0">
        <div className="bg-white border-t border-blue-200 rounded-b-lg">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-1 border-b border-blue-100 bg-blue-50 gap-2 sm:gap-0">
            <div className="flex items-center gap-2">
              <i className="fas fa-users text-[#222fb9] text-sm"></i>
              <span className="text-sm font-semibold text-gray-800">
                Users — {dealer.dealerName || dealer.name}
              </span>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200">
                {totalUsers} users
              </span>
              <button
                className="btn-export px-3 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-1 transition-colors shadow-sm"
                onClick={handleExportUserCSV}
                disabled={
                  loadingUsers[dealer.dealerId || dealer.id] || totalUsers === 0
                }
              >
                <i className="fas fa-download text-xs"></i>
                Export CSV
              </button>
            </div>
          </div>

          {loadingUsers[dealer.dealerId || dealer.id] ? (
            <div className="text-center py-4 text-gray-500">
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Loading users...
            </div>
          ) : totalUsers === 0 ? (
            <div className="text-center py-4 text-gray-500">
              <i className="fas fa-users-slash mr-2"></i>
              No users found for this dealer
            </div>
          ) : (
            <div className="p-0">
              <div
                className="overflow-auto bg-white border border-gray-200 rounded relative"
                style={{
                  maxHeight: "400px",
                }}
              >
                <table className="w-full text-xs border-collapse min-w-[1400px] relative">
                  <thead className="bg-gray-50 sticky top-0 z-20">
                    <tr>
                      <th
                        className="sticky left-0 bg-gray-50 px-3 py-1 text-left font-semibold text-gray-700 border-r border-gray-200 min-w-[120px]"
                        style={{
                          position: "sticky",
                          left: 0,
                          zIndex: 25,
                        }}
                      >
                        User
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px]">
                        Role
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px]">
                        Registered
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px]">
                        Status
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[80px]">
                        Last Login
                      </th>

                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-blue-50">
                        SA Leads
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[70px] bg-blue-50">
                        Digital
                      </th>

                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        SA Follow-ups
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        Completed
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-green-50">
                        Upcoming
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-green-50">
                        Overdue
                      </th>

                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        SA Test Drives
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        Completed
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-orange-50">
                        Unique
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-orange-50">
                        Upcoming
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[60px] bg-orange-50">
                        Overdue
                      </th>

                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-red-50">
                        New Orders
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[70px] bg-red-50">
                        Net Orders
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-200 min-w-[60px] bg-red-50">
                        Retail
                      </th>
                      <th className="px-2 py-1 text-center font-medium text-gray-600 border-r border-gray-300 min-w-[80px] bg-red-50">
                        Cancellations
                      </th>

                      <th className="px-2 py-1 text-center font-medium text-gray-600 min-w-[80px] bg-teal-50">
                        Opp. Converted
                      </th>
                    </tr>
                  </thead>

                  <tbody className="bg-white">
                    {displayedUsers.map((user, userIndex) => {
                      const isEven = userIndex % 2 === 0;
                      const bgColor = isEven ? "bg-white" : "bg-gray-50";

                      return (
                        <tr
                          key={user.user_id}
                          className={`border-b border-gray-100 hover:bg-gray-50 ${bgColor}`}
                        >
                          <td
                            className={`px-3 py-2 text-left font-medium text-gray-900 border-r border-gray-200 whitespace-nowrap text-xs ${bgColor}`}
                            style={{
                              position: "sticky",
                              left: 0,
                              zIndex: 15,
                              backgroundColor: isEven ? "#ffffff" : "#f9fafb",
                            }}
                          >
                            {user.user}
                          </td>
                          <td className="px-2 py-2 text-center text-gray-600 border-r border-gray-200">
                            {user.user_role}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200">
                            <span
                              className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                                user.registerUser
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {user.registerUser ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                                user.active
                                  ? "bg-green-100 text-green-800"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full mr-1 ${
                                  user.active ? "bg-green-500" : "bg-gray-400"
                                }`}
                              ></span>
                              {user.active ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-center text-gray-500 border-r border-gray-300 text-xs">
                            {user.last_login
                              ? new Date(user.last_login).toLocaleDateString()
                              : "-"}
                          </td>

                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getUserValue(user, "leads.sa")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-300 text-gray-600">
                            {getUserValue(user, "leads.manuallyEntered")}
                          </td>

                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getUserValue(user, "followups.sa")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getUserValue(user, "followups.completed")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 text-blue-600">
                            {getUserValue(user, "followups.open")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600">
                            {getUserValue(user, "followups.closed")}
                          </td>

                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getUserValue(user, "testdrives.sa")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getUserValue(user, "testdrives.completed")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getUserValue(user, "testdrives.unique")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 text-blue-600">
                            {getUserValue(user, "testdrives.upcoming")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600">
                            {getUserValue(user, "testdrives.closed")}
                          </td>

                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getUserValue(user, "newOrders")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-blue-600">
                            {getUserValue(user, "netOrders")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-purple-600">
                            {getUserValue(user, "retail")}
                          </td>
                          <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600">
                            {getUserValue(user, "cancellations")}
                          </td>

                          <td className="px-2 py-2 text-center font-semibold text-teal-600">
                            {getUserValue(user, "opportunitiesConverted")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalUsers > 10 && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 px-2 gap-1 sm:gap-0">
                  <div className="text-xs text-gray-500">
                    Showing {Math.min(userTableLength, totalUsers)} of{" "}
                    {totalUsers} users
                  </div>
                  <div className="flex gap-2 self-end sm:self-auto">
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
                        className="px-3 py-2 bg-gray-600 cursor-pointer text-white rounded text-xs hover:bg-gray-700 transition-colors font-medium flex items-center gap-1"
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
