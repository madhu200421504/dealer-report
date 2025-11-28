import React, { useState, useEffect } from "react";

const UserCallLogsSubTable = ({
  dealer,
  userCallLogs,
  onGetSortedCallLogs,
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
      if (onGetSortedCallLogs && dealer?.dealerId) {
        setIsLoading(true);
        try {
          console.log(
            "🔄 Calling onGetSortedCallLogs for dealer:",
            dealer.dealerId
          );
          const sortedUsers = onGetSortedCallLogs(dealer.dealerId);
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
        console.log("❌ Missing required props:", {
          hasOnGetSortedCallLogs: !!onGetSortedCallLogs,
          hasDealerId: !!dealer?.dealerId,
        });
        setCurrentUsers([]);
      }
    };

    loadUserData();
  }, [dealer, userCallLogs, onGetSortedCallLogs]);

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

  const displayedUsers = currentUsers.slice(0, usersToShow);
  const totalUsers = currentUsers.length;
  const hasMoreUsers = usersToShow < totalUsers;
  const hasLessUsers = usersToShow > 10;

  // Show loading state
  if (isLoading) {
    return (
      <tr className="sub-row bg-blue-25">
        <td
          colSpan={7}
          className="sub-row-content p-0 border-t border-blue-200"
        >
          <div className="sub-row-inner p-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-center">
            <div className="text-gray-500 text-sm">
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Loading user call data...
            </div>
          </div>
        </td>
      </tr>
    );
  }

  // If no data, show message
  if (!currentUsers || currentUsers.length === 0) {
    return (
      <tr className="sub-row bg-blue-25">
        <td
          colSpan={7}
          className="sub-row-content p-0 border-t border-blue-200"
        >
          <div className="sub-row-inner p-4 bg-gradient-to-r from-blue-50 to-indigo-50 text-center">
            <div className="text-gray-500 text-sm">
              <i className="fas fa-users text-gray-400 mr-2"></i>
              No user call data available for{" "}
              {dealer?.dealerName || "this dealer"}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              Dealer ID: {dealer?.dealerId}
            </div>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <tr className="sub-row bg-blue-25">
      <td colSpan={7} className="sub-row-content p-0 border-t border-blue-200">
        <div className="sub-row-inner p-2 bg-gradient-to-r from-blue-50 to-indigo-50">
          {/* Sub-table Header with Export Button */}
          <div className="sub-row-header flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
            <div className="sub-row-title text-left text-gray-700 flex items-center gap-1">
              <i className="fas fa-users text-[#222fb9] text-xs"></i>
              <span className="text-xs font-bold">
                User Call Logs — {dealer?.dealerName || "Unknown Dealer"}
              </span>
            </div>
            <button
              className="btn-export px-3 py-1 bg-[#222fb9] cursor-pointer border-gray-300 rounded text-xs font-medium text-white hover:bg-blue-700 flex items-center gap-1 transition-colors"
              onClick={exportUserLogsToCSV}
            >
              <i className="fas fa-download text-[10px]"></i>
              Export CSV
            </button>
          </div>

          <div className="sub-table-container border border-gray-300 rounded-sm bg-white overflow-hidden">
            {/* Complete table with sticky header and first column */}
            <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
              <table className="sub-table w-full min-w-[600px]">
                <thead className="bg-gray-100 sticky top-0 z-10">
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap sticky left-0 bg-gray-100 z-20">
                      User
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                      Total
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                      Outgoing
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                      Incoming
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                      Connected
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                      Declined
                    </th>
                    <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-gray-300 whitespace-nowrap">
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
                        {/* User Column - Sticky Left */}
                        <td className="px-2 py-1 text-left border-b border-r border-gray-300 whitespace-nowrap bg-inherit z-10">
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="font-semibold text-xs text-gray-800">
                                {getUserName(user)}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Total calls */}
                        <td className="px-2 py-1 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div
                            className={`flex items-center justify-center gap-1 ${
                              getCallValue(user, "calls.total", 0) < 60
                                ? "text-red-600 font-bold"
                                : "text-gray-900 font-semibold"
                            }`}
                          >
                            {/* same SVG icon */}
                            <svg
                              className="w-2 h-2"
                              fill="currentColor"
                              viewBox="0 0 16 16"
                            >
                              <path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.568 17.568 0 0 0 4.168 6.608 17.569 17.569 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.678.678 0 0 0-.58-.122l-2.19.547a1.745 1.745 0 0 1-1.657-.459L5.482 8.062a1.745 1.745 0 0 1-.46-1.657l.548-2.19a.678.678 0 0 0-.122-.58L3.654 1.328zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.678.678 0 0 0 .178.643l2.457 2.457a.678.678 0 0 0 .644.178l2.189-.547a1.745 1.745 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.634 18.634 0 0 1-7.01-4.42 18.634 18.634 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877L1.885.511z" />
                            </svg>

                            {/* value */}
                            <span className="text-xs">
                              {getCallValue(user, "calls.total", 0)}
                            </span>
                          </div>
                        </td>

                        {/* Outgoing */}
                        <td className="px-2 py-1 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-green-600 text-xs font-semibold">
                            <span className="text-xs mr-1">↑</span>
                            {getCallValue(user, "calls.outgoing", 0)}
                          </div>
                        </td>

                        {/* Incoming */}
                        <td className="px-2 py-1 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-green-600 text-xs font-semibold">
                            <span className="text-xs mr-1">↓</span>
                            {getCallValue(user, "calls.incoming", 0)}
                          </div>
                        </td>

                        {/* Connected */}
                        <td className="px-2 py-1 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center">
                            <span
                              className={`flex items-center justify-center w-3 h-3 rounded-full text-white text-[10px] font-bold mr-1 ${
                                getCallValue(user, "calls.connected", 0) < 30
                                  ? "bg-red-500"
                                  : "bg-[#222fb9]"
                              }`}
                            >
                              ✓
                            </span>
                            <span
                              className={`text-xs font-semibold ${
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
                        <td className="px-2 py-1 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-red-600 text-xs font-semibold">
                            <span className="flex items-center justify-center w-3 h-3 rounded-full bg-red-500 text-white text-[10px] font-bold mr-1">
                              ✗
                            </span>
                            {getCallValue(user, "calls.declined", 0)}
                          </div>
                        </td>

                        {/* Duration */}
                        <td className="px-2 py-1 text-center border-b border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-gray-700 text-xs font-semibold">
                            {getCallValue(user, "calls.duration", "00:00")}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Enhanced Show More/Less for sub-rows */}
            {totalUsers > 10 && (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-2 bg-gray-50 border-t border-gray-200 gap-2">
                <div className="text-xs text-gray-600 font-medium order-2 sm:order-1">
                  Showing {Math.min(usersToShow, totalUsers)} of {totalUsers}{" "}
                  users
                </div>
                <div className="flex justify-end w-full sm:w-auto gap-2 order-1 sm:order-2">
                  {hasLessUsers && (
                    <button
                      className="px-3 py-1 bg-[#222fb9] text-white rounded-sm cursor-pointer hover:bg-blue-700 transition-colors font-bold gap-1 text-xs flex items-center"
                      onClick={showLessUsers}
                    >
                      <i className="fas fa-chevron-up text-xs mr-1"></i>
                      Show Less
                    </button>
                  )}
                  {hasMoreUsers && (
                    <button
                      className="px-3 py-1 bg-[#222fb9] text-white rounded-sm cursor-pointer hover:bg-blue-700 transition-colors font-bold gap-1 text-xs flex items-center"
                      onClick={loadMoreUsers}
                    >
                      <i className="fas fa-chevron-down text-xs mr-1"></i>
                      Show More
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Show message when all users are loaded */}
            {!hasMoreUsers && totalUsers > 10 && (
              <div className="flex justify-center items-center p-2 bg-gray-50 border-t border-gray-200">
                <div className="text-xs text-gray-600 font-medium">
                  All {totalUsers} users are displayed
                </div>
              </div>
            )}
          </div>
        </div>
      </td>
    </tr>
  );
};

export default UserCallLogsSubTable;
