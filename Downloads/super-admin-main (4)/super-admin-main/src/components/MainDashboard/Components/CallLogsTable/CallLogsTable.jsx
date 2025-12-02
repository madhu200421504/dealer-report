import React from "react";
import { useState } from "react";
import BarChart from "./BarChart";
import html2canvas from "html2canvas";
import axios from "axios";

const CallLogsTable = ({
  dealers,
  selectedDealers,
  tableLength,
  setTableLength,
  expandedRow,
  userCallLogs,
  loadingUsers,
  dealerSummaryCallsViewType,
  dealerSummaryCallsDataType = "combinedCalls",
  onToggleCallLogsRow,
  onSetDealerSummaryCallsViewType,
  onSetDealerSummaryCallsDataType,
  onGetDealerCalls,
  onGetUserCalls,
  onGetSortedCallLogs,
  selectedTimePeriod,
}) => {
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loadingUserDetails, setLoadingUserDetails] = useState(false);
  const [popupDataType, setPopupDataType] = useState("combinedCalls");

  // ✅ ADDED: Number formatting function
  const formatNumber = (num) => {
    if (num === undefined || num === null) return "0";
    const number = typeof num === "string" ? parseFloat(num) : num;
    if (isNaN(number)) return "0";

    if (number >= 1000) {
      return number.toLocaleString("en-IN"); // Formats as 30,456
    }
    return number.toString();
  };

  // ✅ UPDATED: Helper function to format callsAbove1Min - PRESERVE EXISTING FORMAT
  const formatCallsAbove1Min = (callsData) => {
    if (!callsData && callsData !== 0) return "0";

    // If it's already in the format "25 (32.05%)", return as is
    if (
      typeof callsData === "string" &&
      callsData.includes("(") &&
      callsData.includes("%)")
    ) {
      return callsData;
    }

    // If it's just a number or number string, return without percentage
    if (typeof callsData === "number") {
      return callsData.toString();
    }

    if (typeof callsData === "string") {
      // Check if it's a plain number string
      if (!isNaN(parseFloat(callsData)) && isFinite(callsData)) {
        return callsData;
      }
      // If it has some other format, return as is
      return callsData;
    }

    return "0";
  };

  // ✅ UPDATED: Export users to CSV function with formatCallsAbove1Min
  const exportUsersToCSV = (users) => {
    if (!users || users.length === 0) return;

    const headers = [
      "User",
      "Total",
      "Outgoing",
      "Incoming",
      "Connected",
      "Declined",
      "Duration",
      "Avg Duration",
      "Calls w duration > 1m",
    ];

    const rows = users.map((user) => {
      const userCalls = getUserCallsForPopup(user);
      return [
        user.name,
        userCalls?.totalCalls || userCalls?.total || 0,
        userCalls?.outgoing || 0,
        userCalls?.incoming || 0,
        userCalls?.connected || userCalls?.connectedCalls || 0,
        userCalls?.declined || 0,
        `"${formatDuration(userCalls?.duration)}"`,
        userCalls?.avgConnected || 0,
        `"${formatCallsAbove1Min(userCalls?.callsAbove1Min)}"`,
      ];
    });

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute(
      "download",
      `${selectedDealer.dealerName}_${popupDataType}_UserCallLogs.csv`
    );
    link.setAttribute("href", encodedUri);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ✅ ADDED: Export user data to CSV
  const exportUserDataToCSV = () => {
    exportUsersToCSV(dealerUsers);
  };

  const getChartData = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;
    const sortedDealers = [...list].sort((a, b) => {
      const totalA = onGetDealerCalls(a)?.totalCalls ?? 0;
      const totalB = onGetDealerCalls(b)?.totalCalls ?? 0;
      return totalB - totalA;
    });

    return sortedDealers.map((dealer) => {
      const dealerCalls = onGetDealerCalls(dealer);
      return {
        id: dealer.dealerId,
        dealerName: dealer.dealerName,
        total: dealerCalls?.totalCalls || 0,
        outgoing: dealerCalls?.outgoing || 0,
        incoming: dealerCalls?.incoming || 0,
        connected: dealerCalls?.connectedCalls || 0,
        declined: dealerCalls?.declined || 0,
      };
    });
  };

  const getSortedDealersForCallLogs = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;
    return [...list].sort((a, b) => {
      const totalA = onGetDealerCalls(a)?.totalCalls ?? 0;
      const totalB = onGetDealerCalls(b)?.totalCalls ?? 0;
      return totalB - totalA;
    });
  };

  // ✅ UPDATED: Simplified duration formatting function - just return as is
  const formatDuration = (duration) => {
    if (!duration && duration !== 0) return "00:00";

    // If it's already formatted like "14h 16m 15s" or "00:00", return as is
    if (typeof duration === "string") {
      return duration;
    }

    // If it's a number, assume it's seconds and convert to HH:MM:SS
    if (typeof duration === "number") {
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const secs = Math.floor(duration % 60);

      if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
          .toString()
          .padStart(2, "0")}`;
      }
      return `${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }

    return "00:00";
  };

  // ✅ FIXED: Trigger user data loading when opening popup
  const onViewDealerDetails = async (dealer) => {
    setSelectedDealer(dealer);
    setPopupDataType(dealerSummaryCallsDataType);

    if (!userCallLogs[dealer.dealerId] && !loadingUsers[dealer.dealerId]) {
      const mockEvent = {
        preventDefault: () => {},
        stopPropagation: () => {},
      };
      await onToggleCallLogsRow(mockEvent, dealer);
    }
  };

  const closeDealerPopup = () => {
    setSelectedDealer(null);
    setSelectedUser(null);
    setUserDetails(null);
  };

  // ✅ NEW: Fetch detailed user call summary when action button clicked
  const onViewUserDetails = async (user) => {
    setSelectedUser(user);
    setLoadingUserDetails(true);
    setUserDetails(null);

    try {
      const token = localStorage.getItem("token");
      const type = selectedTimePeriod;

      const url = `https://dev.smartassistapp.in/api/superAdmin/dashboard/NoSM?dealer_id=${
        selectedDealer.dealerId
      }&user_id=${user.userId}&type=${type || "MTD"}`;

      console.log("🔍 Fetching user details from:", url);

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      console.log("📦 User details response:", response.data);

      if (response.data?.status === true || response.data?.status === 200) {
        setUserDetails(response.data.data);
        console.log("✅ User details set:", response.data.data);
      } else {
        console.error("Failed to load user summary:", response.data);
      }
    } catch (error) {
      console.error("❌ Error fetching user details:", error);
    } finally {
      setLoadingUserDetails(false);
    }
  };

  const closeUserPopup = () => {
    setSelectedUser(null);
    setUserDetails(null);
  };

  // ✅ Get user data for the selected dealer from existing props
  const getDealerUsers = () => {
    if (!selectedDealer) return [];
    return onGetSortedCallLogs(selectedDealer.dealerId) || [];
  };

  // ✅ UPDATED: Get user calls for popup table using popupDataType - PRESERVE EXISTING FORMAT
  const getUserCallsForPopup = (user) => {
    if (!user) return {};

    if (popupDataType === "enquiries") {
      const data = user.enquiriesCalls || {};
      return {
        ...data,
        // ✅ PRESERVE existing formatted callsAbove1Min
        callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
      };
    }

    if (popupDataType === "coldcalls") {
      const data = user.coldCalls || {};
      return {
        ...data,
        // ✅ PRESERVE existing formatted callsAbove1Min
        callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
      };
    }

    if (popupDataType === "combinedCalls") {
      if (user.combinedCalls) {
        return {
          ...user.combinedCalls,
          // ✅ PRESERVE existing formatted callsAbove1Min
          callsAbove1Min: formatCallsAbove1Min(
            user.combinedCalls.callsAbove1Min
          ),
        };
      }

      const e = user.enquiriesCalls || {};
      const c = user.coldCalls || {};

      // ✅ FIXED: For combined calls, handle callsAbove1Min specially
      const eCallsAbove1Min = e.callsAbove1Min || "0";
      const cCallsAbove1Min = c.callsAbove1Min || "0";

      // Extract numeric values from formatted strings
      const extractNumber = (str) => {
        if (typeof str === "number") return str;
        if (typeof str === "string") {
          const match = str.match(/(\d+)/);
          return match ? parseInt(match[1]) : 0;
        }
        return 0;
      };

      const totalCallsAbove1Min =
        extractNumber(eCallsAbove1Min) + extractNumber(cCallsAbove1Min);
      const totalConnectedCalls = (e.connected || 0) + (c.connected || 0);

      // Format as "296 (14.34%)"
      const formattedCallsAbove1Min =
        totalConnectedCalls > 0
          ? `${totalCallsAbove1Min} (${(
              (totalCallsAbove1Min / totalConnectedCalls) *
              100
            ).toFixed(2)}%)`
          : `${totalCallsAbove1Min} (0%)`;

      return {
        totalCalls: (e.totalCalls || 0) + (c.totalCalls || 0),
        outgoing: (e.outgoing || 0) + (c.outgoing || 0),
        incoming: (e.incoming || 0) + (c.incoming || 0),
        connected: (e.connected || 0) + (c.connected || 0),
        declined: (e.declined || 0) + (c.declined || 0),
        duration: (e.duration || 0) + (c.duration || 0),
        avgConnected: ((e.avgConnected || 0) + (c.avgConnected || 0)) / 2,
        // ✅ FIXED: Use formatted callsAbove1Min
        callsAbove1Min: formattedCallsAbove1Min,
      };
    }

    return user.calls || {};
  };

  // ✅ UPDATED: Get display name using popupDataType
  const getDataTypeDisplayName = () => {
    if (popupDataType === "coldcalls") return "Cold Calls";
    if (popupDataType === "enquiries") return "Enquiry Calls";
    if (popupDataType === "combinedCalls") return "Combined Calls";
    return "Calls";
  };

  // ✅ UPDATED: Get filtered summary data for user popup using popupDataType - PRESERVE EXISTING FORMAT
  const getUserSummaryData = () => {
    if (!userDetails) return null;

    if (popupDataType === "coldcalls") {
      const data = userDetails.summaryColdCalls;
      if (data) {
        return {
          ...data,
          // ✅ PRESERVE existing formatted callsAbove1Min
          callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
        };
      }
      return data;
    } else if (popupDataType === "enquiries") {
      const data = userDetails.summaryEnquiry;
      if (data) {
        return {
          ...data,
          // ✅ PRESERVE existing formatted callsAbove1Min
          callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
        };
      }
      return data;
    } else if (popupDataType === "combinedCalls") {
      if (userDetails.summaryCombinedCalls) {
        const data = userDetails.summaryCombinedCalls;
        return {
          ...data,
          // ✅ PRESERVE existing formatted callsAbove1Min
          callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
        };
      } else {
        const e = userDetails.summaryEnquiry || {};
        const c = userDetails.summaryColdCalls || {};

        // ✅ FIXED: Simple duration parsing - use as is
        const eDuration = e.totalDurationSec || e.duration || "00:00";
        const cDuration = c.totalDurationSec || c.duration || "00:00";

        // For now, just use the first duration (enquiry) or combine if needed
        const totalDuration = eDuration || cDuration;

        // ✅ FIXED: For combined calls, handle callsAbove1Min specially
        const eCallsAbove1Min = e.callsAbove1Min || "0";
        const cCallsAbove1Min = c.callsAbove1Min || "0";

        // Extract numeric values from formatted strings
        const extractNumber = (str) => {
          if (typeof str === "number") return str;
          if (typeof str === "string") {
            const match = str.match(/(\d+)/);
            return match ? parseInt(match[1]) : 0;
          }
          return 0;
        };

        const totalCallsAbove1Min =
          extractNumber(eCallsAbove1Min) + extractNumber(cCallsAbove1Min);
        const totalConnectedCalls =
          (e.connectedCalls || 0) + (c.connectedCalls || 0);

        // Format as "296 (14.34%)"
        const formattedCallsAbove1Min =
          totalConnectedCalls > 0
            ? `${totalCallsAbove1Min} (${(
                (totalCallsAbove1Min / totalConnectedCalls) *
                100
              ).toFixed(2)}%)`
            : `${totalCallsAbove1Min} (0%)`;

        return {
          totalCalls: (e.totalCalls || 0) + (c.totalCalls || 0),
          connectedCalls: totalConnectedCalls,
          outgoing: (e.outgoing || 0) + (c.outgoing || 0),
          incoming: (e.incoming || 0) + (c.incoming || 0),
          declined: (e.declined || 0) + (c.declined || 0),
          missed: (e.missed || 0) + (c.missed || 0),
          // ✅ FIXED: Use formatted callsAbove1Min
          callsAbove1Min: formattedCallsAbove1Min,
          totalUniqueClients:
            (e.totalUniqueClients || 0) + (c.totalUniqueClients || 0),
          totalDurationSec: totalDuration,
        };
      }
    }

    return userDetails.summaryEnquiry;
  };

  // ✅ UPDATED: Get dealer summary data for popup using popupDataType - PRESERVE EXISTING FORMAT
  const getDealerSummaryData = () => {
    if (!selectedDealer) return null;

    const dealer = selectedDealer;

    if (popupDataType === "enquiries") {
      const data = dealer.enquiriesCalls || {};
      return {
        ...data,
        // ✅ PRESERVE existing formatted callsAbove1Min
        callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
      };
    }

    if (popupDataType === "coldcalls") {
      const data = dealer.coldCalls || {};
      return {
        ...data,
        // ✅ PRESERVE existing formatted callsAbove1Min
        callsAbove1Min: formatCallsAbove1Min(data.callsAbove1Min),
      };
    }

    if (popupDataType === "combinedCalls") {
      if (dealer.combinedCalls) {
        return {
          ...dealer.combinedCalls,
          // ✅ PRESERVE existing formatted callsAbove1Min
          callsAbove1Min: formatCallsAbove1Min(
            dealer.combinedCalls.callsAbove1Min
          ),
        };
      }

      const e = dealer.enquiriesCalls || {};
      const c = dealer.coldCalls || {};

      // ✅ FIXED: For combined calls, handle callsAbove1Min specially
      const eCallsAbove1Min = e.callsAbove1Min || "0";
      const cCallsAbove1Min = c.callsAbove1Min || "0";

      // Extract numeric values from formatted strings
      const extractNumber = (str) => {
        if (typeof str === "number") return str;
        if (typeof str === "string") {
          const match = str.match(/(\d+)/);
          return match ? parseInt(match[1]) : 0;
        }
        return 0;
      };

      const totalCallsAbove1Min =
        extractNumber(eCallsAbove1Min) + extractNumber(cCallsAbove1Min);
      const totalConnectedCalls =
        (e.connectedCalls || 0) + (c.connectedCalls || 0);

      // Format as "296 (14.34%)"
      const formattedCallsAbove1Min =
        totalConnectedCalls > 0
          ? `${totalCallsAbove1Min} (${(
              (totalCallsAbove1Min / totalConnectedCalls) *
              100
            ).toFixed(2)}%)`
          : `${totalCallsAbove1Min} (0%)`;

      return {
        totalCalls: (e.totalCalls || 0) + (c.totalCalls || 0),
        outgoing: (e.outgoing || 0) + (c.outgoing || 0),
        incoming: (e.incoming || 0) + (c.incoming || 0),
        connectedCalls: totalConnectedCalls,
        declined: (e.declined || 0) + (c.declined || 0),
        duration: (e.duration || 0) + (c.duration || 0),
        avgConnected: ((e.avgConnected || 0) + (c.avgConnected || 0)) / 2,
        // ✅ FIXED: Use formatted callsAbove1Min
        callsAbove1Min: formattedCallsAbove1Min,
      };
    }

    const dealerCalls = onGetDealerCalls(dealer) || {};
    return {
      ...dealerCalls,
      // ✅ PRESERVE existing formatted callsAbove1Min
      callsAbove1Min: formatCallsAbove1Min(dealerCalls.callsAbove1Min),
    };
  };

  const exportToPNG = () => {
    const table = document.querySelector(".calls-table");
    if (!table) return console.error("Table not found");

    const allDealers = getSortedDealersForCallLogs();
    const originalLength = tableLength;

    setTableLength(allDealers.length);

    setTimeout(() => {
      const fullTable = document.querySelector(".calls-table");
      if (!fullTable) {
        setTableLength(originalLength);
        return console.error("Table not found after expand");
      }

      const clonedTable = fullTable.cloneNode(true);

      clonedTable.querySelectorAll("*").forEach((el) => {
        el.removeAttribute("class");
        el.removeAttribute("style");
      });

      clonedTable.querySelectorAll("td").forEach((cell) => {
        let text = cell.textContent || cell.innerText;
        text = text.replace(/[📞📄🔴✅✔✓❌⛔✗↑↓]/g, "");
        text = text.replace(/\s+/g, " ").trim();
        cell.textContent = text;
      });

      clonedTable.style.cssText =
        "width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; background: white;";

      clonedTable.querySelectorAll("th, td").forEach((cell) => {
        cell.style.cssText =
          "border: 1px solid #000; padding: 8px; text-align: left; font-size: 12px; color: #000;";
      });

      clonedTable.querySelectorAll("th").forEach((th) => {
        th.style.cssText += "background-color: #e0e0e0; font-weight: bold;";
      });

      clonedTable.querySelectorAll("svg").forEach((svg) => svg.remove());
      clonedTable.querySelectorAll("button").forEach((btn) => {
        const text = btn.textContent;
        btn.replaceWith(document.createTextNode(text));
      });

      const tempDiv = document.createElement("div");
      tempDiv.style.cssText =
        "position: absolute; left: -9999px; background: white; padding: 20px;";
      tempDiv.appendChild(clonedTable);
      document.body.appendChild(tempDiv);

      requestAnimationFrame(() => {
        setTimeout(() => {
          html2canvas(clonedTable, { backgroundColor: "#fff", scale: 2 })
            .then((canvas) => {
              document.body.removeChild(tempDiv);
              setTableLength(originalLength);

              const link = document.createElement("a");
              link.download = `dealer-summary-${
                new Date().toISOString().split("T")[0]
              }.png`;
              link.href = canvas.toDataURL("image/png");
              link.click();
              console.log("✅ PNG export completed");
            })
            .catch((err) => {
              document.body.removeChild(tempDiv);
              setTableLength(originalLength);
              console.error("❌ Error exporting PNG:", err);
            });
        }, 50);
      });
    }, 100);
  };

  // ✅ UPDATED: CSV export with formatCallsAbove1Min
  const exportToCSV = () => {
    const dealersData = getSortedDealersForCallLogs().slice(0, tableLength);

    // ---- CSV SAFE ESCAPER ----
    const csvEscape = (value) => {
      if (value == null) return "";
      const str = String(value);

      // Escape double quotes
      const escaped = str.replace(/"/g, '""');

      // Wrap in quotes if contains comma, quote or newline
      if (/["\n,]/.test(escaped)) {
        return `"${escaped}"`;
      }

      return escaped;
    };

    // ---- HEADERS ----
    const headers = [
      "Dealer Name",
      "Total Calls",
      "Outgoing Calls",
      "Incoming Calls",
      "Connected Calls",
      "Declined Calls",
      "Duration",
      "Avg Duration",
      "Calls w duration > 1m",
    ];

    // ---- ROWS ----
    const csvRows = dealersData.map((dealer) => {
      const calls = onGetDealerCalls(dealer) || {};

      return [
        csvEscape(dealer.dealerName),
        csvEscape(calls.totalCalls || 0),
        csvEscape(calls.outgoing || 0),
        csvEscape(calls.incoming || 0),
        csvEscape(calls.connectedCalls || 0),
        csvEscape(calls.declined || 0),
        csvEscape(calls.duration || "00:00"),
        csvEscape(calls.avgConnected || 0),
        csvEscape(formatCallsAbove1Min(calls.callsAbove1Min)),
      ].join(",");
    });

    // ---- FINAL CSV ----
    const csvContent = [headers.join(","), ...csvRows].join("\n");

    // ---- DOWNLOAD ----
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `dealer-calls-summary-${
      new Date().toISOString().split("T")[0]
    }.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const dealerSummaryData = getDealerSummaryData();
  const dealerUsers = getDealerUsers();
  const isLoadingUsers = selectedDealer
    ? loadingUsers[selectedDealer.dealerId]
    : false;

  return (
    <div className="table-section bg-white rounded-lg shadow-sm border border-gray-200 mx-auto w-full overflow-hidden">
      {/* ✅ UPDATED: Responsive Table Header */}
      <div className="table-header px-3 py-2 border-b border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 bg-gray-50">
        <div className="w-full sm:w-auto">
          <h2 className="table-title text-xs font-bold text-gray-900">
            Dealer Summary — Calls
          </h2>
          <p className="table-subtitle text-xs font-medium text-gray-600">
            Call volumes and outcomes
          </p>
        </div>
        <div className="table-actions flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <div id="tabs" className="flex gap-1 w-full sm:w-auto">
            <div className="nav-button-group w-full sm:w-auto">
              <select
                value={dealerSummaryCallsDataType}
                onChange={(e) =>
                  onSetDealerSummaryCallsDataType(e.target.value)
                }
                className="time-dropdown w-full sm:w-auto px-3 py-1.5 cursor-pointer text-xs font-semibold border border-gray-300 rounded bg-white hover:bg-gray-100 text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#222fb9] focus:border-transparent"
              >
                <option value="enquiries">Enquiries</option>
                <option value="coldcalls">Cold Calls</option>
                <option value="combinedCalls">Both</option>
              </select>
            </div>
          </div>

          {dealerSummaryCallsViewType === "table" && (
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                className="btn-export flex-1 cursor-pointer sm:flex-none px-3 py-1.5 bg-[#222fb9]  border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center justify-center gap-1 transition-colors"
                onClick={exportToCSV}
              >
                <i className="fas fa-download text-[10px]"></i>
                <span className="whitespace-nowrap">Export CSV</span>
              </button>
              <button
                className="btn-export flex-1 sm:flex-none px-3 py-1.5 bg-[#222fb9] cursor-pointer border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center justify-center gap-1 transition-colors"
                onClick={exportToPNG}
              >
                <i className="fas fa-image text-[10px]"></i>
                <span className="whitespace-nowrap">Export PNG</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Table Content */}
      {dealerSummaryCallsViewType === "table" ? (
        <div className="table-container p-2">
          {/* ✅ FIXED: Mobile scrolling container */}
          <div className="table-scroll overflow-x-auto overflow-y-visible touch-pan-x">
            <style jsx>{`
              .table-scroll {
                -webkit-overflow-scrolling: touch; /* Smooth scrolling on iOS */
                scrollbar-width: thin;
                scrollbar-color: #d1d5db #f3f4f6;
              }
              .table-scroll::-webkit-scrollbar {
                height: 6px;
              }
              .table-scroll::-webkit-scrollbar-track {
                background: #f3f4f6;
                border-radius: 3px;
              }
              .table-scroll::-webkit-scrollbar-thumb {
                background: #d1d5db;
                border-radius: 3px;
              }
              .table-scroll::-webkit-scrollbar-thumb:hover {
                background: #9ca3af;
              }
            `}</style>
            <table className="data-table calls-table w-full compact-table min-w-[800px]">
              <thead className="table-thead bg-gray-50">
                <tr>
                  <th className="px-2 py-2 text-left text-xs font-semibold text-gray-900 border-r border-gray-200 sticky left-0 bg-gray-50 z-20">
                    Dealer
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                    <div className="flex flex-col leading-tight">
                      <span>Total</span>
                      <span className="text-[10px] font-normal text-gray-600">
                        Incoming + Outgoing + Missed + Rejected
                      </span>
                    </div>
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
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                    Duration
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900  border-r border-gray-200 whitespace-nowrap">
                    Avg Duration (in m)
                  </th>
                  <th className="px-4 py-2 text-center text-xs font-semibold text-gray-900 border-r border-gray-200 whitespace-nowrap">
                    <div className="flex flex-col leading-tight">
                      <span>Calls w duration &gt; 1m</span>
                      <span className="text-[10px] font-normal text-gray-600">
                        Connected Calls
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {getSortedDealersForCallLogs()
                  .slice(0, tableLength)
                  .map((dealer, index) => (
                    <tr
                      key={dealer.dealerId}
                      className={`table-row hover:bg-blue-50 transition-colors dealer-row ${
                        index % 2 === 0 ? "bg-white" : "bg-gray-50"
                      }`}
                    >
                      {/* Dealer Name Column */}
                      <td className="sticky left-0 bg-inherit z-10 border-r border-gray-200 px-3 py-2 text-left text-gray-900 min-w-[100px]">
                        <button
                          className="group font-semibold text-xs truncate  text-[#222fb9] hover:text-[#1a259c] cursor-pointer  transition-colors text-left flex items-center gap-1"
                          onClick={() => onViewDealerDetails(dealer)}
                        >
                          <span className="truncate hover:underline">
                            {dealer.dealerName}
                          </span>
                          <i className="fas fa-chevron-right text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"></i>
                        </button>
                      </td>

                      {/* Total calls - ✅ UPDATED: Added formatNumber */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div
                          className={`flex items-center justify-center gap-1 ${
                            (onGetDealerCalls(dealer)?.totalCalls || 0) < 60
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
                            {formatNumber(
                              onGetDealerCalls(dealer)?.totalCalls || 0
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Outgoing - ✅ UPDATED: Added formatNumber */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center text-green-600">
                          <span className="text-xs mr-0.5 font-semibold">
                            ↑
                          </span>
                          <span className="text-xs font-semibold">
                            {formatNumber(
                              onGetDealerCalls(dealer)?.outgoing || 0
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Incoming - ✅ UPDATED: Added formatNumber */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center text-green-600">
                          <span className="text-xs mr-0.5 font-semibold">
                            ↓
                          </span>
                          <span className="text-xs font-semibold">
                            {formatNumber(
                              onGetDealerCalls(dealer)?.incoming || 0
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Connected - ✅ UPDATED: Added formatNumber */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <span
                            className={`flex items-center justify-center w-3 h-3 rounded-full text-white text-[10px] font-bold mr-1 ${
                              (onGetDealerCalls(dealer)?.connectedCalls || 0) <
                              30
                                ? "bg-red-500"
                                : "bg-[#222fb9]"
                            }`}
                          >
                            ✓
                          </span>
                          <span
                            className={`text-xs font-semibold ${
                              (onGetDealerCalls(dealer)?.connectedCalls || 0) <
                              30
                                ? "text-red-500"
                                : "text-[#222fb9]"
                            }`}
                          >
                            {formatNumber(
                              onGetDealerCalls(dealer)?.connectedCalls || 0
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Declined - ✅ UPDATED: Added formatNumber */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <span className="flex items-center justify-center w-3 h-3 rounded-full bg-red-500 text-white text-[10px] font-bold mr-1">
                            ✗
                          </span>
                          <span className="text-red-500 text-xs font-semibold">
                            {formatNumber(
                              onGetDealerCalls(dealer)?.declined || 0
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Duration - ✅ UPDATED: No conversion, display as is */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center text-gray-700">
                          <span className="text-xs font-semibold">
                            {onGetDealerCalls(dealer)?.durationSec || "00:00"}
                          </span>
                        </div>
                      </td>

                      {/* Avg Duration */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center text-gray-700">
                          <span className="text-xs font-semibold">
                            {onGetDealerCalls(dealer)?.avgConnected
                              ? Number(
                                  onGetDealerCalls(dealer)?.avgConnected
                                ).toFixed(2)
                              : 0}
                          </span>
                        </div>
                      </td>

                      {/* ✅ FIXED: Calls w duration > 1m - Using formatCallsAbove1Min */}
                      <td className="px-2 py-2 text-center border-r border-gray-200 whitespace-nowrap">
                        <div className="flex items-center justify-center text-gray-700">
                          <span className="text-xs font-semibold">
                            {formatCallsAbove1Min(
                              onGetDealerCalls(dealer)?.callsAbove1Min
                            )}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Compact Show More/Less buttons */}
          <div className="flex flex-col sm:flex-row justify-between items-center mt-2 gap-2">
            <div className="text-xs font-semibold text-gray-500">
              Showing{" "}
              {formatNumber(
                Math.min(tableLength, getSortedDealersForCallLogs().length)
              )}{" "}
              of {formatNumber(getSortedDealersForCallLogs().length)} dealers
            </div>

            <div className="flex gap-1 self-end sm:self-auto">
              {tableLength < getSortedDealersForCallLogs().length && (
                <button
                  className="btn btn-primary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm hover:bg-gray-300  transition-colors font-bold flex items-center gap-1 text-xs"
                  onClick={() =>
                    setTableLength(getSortedDealersForCallLogs().length)
                  }
                >
                  <i className="fas fa-chevron-down text-xs"></i>
                  Show More
                </button>
              )}

              {tableLength > 12 &&
                getSortedDealersForCallLogs().length > 12 && (
                  <button
                    className="btn btn-secondary px-2 py-1 cursor-pointer bg-[#222fb9] text-white rounded-sm hover:bg-gray-300 transition-colors font-bold flex items-center gap-1 text-xs"
                    onClick={() => setTableLength(12)}
                  >
                    <i className="fas fa-chevron-up text-xs"></i>
                    Show Less
                  </button>
                )}
            </div>
          </div>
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

      {/* ✅ UPDATED: Dealer Details Popup with formatted numbers */}
      {selectedDealer && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={closeDealerPopup}
        >
          <div
            className="bg-white rounded-lg shadow-2xl p-6 w-[95vw] h-[95vh] mx-4 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4 pb-3 border-b border-gray-300 flex-shrink-0 gap-3">
              <div className="flex justify-between items-start w-full md:w-auto">
                <h2 className="text-lg md:text-xl font-bold text-gray-800 break-words pr-4">
                  {selectedDealer.dealerName}
                </h2>
                <button
                  onClick={closeDealerPopup}
                  className="text-gray-400 cursor-pointer hover:text-gray-600 text-xl md:hidden transition-colors flex-shrink-0"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
                <div className="nav-button-group w-full sm:w-auto">
                  <select
                    value={popupDataType}
                    onChange={(e) => setPopupDataType(e.target.value)}
                    className="time-dropdown w-full sm:w-auto px-3 py-2 cursor-pointer text-sm font-semibold border border-gray-300 rounded bg-white hover:bg-gray-100 text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#222fb9] focus:border-transparent"
                  >
                    <option value="enquiries">Enquiries</option>
                    <option value="coldcalls">Cold Calls</option>
                    <option value="combinedCalls">Both</option>
                  </select>
                </div>

                <button
                  className="w-full sm:w-auto px-4 py-2 bg-[#222fb9] cursor-pointer text-white rounded hover:bg-[#1a259c] text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                  onClick={() => exportUserDataToCSV()}
                >
                  <i className="fas fa-download text-xs"></i>
                  Export CSV
                </button>

                <button
                  onClick={closeDealerPopup}
                  className="hidden md:flex text-gray-400 hover:text-gray-600 cursor-pointer  text-xl transition-colors items-center justify-center ml-2 flex-shrink-0"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            <div className="space-y-6 flex-1 overflow-auto">
              {/* Dealer Summary Table Section - ✅ UPDATED: Added formatNumber */}
              <div className="mb-4 flex-shrink-0">
                {dealerSummaryData && (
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
                            Avg Duration (in m)
                          </th>
                          <th className="px-3 py-2 text-center font-semibold text-gray-700 whitespace-nowrap">
                            Calls w duration &gt; 1m
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="bg-white border-b border-gray-200">
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {formatNumber(dealerSummaryData.totalCalls || 0)}
                          </td>
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                            {formatNumber(dealerSummaryData.outgoing || 0)}
                          </td>
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-green-600">
                            {formatNumber(dealerSummaryData.incoming || 0)}
                          </td>
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {formatNumber(
                              dealerSummaryData.connectedCalls || 0
                            )}
                          </td>
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-red-600">
                            {formatNumber(dealerSummaryData.declined || 0)}
                          </td>
                          {/* ✅ FIXED: Duration displayed as is */}
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-gray-700">
                            {dealerSummaryData.durationSec || "00:00"}
                          </td>
                          <td className="px-3 py-2 text-center border-r border-gray-200 font-semibold text-gray-700">
                            {dealerSummaryData.avgConnected
                              ? Number(dealerSummaryData.avgConnected).toFixed(
                                  2
                                )
                              : 0}
                          </td>
                          {/* ✅ FIXED: Using formatCallsAbove1Min */}
                          <td className="px-3 py-2 text-center font-semibold text-gray-700">
                            {formatCallsAbove1Min(
                              dealerSummaryData.callsAbove1Min
                            )}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ✅ User Table Section - ✅ UPDATED: Using formatCallsAbove1Min */}
              <div className="flex-1 overflow-auto">
                {isLoadingUsers ? (
                  <div className="text-center py-8 text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="spinner w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                      <span>
                        Loading user data for {selectedDealer.dealerName}...
                      </span>
                    </div>
                  </div>
                ) : dealerUsers.length > 0 ? (
                  <div className="border border-gray-300 rounded-sm bg-white overflow-hidden">
                    <div className="max-h-118 overflow-y-auto">
                      <table className="w-full min-w-full">
                        <thead className="bg-gray-100 sticky top-0 z-30">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 border-b sticky left-0 bg-gray-100 z-40 min-w-[120px]">
                              User
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Total
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Outgoing
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Incoming
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Connected
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Declined
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Duration
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Avg Duration (in m)
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b">
                              Calls w duration &gt; 1m
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 border-b bg-gray-100 z-30">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {dealerUsers.map((user, index) => {
                            const userCalls = getUserCallsForPopup(user);
                            return (
                              <tr
                                key={user.userId}
                                className={
                                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }
                              >
                                {/* Sticky User Name Column */}
                                <td className="px-4 py-3 text-sm font-medium text-gray-900 sticky left-0 bg-inherit z-20 min-w-[120px] border-r border-gray-200">
                                  {user.name}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-gray-700">
                                  {formatNumber(userCalls.totalCalls || 0)}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-green-600">
                                  {formatNumber(userCalls.outgoing || 0)}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-green-600">
                                  {formatNumber(userCalls.incoming || 0)}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-blue-600 font-semibold">
                                  {formatNumber(userCalls.connectedCalls || 0)}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-red-600">
                                  {formatNumber(userCalls.declined || 0)}
                                </td>
                                {/* ✅ FIXED: Duration displayed as is */}
                                <td className="px-4 py-3 text-sm text-center text-gray-700">
                                  {userCalls.durationSec || "00:00"}
                                </td>
                                <td className="px-4 py-3 text-sm text-center text-gray-700">
                                  {formatNumber(userCalls.avgConnected || 0)}
                                </td>
                                {/* ✅ FIXED: Using formatCallsAbove1Min */}
                                <td className="px-4 py-3 text-sm text-center text-gray-700">
                                  {formatCallsAbove1Min(
                                    userCalls.callsAbove1Min
                                  )}
                                </td>
                                {/* Sticky Action Column */}
                                <td className="px-4 py-3 text-sm text-center">
                                  <button
                                    className="text-[#222fb9] hover:text-[#1a259c] cursor-pointer transition-colors"
                                    title="View Details"
                                    onClick={() => onViewUserDetails(user)}
                                  >
                                    <i className="fas fa-ellipsis-h text-sm"></i>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 border border-gray-200 rounded-lg">
                    No user data available for {selectedDealer.dealerName}.
                    {!isLoadingUsers &&
                      " Try expanding the dealer row first to load user data."}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t flex justify-end gap-2 flex-shrink-0">
              <button
                onClick={closeDealerPopup}
                className="px-6 py-2 cursor-pointer bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ User Details Popup Modal - ✅ UPDATED: Added formatNumber */}
      {selectedUser && (
        <div
          className="fixed inset-0 flex items-center justify-center z-[60] backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
          onClick={closeUserPopup}
        >
          <div
            className="bg-white rounded-lg shadow-2xl p-6 max-w-2xl w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4 pb-3">
              <h2 className="text-lg font-bold text-gray-800">
                {getDataTypeDisplayName()} Summary
              </h2>
              <button
                onClick={closeUserPopup}
                className="text-gray-400 cursor-pointer hover:text-gray-600"
              >
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            {loadingUserDetails ? (
              <div className="text-center py-8 text-gray-600 text-sm">
                <div className="flex items-center justify-center gap-2">
                  <div className="spinner w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                  <span>Loading user details...</span>
                </div>
              </div>
            ) : getUserSummaryData() ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b">
                  <div className="w-12 h-12 bg-[#222fb9] rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {selectedUser.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {selectedUser.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      Dealer: {selectedDealer.dealerName}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Total Calls</p>
                    <p className="text-lg font-bold text-gray-800">
                      {formatNumber(getUserSummaryData().totalCalls || 0)}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Connected</p>
                    <p className="text-lg font-bold text-green-600">
                      {formatNumber(getUserSummaryData().connectedCalls || 0)}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Outgoing</p>
                    <p className="text-lg font-bold text-blue-600">
                      {formatNumber(getUserSummaryData().outgoing || 0)}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Incoming</p>
                    <p className="text-lg font-bold text-purple-600">
                      {formatNumber(getUserSummaryData().incoming || 0)}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Rejected</p>
                    <p className="text-lg font-bold text-red-600">
                      {formatNumber(getUserSummaryData().declined || 0)}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Missed</p>
                    <p className="text-lg font-bold text-yellow-600">
                      {formatNumber(getUserSummaryData().missed || 0)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {/* ✅ FIXED: Using formatCallsAbove1Min */}
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">
                      Calls w duration &gt; 1m
                    </p>
                    <p className="text-lg font-bold text-indigo-600">
                      {formatCallsAbove1Min(
                        getUserSummaryData().callsAbove1Min
                      )}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Unique Clients</p>
                    <p className="text-lg font-bold text-teal-600">
                      {formatNumber(
                        getUserSummaryData().totalUniqueClients || 0
                      )}
                    </p>
                  </div>
                  {/* ✅ FIXED: Duration displayed as is */}
                  <div className="bg-gray-50 p-3 rounded">
                    <p className="text-xs text-gray-500">Total Duration</p>
                    <p className="text-lg font-bold text-gray-800">
                      {getUserSummaryData().totalDurationSec || "00:00"}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 text-sm py-6">
                No data available for this user.
              </div>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={closeUserPopup}
                className="px-4 py-2 cursor-pointer bg-gray-200 cursor-pointer text-gray-700 rounded hover:bg-gray-300"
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
