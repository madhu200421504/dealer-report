import React, { useState, useEffect } from "react";

const UserCallLogsSubTable = ({
  dealer,
  userCallLogs,
  onGetSortedCallLogs,
  isModal = false,
  skipAutoLoad = false, // ADD THIS PROP
}) => {
  const [usersToShow, setUsersToShow] = useState(10);
  const [currentUsers, setCurrentUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Debug and ensure data is loaded properly
  useEffect(() => {
    console.log("🔍 UserCallLogsSubTable - Dealer:", dealer?.dealerName);
    console.log("🔍 UserCallLogsSubTable - userCallLogs prop:", userCallLogs);
    console.log(
      "🔍 UserCallLogsSubTable - onGetSortedCallLogs function:",
      typeof onGetSortedCallLogs
    );

    const loadUserData = async () => {
      // SKIP auto-loading if skipAutoLoad is true OR if we already have userCallLogs data
      if (skipAutoLoad) {
        console.log("⏭️ Skipping auto-load, using provided userCallLogs");
        if (Array.isArray(userCallLogs)) {
          setCurrentUsers(userCallLogs);
        }
        return;
      }

      if (onGetSortedCallLogs && dealer?.dealerId) {
        setIsLoading(true);
        try {
          console.log(
            "🔄 Calling onGetSortedCallLogs for dealer:",
            dealer.dealerId
          );
          const sortedUsers = await onGetSortedCallLogs(dealer.dealerId);
          console.log("✅ Received sorted users:", sortedUsers);

          if (Array.isArray(sortedUsers) && sortedUsers.length > 0) {
            console.log("📊 First user data sample:", sortedUsers[0]);
            setCurrentUsers(sortedUsers);
          } else {
            console.log("❌ No users returned or empty array");
            setCurrentUsers([]);
          }
        } catch (error) {
          console.error("❌ Error getting sorted call logs:", error);
          setCurrentUsers([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        console.log("❌ Missing required props or skipAutoLoad enabled");
        // If we have userCallLogs data passed as prop, use it
        if (Array.isArray(userCallLogs)) {
          setCurrentUsers(userCallLogs);
        } else {
          setCurrentUsers([]);
        }
      }
    };

    loadUserData();
  }, [dealer, userCallLogs, onGetSortedCallLogs, skipAutoLoad]);

  const loadMoreUsers = () => {
    setUsersToShow((prev) => prev + 10);
  };

  const showLessUsers = () => {
    setUsersToShow(10);
  };

  // Safe data access helper functions
  const getUserName = (user) => {
    return user?.name || user?.user || "Unknown User";
  };

  const getCallValue = (user, path, defaultValue = 0) => {
    try {
      const value = path.split(".").reduce((obj, key) => obj?.[key], user);
      console.log(`🔍 Getting ${path} for ${getUserName(user)}:`, value);
      return value !== undefined && value !== null ? value : defaultValue;
    } catch (error) {
      console.error(`❌ Error getting ${path}:`, error);
      return defaultValue;
    }
  };

  // CSV Export Function for User Logs
  const exportUserLogsToCSV = () => {
    if (!currentUsers || currentUsers.length === 0) {
      alert("No data to export");
      return;
    }

    const userLogsData = currentUsers;

    // Create CSV headers
    const headers = [
      "User Name",
      "Total Calls",
      "Outgoing Calls",
      "Incoming Calls",
      "Connected Calls",
      "Declined Calls",
      "Total Duration",
    ];

    // Create CSV rows
    const csvRows = userLogsData.map((user) => {
      return [
        `"${getUserName(user).replace(/"/g, '""')}"`,
        getCallValue(user, "calls.total", 0),
        getCallValue(user, "calls.outgoing", 0),
        getCallValue(user, "calls.incoming", 0),
        getCallValue(user, "calls.connected", 0),
        getCallValue(user, "calls.declined", 0),
        `"${getCallValue(user, "calls.duration", "00:00")}"`,
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `user-calls-${dealer?.dealerName?.replace(/\s+/g, "-") || "unknown"}-${
        new Date().toISOString().split("T")[0]
      }.csv`
    );
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // For modal, show all users, otherwise use the usersToShow limit
  const displayedUsers = isModal
    ? currentUsers
    : currentUsers.slice(0, usersToShow);
  const totalUsers = currentUsers.length;
  const hasMoreUsers = usersToShow < totalUsers;
  const hasLessUsers = usersToShow > 10;

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#222fb9] mb-4"></div>
        <div className="text-gray-500 text-sm">Loading user call data...</div>
      </div>
    );
  }

  // If no data, show message
  if (!currentUsers || currentUsers.length === 0) {
    return (
      <div className="text-center p-8 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-gray-500 text-sm">
          <i className="fas fa-users text-gray-400 mr-2"></i>
          No user call data available for {dealer?.dealerName || "this dealer"}
        </div>
        <div className="text-xs text-gray-400 mt-1">
          Dealer ID: {dealer?.dealerId}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Sub-table Header with Export Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
        <div className="text-left text-gray-700 flex items-center gap-2">
          <i className="fas fa-users text-[#222fb9] text-sm"></i>
          <span className="text-sm font-bold">
            User Call Logs — {dealer?.dealerName || "Unknown Dealer"}
          </span>
        </div>
        <button
          className="btn-export px-4 py-2 bg-[#222fb9] cursor-pointer border-gray-300 rounded text-sm font-medium text-white hover:bg-blue-700 flex items-center gap-2 transition-colors"
          onClick={exportUserLogsToCSV}
        >
          <i className="fas fa-download text-xs"></i>
          Export CSV
        </button>
      </div>

      <div className="border border-gray-300 rounded-lg bg-white overflow-hidden">
        {/* Complete table with proper width and fixed header */}
        <div className="overflow-x-auto">
          <div className="relative overflow-auto max-h-[400px]">
            {" "}
            {/* Added max height and relative positioning */}
            <table className="w-full min-w-full">
              <thead className="bg-gray-100 sticky top-0 z-10">
                {" "}
                {/* Added sticky header */}
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    User
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    Total
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    Outgoing
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    Incoming
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    Connected
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap bg-gray-100">
                    Declined
                  </th>
                  <th className="px-4 py-3 text-center text-sm font-semibold text-gray-700 border-b border-gray-300 whitespace-nowrap bg-gray-100">
                    Duration
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayedUsers.map((user, userIndex) => {
                  console.log(
                    `🔍 Rendering user ${userIndex}:`,
                    getUserName(user),
                    user.calls
                  );
                  return (
                    <tr
                      key={user.userId || userIndex}
                      className={`${
                        userIndex % 2 === 0 ? "bg-white" : "bg-gray-50"
                      } hover:bg-blue-50 transition-colors`}
                    >
                      {/* User Column */}
                      <td className="px-4 py-3 text-left border-b border-r border-gray-300 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-semibold text-sm text-gray-800">
                              {getUserName(user)}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Total calls */}
                      <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                        <div
                          className={`flex items-center justify-center gap-1 ${
                            getCallValue(user, "calls.total", 0) < 60
                              ? "text-red-600 font-bold"
                              : "text-gray-900 font-semibold"
                          }`}
                        >
                          <svg
                            className="w-3 h-3"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.568 17.568 0 0 0 4.168 6.608 17.569 17.569 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.678.678 0 0 0-.58-.122l-2.19.547a1.745 1.745 0 0 1-1.657-.459L5.482 8.062a1.745 1.745 0 0 1-.46-1.657l.548-2.19a.678.678 0 0 0-.122-.58L3.654 1.328zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.678.678 0 0 0 .178.643l2.457 2.457a.678.678 0 0 0 .644.178l2.189-.547a1.745 1.745 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.634 18.634 0 0 1-7.01-4.42 18.634 18.634 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877L1.885.511z" />
                          </svg>
                          <span className="text-sm">
                            {getCallValue(user, "calls.total", 0)}
                          </span>
                        </div>
                      </td>

                      {/* Outgoing */}
                      <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                        <div className="flex items-center justify-center text-green-600 text-sm font-semibold">
                          <span className="text-sm mr-1">↑</span>
                          {getCallValue(user, "calls.outgoing", 0)}
                        </div>
                      </td>

                      {/* Incoming */}
                      <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                        <div className="flex items-center justify-center text-green-600 text-sm font-semibold">
                          <span className="text-sm mr-1">↓</span>
                          {getCallValue(user, "calls.incoming", 0)}
                        </div>
                      </td>

                      {/* Connected */}
                      <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <span
                            className={`flex items-center justify-center w-4 h-4 rounded-full text-white text-xs font-bold mr-2 ${
                              getCallValue(user, "calls.connected", 0) < 30
                                ? "bg-red-500"
                                : "bg-[#222fb9]"
                            }`}
                          >
                            ✓
                          </span>
                          <span
                            className={`text-sm font-semibold ${
                              getCallValue(user, "calls.connected", 0) < 30
                                ? "text-red-500"
                                : "text-[#222fb9]"
                            }`}
                          >
                            {getCallValue(user, "calls.connected", 0)}
                          </span>
                        </div>
                      </td>

                      {/* Declined */}
                      <td className="px-4 py-3 text-center border-b border-r border-gray-300 whitespace-nowrap">
                        <div className="flex items-center justify-center text-red-600 text-sm font-semibold">
                          <span className="flex items-center justify-center w-4 h-4 rounded-full bg-red-500 text-white text-xs font-bold mr-2">
                            ✗
                          </span>
                          {getCallValue(user, "calls.declined", 0)}
                        </div>
                      </td>

                      {/* Duration */}
                      <td className="px-4 py-3 text-center border-b border-gray-300 whitespace-nowrap">
                        <div className="flex items-center justify-center text-gray-700 text-sm font-semibold">
                          {getCallValue(user, "calls.duration", "00:00")}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Commented out Show More/Less functionality for modal TO SHOW ALL USERS DATA IN POPUP MODAL */}
        {/* {!isModal && totalUsers > 10 && (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-gray-50 border-t border-gray-200 gap-2">
            <div className="text-sm text-gray-600 font-medium order-2 sm:order-1">
              Showing {Math.min(usersToShow, totalUsers)} of {totalUsers} users
            </div>
            <div className="flex justify-end w-full sm:w-auto gap-2 order-1 sm:order-2">
              {hasLessUsers && (
                <button
                  className="px-4 py-2 bg-[#222fb9] text-white rounded cursor-pointer hover:bg-blue-700 transition-colors font-bold gap-2 text-sm flex items-center"
                  onClick={showLessUsers}
                >
                  <i className="fas fa-chevron-up text-xs"></i>
                  Show Less
                </button>
              )}
              {hasMoreUsers && (
                <button
                  className="px-4 py-2 bg-[#222fb9] text-white rounded cursor-pointer hover:bg-blue-700 transition-colors font-bold gap-2 text-sm flex items-center"
                  onClick={loadMoreUsers}
                >
                  <i className="fas fa-chevron-down text-xs"></i>
                  Show More
                </button>
              )}
            </div>
          </div>
        )} */}

        {/* Show message when all users are loaded - Only for non-modal */}
        {/* {!isModal && !hasMoreUsers && totalUsers > 10 && (
          <div className="flex justify-center items-center p-4 bg-gray-50 border-t border-gray-200">
            <div className="text-sm text-gray-600 font-medium">
              All {totalUsers} users are displayed
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default UserCallLogsSubTable;
