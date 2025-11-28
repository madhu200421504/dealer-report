import React, { useState, useEffect } from "react";
import BarChart from "./BarChart";
import UserCallLogsSubTable from "./UserCallLogsSubTable";

const CallLogsTable = ({
  dealers,
  selectedDealers,
  tableLength,
  setTableLength,
  expandedCallLogsRows,
  userCallLogs,
  loadingUsers, // This is coming as Object instead of boolean
  dealerSummaryCallsViewType,
  dealerSummaryCallsDataType,
  onToggleCallLogsRow,
  onSetDealerSummaryCallsViewType,
  onSetDealerSummaryCallsDataType,
  onGetDealerCalls,
  onGetSortedCallLogs,
  onExpandAllCallLogsRows,
  onCollapseAllCallLogsRows,
  areAllCallLogsRowsExpanded,
}) => {
  const [dealerCallsData, setDealerCallsData] = useState({});
  const [localLoading, setLocalLoading] = useState(false);

  // Fix loadingUsers prop - handle both boolean and object cases
  const isLoading = React.useMemo(() => {
    console.log("📞 Raw loadingUsers prop:", loadingUsers);
    console.log("📞 Type of loadingUsers:", typeof loadingUsers);

    // Handle different cases for loadingUsers
    if (loadingUsers === undefined || loadingUsers === null) {
      return false;
    }

    if (typeof loadingUsers === "boolean") {
      return loadingUsers;
    }

    if (typeof loadingUsers === "object") {
      // If it's an object, check if it has any truthy values that indicate loading
      if (loadingUsers.loading !== undefined) {
        return Boolean(loadingUsers.loading);
      }
      if (loadingUsers.isLoading !== undefined) {
        return Boolean(loadingUsers.isLoading);
      }
      // If it's an empty object, assume not loading
      return Object.keys(loadingUsers).length > 0;
    }

    // Default case
    return Boolean(loadingUsers);
  }, [loadingUsers]);

  // Debug logs
  useEffect(() => {
    console.log("📞 CallLogsTable - Total dealers:", dealers?.length);
    console.log(
      "📞 CallLogsTable - Selected dealers:",
      selectedDealers?.length
    );
    console.log("📞 CallLogsTable - userCallLogs:", userCallLogs);
    console.log(
      "📞 CallLogsTable - expandedCallLogsRows:",
      expandedCallLogsRows
    );
    console.log("📞 CallLogsTable - Final isLoading:", isLoading);

    // Check if onGetDealerCalls function exists and works
    if (dealers && dealers.length > 0 && onGetDealerCalls) {
      console.log("🔄 Testing onGetDealerCalls function...");
      const testDealer = dealers[0];
      const testResult = onGetDealerCalls(testDealer);
      console.log("📞 Test result for first dealer:", testResult);
    }
  }, [
    dealers,
    selectedDealers,
    userCallLogs,
    expandedCallLogsRows,
    onGetDealerCalls,
    isLoading,
  ]);

  // Load dealer calls data
  useEffect(() => {
    if (dealers && dealers.length > 0 && onGetDealerCalls) {
      const callsData = {};
      dealers.forEach((dealer) => {
        const dealerId = dealer.dealerId || dealer.id;
        const calls = onGetDealerCalls(dealer);
        console.log(`📞 Data for ${dealer.dealerName}:`, calls);
        callsData[dealerId] = calls;
      });
      setDealerCallsData(callsData);
      console.log("📞 All dealer calls data:", callsData);
    }
  }, [dealers, onGetDealerCalls]);

  // Direct data access function
  const getDealerCalls = (dealer) => {
    const dealerId = dealer.dealerId || dealer.id;

    // Method 1: Check if we have pre-loaded data
    if (dealerCallsData[dealerId]) {
      return dealerCallsData[dealerId];
    }

    // Method 2: Use the function directly
    if (onGetDealerCalls) {
      const calls = onGetDealerCalls(dealer);
      return calls;
    }

    // Fallback: Return empty data
    return {
      totalCalls: 0,
      outgoing: 0,
      incoming: 0,
      connectedCalls: 0,
      declined: 0,
      duration: "00:00",
    };
  };

  const getSortedDealersForCallLogs = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;
    console.log("📞 getSortedDealersForCallLogs - Input list:", list?.length);

    if (!list || list.length === 0) {
      return [];
    }

    const sorted = [...list].sort((a, b) => {
      const dealerCallsA = getDealerCalls(a);
      const dealerCallsB = getDealerCalls(b);
      const totalA = dealerCallsA?.totalCalls ?? 0;
      const totalB = dealerCallsB?.totalCalls ?? 0;

      console.log(
        `📞 Sorting dealers: ${a.dealerName} (${totalA}) vs ${b.dealerName} (${totalB})`
      );
      return totalB - totalA;
    });

    console.log(
      "📞 Sorted dealers for call logs:",
      sorted.map((d) => ({
        name: d.dealerName,
        calls: getDealerCalls(d),
      }))
    );
    return sorted;
  };

  // Enhanced CSV Export Function
  const exportToCSV = () => {
    try {
      const dealersData = getSortedDealersForCallLogs().slice(0, tableLength);

      if (!dealersData || dealersData.length === 0) {
        alert("No data available to export");
        return;
      }

      console.log("📞 Exporting CSV for dealers:", dealersData.length);

      const headers = [
        "Dealer Name",
        "Total Calls",
        "Outgoing Calls",
        "Incoming Calls",
        "Connected Calls",
        "Declined Calls",
        "Total Duration",
      ];

      const csvRows = dealersData.map((dealer) => {
        const dealerCalls = getDealerCalls(dealer);
        return [
          `"${(dealer.dealerName || "Unknown Dealer").replace(/"/g, '""')}"`,
          dealerCalls?.totalCalls || 0,
          dealerCalls?.outgoing || 0,
          dealerCalls?.incoming || 0,
          dealerCalls?.connectedCalls || 0,
          dealerCalls?.declined || 0,
          `"${dealerCalls?.duration || "00:00"}"`,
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
        `dealer-calls-summary-${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("❌ Error exporting CSV:", error);
      alert("Error exporting data. Please check console for details.");
    }
  };

  const sortedDealers = getSortedDealersForCallLogs();
  const displayedDealers = sortedDealers.slice(0, tableLength);

  console.log("📞 Final displayed dealers:", displayedDealers.length);
  console.log("📞 Is loading?", isLoading);

  return (
    <div className="table-section bg-white rounded-lg shadow-sm border border-gray-200 mx-auto w-full overflow-hidden">
      {/* Compact Table Header */}
      <div className="table-header px-3 py-2 border-b border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div>
          <h2 className="table-title text-xs font-bold text-gray-900">
            Dealer Summary — Calls
          </h2>
        </div>

        {/* Only show actions when not loading */}
        {!isLoading && (
          <div className="table-actions flex items-center gap-2 w-full sm:w-auto">
            <div id="tabs" className="flex gap-1 flex-wrap">
              {/* Compact Table & Chart Tabs */}
              <div className="nav-button-group font-bold rounded-sm overflow-hidden flex">
                <button
                  className={`nav-button px-2 py-1 cursor-pointer text-xs font-bold hover:bg-gray-300 ${
                    dealerSummaryCallsViewType === "table"
                      ? "bg-[#222fb9] text-white"
                      : "bg-white text-[#222fb9] hover:bg-blue-50"
                  }`}
                  onClick={() => onSetDealerSummaryCallsViewType("table")}
                >
                  <i className="fas fa-table mr-1 text-xs"></i>
                  Table
                </button>
                {/* <button
                  className={`nav-button px-2 py-1 cursor-pointer text-xs font-bold hover:bg-gray-300 ${
                    dealerSummaryCallsViewType === 'chart'
                      ? 'bg-[#222fb9] text-white'
                      : 'bg-white text-[#222fb9] hover:bg-blue-50'
                  }`}
                  onClick={() => onSetDealerSummaryCallsViewType('chart')}
                >
                  <i className="fas fa-chart-line mr-1 text-xs"></i>
                  Chart
                </button> */}
              </div>

              {/* Compact Data Type Dropdown */}
              <div className="nav-button-group">
                <select
                  value={dealerSummaryCallsDataType}
                  onChange={(e) =>
                    onSetDealerSummaryCallsDataType(e.target.value)
                  }
                  className="time-dropdown px-2 py-1 cursor-pointer text-xs font-semibold border border-gray-300 rounded-sm bg-white hover:bg-gray-300 text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#222fb9] focus:border-transparent w-full"
                >
                  <option value="enquiries">Enquiries</option>
                  <option value="coldcalls">Cold Calls</option>
                  <option value="combinedCalls">Both</option>
                </select>
              </div>
            </div>

            {dealerSummaryCallsViewType === "table" && (
              <button
                className="btn-export px-3 py-1 bg-[#222fb9] cursor-pointer border-gray-300 rounded text-xs font-medium text-white hover:bg-gray-300 flex items-center gap-1 transition-colors"
                onClick={exportToCSV}
              >
                <i className="fas fa-download text-[10px]"></i>
                Export CSV
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#222fb9] mb-4"></div>
          <div className="text-gray-500 text-sm">Loading call logs data...</div>
        </div>
      ) : dealerSummaryCallsViewType === "table" ? (
        <div className="table-container p-2">
          {displayedDealers.length === 0 ? (
            <div className="flex justify-center items-center p-8">
              <div className="text-gray-500 text-sm">
                {dealers && dealers.length > 0
                  ? "No call data found for dealers"
                  : "No dealers found"}
              </div>
            </div>
          ) : (
            <>
              <div className="table-scroll overflow-auto">
                <table className="data-table calls-table w-full compact-table min-w-[800px]">
                  <thead className="table-thead bg-gray-50">
                    <tr>
                      <th className="px-2 py-2 text-left text-xs font-semibold text-gray-900 border-r border-gray-200 sticky left-0 bg-gray-50 z-20">
                        Dealer
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                        Total
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                        Outgoing
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                        Incoming
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                        Connected
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                        Declined
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 whitespace-nowrap">
                        Duration
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedDealers.map((dealer, index) => {
                      const dealerId = dealer.dealerId || dealer.id;
                      const isExpanded = expandedCallLogsRows.has(dealerId);
                      const dealerCalls = getDealerCalls(dealer);

                      console.log(
                        `📞 Rendering row for ${dealer.dealerName}:`,
                        dealerCalls
                      );

                      return (
                        <React.Fragment key={dealerId}>
                          <tr
                            className={`table-row hover:bg-blue-50 transition-colors dealer-row ${
                              index % 2 === 0 ? "bg-white" : "bg-gray-50"
                            }`}
                          >
                            {/* Dealer Name Column - Left Aligned */}
                            <td className="sticky left-0 bg-inherit z-10 border-r border-gray-200 px-3 py-2 text-left text-gray-900 min-w-[100px]">
                              <button
                                className="expand-btn flex items-center gap-1 cursor-pointer text-[#222fb9] hover:text-[#1a259c] transition-colors w-full text-left"
                                onClick={(e) => onToggleCallLogsRow(e, dealer)}
                              >
                                <i
                                  className={`fas ${
                                    isExpanded
                                      ? "fa-chevron-down"
                                      : "fa-chevron-right"
                                  } text-xs`}
                                ></i>
                                <span className="font-semibold text-xs truncate">
                                  {dealer.dealerName}
                                </span>
                              </button>
                            </td>

                            {/* Total calls */}
                            <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                              <div
                                className={`flex items-center justify-center gap-1 ${
                                  dealerCalls.totalCalls < 60
                                    ? "text-red-600 font-bold"
                                    : "text-gray-900 font-semibold"
                                }`}
                              >
                                <svg
                                  className="w-2 h-2"
                                  fill="currentColor"
                                  viewBox="0 0 16 16"
                                >
                                  <path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.568 17.568 0 0 0 4.168 6.608 17.569 17.569 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.678.678 0 0 0-.58-.122l-2.19.547a1.745 1.745 0 0 1-1.657-.459L5.482 8.062a1.745 1.745 0 0 1-.46-1.657l.548-2.19a.678.678 0 0 0-.122-.58L3.654 1.328zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.678.678 0 0 0 .178.643l2.457 2.457a.678.678 0 0 0 .644.178l2.189-.547a1.745 1.745 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.634 18.634 0 0 1-7.01-4.42 18.634 18.634 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877L1.885.511z" />
                                </svg>
                                <span className="text-xs">
                                  {dealerCalls.totalCalls}
                                </span>
                              </div>
                            </td>

                            {/* Outgoing */}
                            <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                              <div className="flex items-center justify-center text-green-600">
                                <span className="text-xs mr-0.5 font-semibold">
                                  ↑
                                </span>
                                <span className="text-xs font-semibold">
                                  {dealerCalls.outgoing}
                                </span>
                              </div>
                            </td>

                            {/* Incoming */}
                            <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                              <div className="flex items-center justify-center text-green-600">
                                <span className="text-xs mr-0.5 font-semibold">
                                  ↓
                                </span>
                                <span className="text-xs font-semibold">
                                  {dealerCalls.incoming}
                                </span>
                              </div>
                            </td>

                            {/* Connected */}
                            <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                              <div className="flex items-center justify-center">
                                <span
                                  className={`flex items-center justify-center w-3 h-3 rounded-full text-white text-[10px] font-bold mr-1 ${
                                    dealerCalls.connectedCalls < 30
                                      ? "bg-red-500"
                                      : "bg-[#222fb9]"
                                  }`}
                                >
                                  ✓
                                </span>
                                <span
                                  className={`text-xs font-semibold ${
                                    dealerCalls.connectedCalls < 30
                                      ? "text-red-500"
                                      : "text-[#222fb9]"
                                  }`}
                                >
                                  {dealerCalls.connectedCalls}
                                </span>
                              </div>
                            </td>

                            {/* Declined */}
                            <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                              <div className="flex items-center justify-center">
                                <span className="flex items-center justify-center w-3 h-3 rounded-full bg-red-500 text-white text-[10px] font-bold mr-1">
                                  ✗
                                </span>
                                <span className="text-red-500 text-xs font-semibold">
                                  {dealerCalls.declined}
                                </span>
                              </div>
                            </td>

                            {/* Duration */}
                            <td className="px-2 py-2 text-center whitespace-nowrap">
                              <div className="flex items-center justify-center text-gray-700">
                                <span className="text-xs font-semibold">
                                  {dealerCalls.duration}
                                </span>
                              </div>
                            </td>
                          </tr>

                          {/* User call logs sub-row - ALWAYS SHOW WHEN EXPANDED */}
                          {isExpanded && (
                            <UserCallLogsSubTable
                              dealer={dealer}
                              userCallLogs={userCallLogs[dealerId]}
                              onGetSortedCallLogs={onGetSortedCallLogs}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Compact Show More/Less buttons */}
              <div className="flex flex-col sm:flex-row justify-between items-center mt-2 gap-2">
                <div className="text-xs font-semibold text-gray-500">
                  Showing {Math.min(tableLength, sortedDealers.length)} of{" "}
                  {sortedDealers.length} dealers
                </div>
                <div className="flex gap-1 self-end sm:self-auto">
                  {tableLength < sortedDealers.length && (
                    <button
                      className="btn btn-primary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm  hover:bg-gray-300 transition-colors font-bold flex items-center gap-1 text-xs"
                      onClick={() => setTableLength((prev) => prev + 10)}
                    >
                      <i className="fas fa-chevron-down text-xs"></i>
                      Show More
                    </button>
                  )}
                  {tableLength > 10 && sortedDealers.length > 10 && (
                    <button
                      className="btn btn-secondary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm  hover:bg-gray-300 transition-colors font-bold flex items-center gap-1 text-xs"
                      onClick={() => setTableLength(10)}
                    >
                      <i className="fas fa-chevron-up text-xs"></i>
                      Show Less
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="p-2">
          <BarChart
            data={getChartData()}
            title="Dealer-wise Calls Analysis"
            height={500}
            showLegend={true}
          />
        </div>
      )}
    </div>
  );
};

export default CallLogsTable;
