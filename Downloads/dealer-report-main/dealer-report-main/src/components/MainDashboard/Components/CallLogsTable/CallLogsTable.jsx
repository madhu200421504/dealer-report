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
  loadingUsers,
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
  const [selectedDealerForModal, setSelectedDealerForModal] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalUserData, setModalUserData] = useState([]);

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
      if (loadingUsers.loading !== undefined) {
        return Boolean(loadingUsers.loading);
      }
      if (loadingUsers.isLoading !== undefined) {
        return Boolean(loadingUsers.isLoading);
      }
      return Object.keys(loadingUsers).length > 0;
    }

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
  }, [dealers, selectedDealers, userCallLogs, isLoading]);

  // Load dealer calls data
  useEffect(() => {
    if (dealers && dealers.length > 0 && onGetDealerCalls) {
      const callsData = {};
      dealers.forEach((dealer) => {
        const dealerId = dealer.dealerId || dealer.id;
        const calls = onGetDealerCalls(dealer);
        callsData[dealerId] = calls;
      });
      setDealerCallsData(callsData);
    }
  }, [dealers, onGetDealerCalls]);

  // FIXED: Handle dealer click to open modal - PROPER API CALL
  // const handleDealerClick = async (dealer) => {
  //   console.log("🔄 Opening modal for dealer:", dealer.dealerName);
  //   console.log("🔄 Dealer ID:", dealer.dealerId || dealer.id);

  //   const dealerId = dealer.dealerId || dealer.id;

  //   if (!dealerId) {
  //     console.error("❌ No dealer ID found for dealer:", dealer);
  //     alert("Error: No dealer ID found");
  //     return;
  //   }

  //   setSelectedDealerForModal(dealer);
  //   setModalLoading(true);
  //   setIsModalOpen(true);

  //   // Clear previous data
  //   setModalUserData([]);

  //   // Explicitly call the API here with proper dealer ID
  //   if (onGetSortedCallLogs) {
  //     try {
  //       console.log(
  //         "🔄 Calling onGetSortedCallLogs API for dealer ID:",
  //         dealerId
  //       );

  //       // Call the API function with dealer ID
  //       const userData = await onGetSortedCallLogs(dealerId);

  //       console.log("✅ API Response received:", userData);

  //       if (Array.isArray(userData)) {
  //         setModalUserData(userData);
  //         console.log(`✅ Loaded ${userData.length} user records`);
  //       } else {
  //         console.error("❌ API returned non-array data:", userData);
  //         setModalUserData([]);
  //       }
  //     } catch (error) {
  //       console.error("❌ Error calling onGetSortedCallLogs:", error);
  //       alert("Error loading user call data. Please try again.");
  //       setModalUserData([]);
  //     } finally {
  //       setModalLoading(false);
  //     }
  //   } else {
  //     console.error("❌ onGetSortedCallLogs function not available");
  //     alert("Error: API function not available");
  //     setModalLoading(false);
  //   }
  // };
  // FIXED: Handle dealer click to open modal - with data type
  const handleDealerClick = async (dealer) => {
    console.log("🔄 Opening modal for dealer:", dealer.dealerName);
    console.log("🔄 Dealer ID:", dealer.dealerId || dealer.id);
    console.log("🔄 Current data type:", dealerSummaryCallsDataType);

    const dealerId = dealer.dealerId || dealer.id;

    if (!dealerId) {
      console.error("❌ No dealer ID found for dealer:", dealer);
      alert("Error: No dealer ID found");
      return;
    }

    setSelectedDealerForModal(dealer);
    setModalLoading(true);
    setIsModalOpen(true);
    setModalUserData([]);

    if (onGetSortedCallLogs) {
      try {
        console.log(
          "🔄 Calling onGetSortedCallLogs API for dealer ID:",
          dealerId
        );

        // FIX: Pass the current data type to the API call
        const userData = await onGetSortedCallLogs(
          dealerId,
          dealerSummaryCallsDataType
        );

        console.log("✅ API Response received:", userData);

        if (Array.isArray(userData)) {
          setModalUserData(userData);
          console.log(`✅ Loaded ${userData.length} user records`);
        } else {
          console.error("❌ API returned non-array data:", userData);
          setModalUserData([]);
        }
      } catch (error) {
        console.error("❌ Error calling onGetSortedCallLogs:", error);
        alert("Error loading user call data. Please try again.");
        setModalUserData([]);
      } finally {
        setModalLoading(false);
      }
    } else {
      console.error("❌ onGetSortedCallLogs function not available");
      alert("Error: API function not available");
      setModalLoading(false);
    }
  };
  // Close modal - FIXED: Proper cleanup
  const handleCloseModal = () => {
    console.log("🔴 Closing modal, cleaning up...");
    setIsModalOpen(false);
    setSelectedDealerForModal(null);
    setModalLoading(false);
    setModalUserData([]);
  };

  // Direct data access function
  // const getDealerCalls = (dealer) => {
  //   const dealerId = dealer.dealerId || dealer.id;

  //   if (dealerCallsData[dealerId]) {
  //     return dealerCallsData[dealerId];
  //   }

  //   if (onGetDealerCalls) {
  //     const calls = onGetDealerCalls(dealer);
  //     return calls;
  //   }

  //   return {
  //     totalCalls: 0,
  //     outgoing: 0,
  //     incoming: 0,
  //     connectedCalls: 0,
  //     declined: 0,
  //     duration: "00:00",
  //   };
  // };
  // FIXED: Direct data access function with data type filtering
  const getDealerCalls = (dealer) => {
    const dealerId = dealer.dealerId || dealer.id;

    // Get the raw dealer calls data
    let rawCallsData = dealerCallsData[dealerId];

    if (!rawCallsData && onGetDealerCalls) {
      rawCallsData = onGetDealerCalls(dealer);
    }

    // If no data found, return defaults
    if (!rawCallsData) {
      return {
        totalCalls: 0,
        outgoing: 0,
        incoming: 0,
        connectedCalls: 0,
        declined: 0,
        duration: "00:00",
      };
    }

    console.log("📊 Raw dealer data for", dealer.dealerName, ":", rawCallsData);
    console.log("📊 Current data type:", dealerSummaryCallsDataType);

    // FIX: Filter data based on dealerSummaryCallsDataType
    switch (dealerSummaryCallsDataType) {
      case "enquiries":
        // Return enquiries data or fallback to raw data
        if (rawCallsData.enquiries) {
          console.log("📊 Using enquiries data");
          return {
            totalCalls: rawCallsData.enquiries.totalCalls || 0,
            outgoing: rawCallsData.enquiries.outgoing || 0,
            incoming: rawCallsData.enquiries.incoming || 0,
            connectedCalls: rawCallsData.enquiries.connectedCalls || 0,
            declined: rawCallsData.enquiries.declined || 0,
            duration: rawCallsData.enquiries.duration || "00:00",
            avgConnected: rawCallsData.enquiries.avgConnected || 0,
            callsAbove1Min: rawCallsData.enquiries.callsAbove1Min || 0,
          };
        }
        break;

      case "coldcalls":
        // Return coldcalls data or fallback to raw data
        if (rawCallsData.coldcalls) {
          console.log("📊 Using coldcalls data");
          return {
            totalCalls: rawCallsData.coldcalls.totalCalls || 0,
            outgoing: rawCallsData.coldcalls.outgoing || 0,
            incoming: rawCallsData.coldcalls.incoming || 0,
            connectedCalls: rawCallsData.coldcalls.connectedCalls || 0,
            declined: rawCallsData.coldcalls.declined || 0,
            duration: rawCallsData.coldcalls.duration || "00:00",
            avgConnected: rawCallsData.coldcalls.avgConnected || 0,
            callsAbove1Min: rawCallsData.coldcalls.callsAbove1Min || 0,
          };
        }
        break;

      case "combinedCalls":
        // Return combinedCalls data or fallback to raw data
        if (rawCallsData.combinedCalls) {
          console.log("📊 Using combinedCalls data");
          const combined = rawCallsData.combinedCalls;
          return {
            totalCalls: combined.totalCalls || 0,
            outgoing: combined.outgoing || 0,
            incoming: combined.incoming || 0,
            connectedCalls: combined.connectedCalls || 0,
            declined: combined.declined || 0,
            duration: combined.duration
              ? formatDuration(combined.duration)
              : "00:00",
            avgConnected: combined.avgConnected || 0,
            callsAbove1Min: combined.callsAbove1Min || 0,
          };
        }
        break;

      default:
        console.log("📊 Using default data");
        break;
    }

    // Fallback: return raw data structure (assuming it has the expected properties)
    console.log("📊 Using fallback raw data");
    return {
      totalCalls: rawCallsData.totalCalls || 0,
      outgoing: rawCallsData.outgoing || 0,
      incoming: rawCallsData.incoming || 0,
      connectedCalls: rawCallsData.connectedCalls || 0,
      declined: rawCallsData.declined || 0,
      duration: rawCallsData.duration || "00:00",
      avgConnected: rawCallsData.avgConnected || 0,
      callsAbove1Min: rawCallsData.callsAbove1Min || 0,
    };
  };

  // Add this helper function to format duration from seconds to HH:MM
  const formatDuration = (seconds) => {
    if (typeof seconds === "number") {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}`;
    }
    return seconds || "00:00";
  };
  // Dealer Call Summary Table Component for Modal
  const DealerCallSummaryTable = ({ dealer }) => {
    const dealerCalls = getDealerCalls(dealer);

    // Calculate additional metrics
    const dealerSummaryData = {
      totalCalls: dealerCalls?.totalCalls || 0,
      outgoing: dealerCalls?.outgoing || 0,
      incoming: dealerCalls?.incoming || 0,
      connectedCalls: dealerCalls?.connectedCalls || 0,
      rejected: dealerCalls?.declined || 0,
      duration: dealerCalls?.duration || "00:00",
      avgConnected: dealerCalls?.avgConnected || 0,
      callsAbove1Min: dealerCalls?.callsAbove1Min || 0,
    };

    return (
      <div className="mb-4 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-800 mb-2 px-1">
          Dealer Call Summary - {dealer.dealerName}
        </h3>

        <div
          className="overflow-x-auto border border-gray-200 rounded-sm"
          style={{
            scrollbarWidth: "thin",
            scrollbarColor: "#d1d5db #f3f4f6",
          }}
        >
          <style>{`
            .overflow-x-auto::-webkit-scrollbar {
              height: 6px;
            }
            .overflow-x-auto::-webkit-scrollbar-track {
              background: #f3f4f6;
              border-radius: 3px;
            }
            .overflow-x-auto::-webkit-scrollbar-thumb {
              background: #d1d5db;
              border-radius: 3px;
            }
            .overflow-x-auto::-webkit-scrollbar-thumb:hover {
              background: #9ca3af;
            }
          `}</style>
          <table className="w-full border-collapse text-xs min-w-max bg-white">
            <thead>
              <tr className="bg-gray-100 border-b border-gray-300">
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Total Calls
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Outgoing
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Incoming
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Connected
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Declined
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Duration
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                  Avg Duration
                </th>
                <th className="px-3 py-2 text-center font-semibold text-gray-700 whitespace-nowrap">
                  Calls Above 1 Min
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white border-b border-gray-200">
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                  {dealerSummaryData.totalCalls || 0}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                  {dealerSummaryData.outgoing || 0}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                  {dealerSummaryData.incoming || 0}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                  {dealerSummaryData.connectedCalls || 0}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-red-600">
                  {dealerSummaryData.rejected || 0}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-gray-700">
                  {dealerSummaryData.duration || "00:00"}
                </td>
                <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-gray-700">
                  {dealerSummaryData.avgConnected
                    ? Number(dealerSummaryData.avgConnected).toFixed(2)
                    : 0}
                </td>
                <td className="px-3 py-2 text-center font-semibold text-gray-700">
                  {dealerSummaryData.callsAbove1Min || 0}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const getSortedDealersForCallLogs = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;

    if (!list || list.length === 0) {
      return [];
    }

    const sorted = [...list].sort((a, b) => {
      const dealerCallsA = getDealerCalls(a);
      const dealerCallsB = getDealerCalls(b);
      const totalA = dealerCallsA?.totalCalls ?? 0;
      const totalB = dealerCallsB?.totalCalls ?? 0;
      return totalB - totalA;
    });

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

  // Helper function for chart data (you might need to implement this)
  const getChartData = () => {
    // Implement your chart data logic here
    return [];
  };

  const sortedDealers = getSortedDealersForCallLogs();
  const displayedDealers = sortedDealers.slice(0, tableLength);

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
                {/* <button
                  className={`nav-button px-2 py-1 cursor-pointer text-xs font-bold hover:bg-gray-300 ${
                    dealerSummaryCallsViewType === "table"
                      ? "bg-[#222fb9] text-white"
                      : "bg-white text-[#222fb9] hover:bg-blue-50"
                  }`}
                  onClick={() => onSetDealerSummaryCallsViewType("table")}
                >
                  <i className="fas fa-table mr-1 text-xs"></i>
                  Table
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
                      const dealerCalls = getDealerCalls(dealer);

                      return (
                        <tr
                          key={dealerId}
                          className={`table-row hover:bg-blue-50 transition-colors dealer-row ${
                            index % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }`}
                        >
                          {/* Dealer Name Column - Clickable for Modal */}

                          <td className="sticky left-0 bg-inherit z-10 border-r border-gray-200 px-3 py-2 text-left text-gray-900 min-w-[100px]">
                            <button
                              className="dealer-name-btn flex items-center gap-1 cursor-pointer text-[#222fb9] hover:text-[#1a259c] transition-colors w-full text-left group"
                              onClick={() => handleDealerClick(dealer)}
                            >
                              <i className="fas fa-external-link-alt text-xs"></i>
                              <span className="font-semibold text-xs truncate hover:underline">
                                {dealer.dealerName}
                              </span>
                              <i className="fas fa-chevron-right text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"></i>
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
                          {/* Other table cells remain the same */}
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
                          <td className="px-2 py-2 text-center whitespace-nowrap">
                            <div className="flex items-center justify-center text-gray-700">
                              <span className="text-xs font-semibold">
                                {dealerCalls.duration}
                              </span>
                            </div>
                          </td>
                        </tr>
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
                      className="btn btn-primary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm hover:bg-gray-300 transition-colors font-bold flex items-center gap-1 text-xs"
                      onClick={() => setTableLength((prev) => prev + 10)}
                    >
                      <i className="fas fa-chevron-down text-xs"></i>
                      Show More
                    </button>
                  )}
                  {tableLength > 10 && sortedDealers.length > 10 && (
                    <button
                      className="btn btn-secondary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm hover:bg-gray-300 transition-colors font-bold flex items-center gap-1 text-xs"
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

      {/* Popup Modal for User Call Logs - UPDATED STYLING */}
      {/* Popup Modal for User Call Logs - UPDATED BACKGROUND */}
      {/* Popup Modal for User Call Logs - UPDATED BACKGROUND */}
      {isModalOpen && selectedDealerForModal && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm p-4"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-lg shadow-xl w-full max-w-7xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 bg-white flex-shrink-0">
              <div className="flex items-center gap-3">
                <i className="fas fa-users text-xl text-[#222fb9]"></i>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    User Call Logs — {selectedDealerForModal.dealerName}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Dealer ID:{" "}
                    {selectedDealerForModal.dealerId ||
                      selectedDealerForModal.id}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-gray-700 text-2xl font-bold bg-gray-100 hover:bg-gray-200 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              >
                ×
              </button>
            </div>
            {/* Modal Body - Scrollable */}
            <div className="p-6 overflow-auto flex-1">
              {/* Dealer Call Summary Table */}
              <DealerCallSummaryTable dealer={selectedDealerForModal} />

              {modalLoading ? (
                <div className="flex flex-col items-center justify-center p-8">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#222fb9] mb-4"></div>
                  <div className="text-gray-600 text-lg">
                    Loading user call data for{" "}
                    {selectedDealerForModal.dealerName}...
                  </div>
                </div>
              ) : (
                <UserCallLogsSubTable
                  dealer={selectedDealerForModal}
                  userCallLogs={modalUserData}
                  onGetSortedCallLogs={onGetSortedCallLogs}
                  isModal={true}
                  skipAutoLoad={true}
                  dealerSummaryCallsDataType={dealerSummaryCallsDataType} // ✅ ADD THIS PROP
                />
              )}
            </div>
            {/* Modal Footer - Always visible */}
            <div className="flex justify-end p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
              <button
                onClick={handleCloseModal}
                className="px-6 py-2 bg-[#222fb9] text-white rounded cursor-pointer hover:bg-[#1a259c] transition-colors font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CallLogsTable;
