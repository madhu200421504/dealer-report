import React, { useState } from "react";

const UserCallLogsSubTable = ({
  dealer,
  userCallLogs,
  onGetSortedCallLogs,
}) => {
  const [usersToShow, setUsersToShow] = useState(10);
  const [selectedUser, setSelectedUser] = useState(null);

  const onViewDetails = (user) => {
    setSelectedUser(user);
  };

  const closePopup = () => {
    setSelectedUser(null);
  };

  const loadMoreUsers = () => {
    setUsersToShow((prev) => prev + 10);
  };

  const showLessUsers = () => {
    setUsersToShow(10);
  };

  const exportUserLogsToCSV = () => {
    if (!dealer || !onGetSortedCallLogs) return;

    const userLogsData = onGetSortedCallLogs(dealer.dealerId);

    const headers = [
      "User Name",
      "Total Calls",
      "Outgoing Calls",
      "Incoming Calls",
      "Connected Calls",
      "Declined Calls",
      "Total Duration",
    ];

    const csvRows = userLogsData.map((user) => {
      return [
        `"${user.name.replace(/"/g, '""')}"`,
        user.calls.total || 0,
        user.calls.outgoing || 0,
        user.calls.incoming || 0,
        user.calls.connected || 0,
        user.calls.declined || 0,
        `"${user.calls.duration || "00:00"}"`,
      ];
    });

    const csvContent = [
      headers.join(","),
      ...csvRows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `user-calls-${dealer.dealerName.replace(/\s+/g, "-")}-${
        new Date().toISOString().split("T")[0]
      }.csv`
    );
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle missing props gracefully
  if (!dealer || !onGetSortedCallLogs) {
    return (
      <tr className="sub-row bg-blue-25">
        <td colSpan={9} className="p-4 text-center text-gray-500">
          Loading user data...
        </td>
      </tr>
    );
  }

  const currentUsers = onGetSortedCallLogs(dealer.dealerId);
  const displayedUsers = currentUsers.slice(0, usersToShow);
  const totalUsers = currentUsers.length;
  const hasMoreUsers = usersToShow < totalUsers;
  const hasLessUsers = usersToShow > 10;

  return (
    <>
      <tr className="sub-row bg-blue-25">
        <td
          colSpan={9}
          className="sub-row-content p-0 border-t border-blue-200"
        >
          <div className="sub-row-inner p-2 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="sub-row-header flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 gap-2">
              <div className="sub-row-title text-left text-gray-700 flex items-center gap-1">
                <span className="text-xs font-bold">
                  User Call Logs — {dealer.dealerName}
                </span>
              </div>
              <button
                className="btn-export px-3 py-1 bg-[#222fb9] cursor-pointer border-gray-300 rounded text-xs font-medium text-white hover:bg-gray-300 flex items-center gap-1 transition-colors"
                onClick={exportUserLogsToCSV}
              >
                <i className="fas fa-download text-[10px]"></i>
                Export CSV
              </button>
            </div>

            <div className="sub-table-container border border-gray-300 rounded-sm bg-white overflow-hidden">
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
                      <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b  border-r border-gray-300 whitespace-nowrap">
                        Duration
                      </th>
                      <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r  border-gray-300 whitespace-nowrap">
                        Avg Duration
                      </th>
                      <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                        No. of Calls
                      </th>
                      <th className="px-3 py-3 text-center text-xs font-semibold text-gray-700 border-b border-r border-gray-300 whitespace-nowrap">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedUsers.map((user, userIndex) => (
                      <tr
                        key={user.userId}
                        className={`${
                          userIndex % 2 === 0 ? "bg-white" : "bg-gray-50"
                        } hover:bg-blue-50 transition-colors`}
                      >
                        <td className="px-3 py-2 text-left border-b border-r border-gray-300 whitespace-nowrap sticky left-0 bg-inherit z-10">
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="font-semibold text-xs text-gray-800">
                                {user.name}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              user.calls.total < 60
                                ? "text-red-600"
                                : "text-gray-800"
                            }`}
                          >
                            {user.calls.total}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-green-600 text-xs font-semibold">
                            <span className="text-xs mr-1">↑</span>
                            {user.calls.outgoing}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-green-600 text-xs font-semibold">
                            <span className="text-xs mr-1">↓</span>
                            {user.calls.incoming}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <span
                            className={`text-xs font-semibold ${
                              user.calls.connected < 30
                                ? "text-red-600"
                                : "text-gray-800"
                            }`}
                          >
                            {user.calls.connected}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-red-600 text-xs font-semibold">
                            <span className="text-xs mr-1">✗</span>
                            {user.calls.declined || 0}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-gray-700 text-xs font-semibold">
                            {user.calls.duration}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-gray-700 text-xs font-semibold">
                            {user.calls.avgConnected ?? 0}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <div className="flex items-center justify-center text-gray-700 text-xs font-semibold">
                            {user.calls?.callsAbove1Min ?? 0}
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center border-b border-r border-gray-300 whitespace-nowrap">
                          <button
                            className="text-[#222fb9] hover:text-[#1a259c] transition-colors"
                            title="More Options"
                            onClick={() => onViewDetails(user)}
                          >
                            <i className="fas fa-ellipsis-h text-sm"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {totalUsers > 10 && (
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-2 bg-gray-50 border-t border-gray-200 gap-2">
                  <div className="text-xs text-gray-600 font-medium order-2 sm:order-1">
                    Showing {Math.min(usersToShow, totalUsers)} of {totalUsers}{" "}
                    users
                  </div>
                  <div className="flex justify-end w-full sm:w-auto gap-2 order-1 sm:order-2">
                    {hasLessUsers && (
                      <button
                        className="px-3 py-1 bg-[#222fb9] text-white rounded-sm cursor-pointer hover:bg-gray-300 transition-colors font-bold gap-1 text-xs flex items-center"
                        onClick={showLessUsers}
                      >
                        <i className="fas fa-chevron-up text-xs mr-1"></i>
                        Show Less
                      </button>
                    )}
                    {hasMoreUsers && (
                      <button
                        className="px-3 py-1 bg-[#222fb9] text-white rounded-sm cursor-pointer hover:bg-gray-300 transition-colors font-bold gap-1 text-xs flex items-center"
                        onClick={loadMoreUsers}
                      >
                        <i className="fas fa-chevron-down text-xs mr-1"></i>
                        Show More
                      </button>
                    )}
                  </div>
                </div>
              )}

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

      {/* Popup Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-[4px]"
          style={{
            backgroundColor: "rgba(0, 0, 0, 0.5)", // same as your Angular example
          }}
          onClick={closePopup}
        >
          <div
            className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex justify-between items-center mb-4 border-b pb-3">
              <h2 className="text-lg font-bold text-gray-800">User Details</h2>
              <button
                onClick={closePopup}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            {/* User Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b">
                <div className="w-12 h-12 bg-[#222fb9] rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {selectedUser.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    User ID: {selectedUser.userId}
                  </p>
                </div>
              </div>

              {/* Call Statistics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Total Calls</p>
                  <p className="text-lg font-bold text-gray-800">
                    {selectedUser.calls.total}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Connected</p>
                  <p className="text-lg font-bold text-green-600">
                    {selectedUser.calls.connected}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Outgoing</p>
                  <p className="text-lg font-bold text-blue-600">
                    {selectedUser.calls.outgoing}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Incoming</p>
                  <p className="text-lg font-bold text-purple-600">
                    {selectedUser.calls.incoming}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Declined</p>
                  <p className="text-lg font-bold text-red-600">
                    {selectedUser.calls.declined || 0}
                  </p>
                </div>
                <div className="bg-gray-50 p-3 rounded">
                  <p className="text-xs text-gray-500 mb-1">Total Duration</p>
                  <p className="text-lg font-bold text-gray-800">
                    {selectedUser.calls.duration}
                  </p>
                </div>
              </div>

              {/* Additional Info */}
              {selectedUser.calls.avgDuration && (
                <div className="bg-blue-50 p-3 rounded border border-blue-200">
                  <p className="text-xs text-gray-600 mb-1">
                    Average Duration per Call
                  </p>
                  <p className="text-sm font-semibold text-gray-800">
                    {selectedUser.calls.avgConnected}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-6 flex gap-2">
              <button
                onClick={closePopup}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
              <button className="flex-1 px-4 py-2 bg-[#222fb9] text-white rounded hover:bg-[#1a259c] transition-colors font-medium">
                View Full Report
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default UserCallLogsSubTable;
