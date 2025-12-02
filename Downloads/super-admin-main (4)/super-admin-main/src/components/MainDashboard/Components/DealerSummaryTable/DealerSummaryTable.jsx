import React, { useState, useEffect } from "react";
import DealerUserDetails from "./DealerUserDetails";

const DealerSummaryTable = ({
  dealers,
  selectedDealers,
  tableLength,
  setTableLength,
  dealerUsers,
  loadingUsers,
  sortColumn,
  sortDirection,
  onSortData,
  onGetSortedUsers,
  onExportCSV,
  onToggleSummaryRow,
  selectedFilter,
  onFilterChange,
  onFetchDealerUsers,
}) => {
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalFilter, setModalFilter] = useState(selectedFilter);

  // Helper function to format numbers with commas
  const formatNumber = (value) => {
    if (value === undefined || value === null || value === "") return "0";

    // Convert to number
    const num = Number(value);

    // If it's not a valid number, return the original value
    if (isNaN(num)) return value;

    // Format with commas for thousands separators
    return num.toLocaleString("en-IN");
  };

  // Helper function to get and format dealer value
  const getAndFormatDealerValue = (dealer, fieldNames) => {
    const value = getDealerValue(dealer, fieldNames);
    return formatNumber(value);
  };

  useEffect(() => {
    if (showUserModal) {
      setModalFilter(selectedFilter);
    }
  }, [showUserModal, selectedFilter]);

  const handleModalFilterChange = (filterValue) => {
    setModalFilter(filterValue);

    if (selectedDealer && onFetchDealerUsers) {
      const dealerId = selectedDealer.dealerId || selectedDealer.id;
      onFetchDealerUsers(dealerId, filterValue);
    }
  };

  const handleDealerClick = (dealer) => {
    console.log("Opening modal for dealer:", dealer.dealerName || dealer.name);
    console.log("Dealer ID:", dealer.dealerId || dealer.id);

    setSelectedDealer(dealer);
    setShowUserModal(true);

    if (onFetchDealerUsers) {
      const dealerId = dealer.dealerId || dealer.id;
      onFetchDealerUsers(dealerId, modalFilter || selectedFilter);
    }

    if (onToggleSummaryRow) {
      const mockEvent = { preventDefault: () => {}, stopPropagation: () => {} };
      onToggleSummaryRow(mockEvent, dealer);
    }
  };

  const closeModal = () => {
    setShowUserModal(false);
    setSelectedDealer(null);
  };

  const getSortedDealersForSummary = () => {
    const list =
      selectedDealers.length > 0 ? [...selectedDealers] : [...dealers];

    if (!sortColumn || sortDirection === "default") return list;

    return [...list].sort((a, b) => {
      const valA = a[sortColumn] ?? 0;
      const valB = b[sortColumn] ?? 0;
      return sortDirection === "asc" ? valA - valB : valB - valA;
    });
  };

  const SortIcon = ({ column }) => (
    <span className="sort-arrows inline-flex flex-col ml-1">
      <span
        className={`arrow-up text-[10px] ${
          sortColumn === column && sortDirection === "asc"
            ? "text-[#222fb9]"
            : "text-gray-400"
        }`}
      >
        ▲
      </span>
      <span
        className={`arrow-down text-[10px] ${
          sortColumn === column && sortDirection === "desc"
            ? "text-[#222fb9]"
            : "text-gray-400"
        }`}
      >
        ▼
      </span>
    </span>
  );

  const getDealerValue = (dealer, fieldNames) => {
    for (let field of fieldNames) {
      const value = field.split(".").reduce((obj, key) => obj?.[key], dealer);
      if (value !== undefined && value !== null) {
        return value;
      }
    }
    return 0;
  };

  const handleExportCSV = () => {
    const dataToExport = getSortedDealersForSummary();

    const headers = [
      "Dealer Name",
      "Total Users",
      "Registered Users",
      "Active Users",
      "SA Leads",
      "Digital Leads",
      "CXP Leads",
      "ICS Leads",
      "SA Follow-ups",
      "Connected Calls",
      "CXP Follow-ups",
      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",
      "Total Calls",
      "SA Test Drives",
      "CXP Test Drives",
      "Completed Test Drives",
      "Upcoming Test Drives",
      "Overdue Test Drives",
      "Planned Test Drives",
      "Opportunities Converted",
    ];

    const csvContent = [
      headers.join(","),
      ...dataToExport.map((dealer) => {
        const row = [
          `"${(dealer.dealerName || dealer.name || "").replace(/"/g, '""')}"`,
          getDealerValue(dealer, ["totalUsers"]),
          getDealerValue(dealer, ["registerUsers"]),
          getDealerValue(dealer, ["activeUsers"]),
          getDealerValue(dealer, ["saLeads"]),
          getDealerValue(dealer, ["manuallyEnteredLeads"]),
          getDealerValue(dealer, ["cxpLeads"]),
          getDealerValue(dealer, ["icsLeads"]),
          getDealerValue(dealer, ["saFollowUps"]),
          getDealerValue(dealer, [
            "enquiriesCalls.connectedCalls",
            "callLogs.connected",
          ]),
          getDealerValue(dealer, ["cxpFollowUps"]),
          getDealerValue(dealer, ["completedFollowUps"]),
          getDealerValue(dealer, ["openFollowUps"]),
          getDealerValue(dealer, ["closedFollowUps"]),
          getDealerValue(dealer, [
            "enquiriesCalls.totalCalls",
            "callLogs.totalCalls",
          ]),
          getDealerValue(dealer, ["totalTestDrives", "saTestDrives"]),
          getDealerValue(dealer, ["cxpTestDrives"]),
          getDealerValue(dealer, ["completedTestDrives"]),
          getDealerValue(dealer, ["upcomingTestDrives"]),
          getDealerValue(dealer, ["closedTestDrives"]),
          getDealerValue(dealer, ["plannedNotCompletedTestDrives"]),
          getDealerValue(dealer, ["opportunitiesConverted"]),
        ];

        return row.join(",");
      }),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `dealer-summary-${new Date().toISOString().split("T")[0]}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div className="table-section bg-white rounded-lg border text-xs border-gray-200 mb-1 relative z-20">
        {/* Table Header */}
        <div className="table-header px-4 py-1 border-b border-gray-200 flex flex-col sm:flex-row text-xs items-start  justify-between gap-1 sm:gap-0 bg-gray-50 relative z-30">
          <div>
            <h2 className="table-title text-xs font-bold text-gray-900">
              Dealer Summary — Engagement
            </h2>
          </div>
          <button
            className="btn-export px-3 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-0.5 transition-colors shadow-sm self-end sm:self-auto"
            onClick={handleExportCSV}
          >
            <i className="fas fa-download text-xs"></i>
            Export CSV
          </button>
        </div>

        {/* Table Container */}
        <div className="table-container p-0 relative z-20">
          <div
            className="table-scroll overflow-x-auto relative z-10"
            style={{ maxHeight: "600px", overflowY: "auto" }}
          >
            <table className="data-table w-full border-collapse text-xs min-w-[2100px] relative z-10">
              {/* Table Header */}
              <thead className="table-thead bg-gray-50 sticky top-0 z-50">
                {/* First Header Row - Group Headers */}
                <tr className="text-xs">
                  <th
                    rowSpan={2}
                    className="sticky left-0 bg-gray-50 z-60 border-r border-gray-300 px-3 py-2 font-semibold text-gray-900 min-w-[180px] text-center"
                  >
                    Dealer
                  </th>
                  <th
                    colSpan={3}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-blue-50"
                  >
                    Users
                  </th>
                  <th
                    colSpan={4}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-green-50"
                  >
                    Enquiries
                  </th>
                  <th
                    colSpan={7}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-purple-50"
                  >
                    Follow-ups
                  </th>
                  <th
                    colSpan={6}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-orange-50"
                  >
                    Test Drives
                  </th>
                  <th
                    rowSpan={2}
                    className="px-2 py-2 text-center font-semibold text-gray-700 bg-red-50"
                  >
                    Opportunities converted
                  </th>
                </tr>

                {/* Second Header Row - Column Headers */}
                <tr className="text-xs">
                  {/* Users Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("totalUsers")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Total
                      {selectedDealers.length > 1 && (
                        <SortIcon column="totalUsers" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("registerUsers")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Registered
                      {selectedDealers.length > 1 && (
                        <SortIcon column="registerUsers" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => onSortData("activeUsers")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Active
                      {selectedDealers.length > 1 && (
                        <SortIcon column="activeUsers" />
                      )}
                    </span>
                  </th>

                  {/* Leads Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("saLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Created
                      {selectedDealers.length > 1 && (
                        <SortIcon column="saLeads" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("manuallyEnteredLeads")}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Digital</span>
                      {selectedDealers.length > 1 && (
                        <SortIcon column="manuallyEnteredLeads" />
                      )}
                    </div>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("cxpLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {selectedDealers.length > 1 && (
                        <SortIcon column="cxpLeads" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => onSortData("icsLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with ICS
                      {selectedDealers.length > 1 && (
                        <SortIcon column="icsLeads" />
                      )}
                    </span>
                  </th>

                  {/* Followups Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("saFollowUps")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Created
                      {selectedDealers.length > 1 && (
                        <SortIcon column="saFollowUps" />
                      )}
                    </span>
                  </th>

                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("cxpFollowUps")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {selectedDealers.length > 1 && (
                        <SortIcon column="cxpFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("completedFollowUps")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Completed
                      {selectedDealers.length > 1 && (
                        <SortIcon column="completedFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("openFollowUps")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Upcoming
                      {selectedDealers.length > 1 && (
                        <SortIcon column="openFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => onSortData("closedFollowUps")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Overdue
                      {selectedDealers.length > 1 && (
                        <SortIcon column="closedFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("enquiriesCalls")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Total Calls
                      {selectedDealers.length > 1 && (
                        <SortIcon column="enquiriesCalls" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("enquiriesConnectedCalls")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Connected Calls
                      {selectedDealers.length > 1 && (
                        <SortIcon column="enquiriesConnectedCalls" />
                      )}
                    </span>
                  </th>

                  {/* Test Drives Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("totalTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Created
                      {selectedDealers.length > 1 && (
                        <SortIcon column="totalTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("cxpTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {selectedDealers.length > 1 && (
                        <SortIcon column="cxpTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("completedTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Completed
                      {selectedDealers.length > 1 && (
                        <SortIcon column="completedTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => onSortData("upcomingTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Upcoming
                      {selectedDealers.length > 1 && (
                        <SortIcon column="upcomingTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => onSortData("closedTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Overdue
                      {selectedDealers.length > 1 && (
                        <SortIcon column="closedTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => onSortData("plannedNotCompletedTestDrives")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Planned
                      {selectedDealers.length > 1 && (
                        <SortIcon column="plannedNotCompletedTestDrives" />
                      )}
                    </span>
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="bg-white text-xs relative z-10">
                {getSortedDealersForSummary()
                  .slice(0, tableLength)
                  .map((dealer, index) => (
                    <tr
                      key={dealer.dealerId || dealer.id}
                      className={`group transition-colors relative ${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      {/* Dealer Name - Click to open modal */}
                      <td className="sticky left-0 bg-inherit z-40 border-r border-gray-300 px-3 py-2 text-left text-xs text-gray-900 min-w-[180px]">
                        <button
                          className="expand-btn flex items-center cursor-pointer gap-2 text-[#222fb9] hover:text-[#1a259c] transition-colors w-full text-left group"
                          onClick={() => handleDealerClick(dealer)}
                        >
                          <span className="font-semibold truncate group-hover:underline">
                            {dealer.dealerName || dealer.name}
                          </span>
                          <i className="fas fa-chevron-right text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"></i>{" "}
                        </button>
                      </td>

                      {/* Users Data - With number formatting */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["totalUsers"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["registerUsers"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["activeUsers"])}
                      </td>

                      {/* Leads Data - With number formatting */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["saLeads"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "manuallyEnteredLeads",
                        ])}
                      </td>
                      <td
                        className={`px-2 py-1 text-center border-r border-gray-300 group-hover:bg-[#222fb9]/3 relative z-20 font-semibold ${
                          Number(getDealerValue(dealer, ["cxpLeads"])) <
                          Number(getDealerValue(dealer, ["saLeads"]))
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {getAndFormatDealerValue(dealer, ["cxpLeads"])}
                      </td>

                      <td
                        className={`px-2 py-1 text-center border-r border-gray-300 group-hover:bg-[#222fb9]/3 relative z-20 font-semibold ${
                          Number(getDealerValue(dealer, ["saLeads"])) +
                            Number(
                              getDealerValue(dealer, ["manuallyEnteredLeads"])
                            ) !==
                          Number(getDealerValue(dealer, ["icsLeads"]))
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {getAndFormatDealerValue(dealer, ["icsLeads"])}
                      </td>

                      {/* Follow-ups Data - With number formatting */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["saFollowUps"])}
                      </td>
                      <td
                        className={`px-2 py-1 text-center border-r border-gray-300 group-hover:bg-[#222fb9]/3 relative z-20 font-semibold ${
                          Number(getDealerValue(dealer, ["cxpFollowUps"])) <
                          Number(getDealerValue(dealer, ["saFollowUps"]))
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {getAndFormatDealerValue(dealer, ["cxpFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "completedFollowUps",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["openFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["closedFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "enquiriesCalls.totalCalls",
                          "callLogs.totalCalls",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "enquiriesCalls.connectedCalls",
                          "callLogs.connected",
                        ])}
                      </td>

                      {/* Test Drives Data - With number formatting */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "totalTestDrives",
                          "saTestDrives",
                        ])}
                      </td>
                      <td
                        className={`px-2 py-1 text-center border-r border-gray-300 group-hover:bg-[#222fb9]/3 relative z-20 font-semibold ${
                          Number(getDealerValue(dealer, ["cxpTestDrives"])) <
                          Number(
                            getDealerValue(dealer, [
                              "totalTestDrives",
                              "saTestDrives",
                            ])
                          )
                            ? "text-red-600"
                            : "text-gray-700"
                        }`}
                      >
                        {getAndFormatDealerValue(dealer, ["cxpTestDrives"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "completedTestDrives",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "upcomingTestDrives",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, ["closedTestDrives"])}
                      </td>

                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {formatNumber(
                          dealer?.plannedNotCompletedTestDrives ?? 0
                        )}
                      </td>

                      {/* Opportunities Data - With number formatting */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getAndFormatDealerValue(dealer, [
                          "opportunitiesConverted",
                        ])}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          {/* Show More/Less Buttons */}
          {(selectedDealers.length > 0
            ? selectedDealers.length
            : dealers.length) > 12 && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 px-2 gap-2 sm:gap-0 relative z-30">
              <div className="text-xs text-gray-500">
                Showing{" "}
                {Math.min(
                  tableLength,
                  selectedDealers.length > 0
                    ? selectedDealers.length
                    : dealers.length
                )}{" "}
                of{" "}
                {formatNumber(
                  selectedDealers.length > 0
                    ? selectedDealers.length
                    : dealers.length
                )}{" "}
                dealers
              </div>
              <div className="flex gap-1 self-end sm:self-auto">
                {tableLength <
                  (selectedDealers.length > 0
                    ? selectedDealers.length
                    : dealers.length) && (
                  <button
                    className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                    onClick={() =>
                      setTableLength(
                        selectedDealers.length > 0
                          ? selectedDealers.length
                          : dealers.length
                      )
                    }
                  >
                    <i className="fas fa-chevron-down text-[10px]"></i>
                    Show More
                  </button>
                )}

                {tableLength > 12 && (
                  <button
                    className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                    onClick={() => setTableLength(12)}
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
      {/* User Details Modal */}
      {showUserModal && selectedDealer && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-lg shadow-2xl p-6 w-[95vw] h-[95vh] mx-4 overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="hidden md:flex justify-between items-center mb-4 pb-3 border-b border-gray-300 flex-shrink-0">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800">
                  {selectedDealer.dealerName || selectedDealer.name}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200">
                    {formatNumber(
                      onGetSortedUsers(
                        selectedDealer.dealerId || selectedDealer.id
                      )?.length || 0
                    )}{" "}
                    users
                  </span>

                  {/* Time Filter Dropdown */}
                  <select
                    value={modalFilter}
                    onChange={(e) => handleModalFilterChange(e.target.value)}
                    className="time-filter px-3 py-1 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] outline-none min-w-[150px] text-xs"
                  >
                    <option value="DAY">Today</option>
                    <option value="YESTERDAY">Yesterday</option>
                    <option value="WEEK">This Week</option>
                    <option value="LAST_WEEK">Last Week</option>
                    <option value="MTD">This Month</option>
                    <option value="LAST_MONTH">Last Month</option>
                    <option value="QTD">This Quarter</option>
                    <option value="LAST_QUARTER">Last Quarter</option>
                    <option value="SIX_MONTH">Last 6 Months</option>
                    <option value="YTD">This Year</option>
                    <option value="LIFETIME">Lifetime</option>
                    <option value="CUSTOM">Custom Range</option>
                  </select>

                  {/* Add loading indicator */}
                  {loadingUsers[
                    selectedDealer.dealerId || selectedDealer.id
                  ] && (
                    <span className="text-xs text-blue-600">
                      <i className="fas fa-spinner fa-spin mr-1"></i>
                      Updating...
                    </span>
                  )}
                </div>
              </div>

              {/* Export CSV Button - On the right end */}
              <div className="flex items-center gap-3">
                <button
                  className="btn-export px-3 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-1 transition-colors shadow-sm"
                  onClick={() => {
                    const users =
                      onGetSortedUsers(
                        selectedDealer.dealerId || selectedDealer.id
                      ) || [];
                    const dealerName =
                      selectedDealer.dealerName ||
                      selectedDealer.name ||
                      "Unknown Dealer";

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
                          user.testdrives?.upcoming ?? 0,
                          user.testdrives?.closed ?? 0,
                          user.testdrives?.planned_not_completed ?? 0,
                          user.opportunitiesConverted ?? 0,
                        ].join(",")
                      ),
                    ].join("\n");

                    const blob = new Blob([csvContent], {
                      type: "text/csv;charset=utf-8;",
                    });
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.setAttribute("href", url);
                    link.setAttribute(
                      "download",
                      `users-${dealerName.replace(/\s+/g, "-")}-${
                        new Date().toISOString().split("T")[0]
                      }-${modalFilter.toLowerCase()}.csv`
                    );
                    link.style.visibility = "hidden";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  disabled={
                    loadingUsers[
                      selectedDealer.dealerId || selectedDealer.id
                    ] ||
                    !onGetSortedUsers(
                      selectedDealer.dealerId || selectedDealer.id
                    )?.length
                  }
                >
                  <i className="fas fa-download text-xs mr-1"></i>
                  Export CSV
                </button>

                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>

            {/* Mobile Version - Hidden on desktop */}
            <div className="flex md:hidden flex-col gap-3 mb-4 pb-3 border-b border-gray-300 flex-shrink-0">
              {/* Top Row - Title and Close Button */}
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-2">
                  <h2 className="text-xl font-bold text-gray-800 break-words">
                    User Details -{" "}
                    {selectedDealer.dealerName || selectedDealer.name}
                  </h2>

                  {/* User Count and Loading */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200 whitespace-nowrap">
                      {formatNumber(
                        onGetSortedUsers(
                          selectedDealer.dealerId || selectedDealer.id
                        )?.length || 0
                      )}{" "}
                      users
                    </span>

                    {loadingUsers[
                      selectedDealer.dealerId || selectedDealer.id
                    ] && (
                      <span className="text-xs text-blue-600 whitespace-nowrap">
                        <i className="fas fa-spinner fa-spin mr-1"></i>
                        Updating...
                      </span>
                    )}
                  </div>
                </div>

                {/* Close Button */}
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 text-2xl flex-shrink-0 ml-2"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              {/* Bottom Row - Filter and Export */}
              <div className="flex flex-col gap-3">
                {/* Time Filter */}
                <div className="w-full">
                  <select
                    value={modalFilter}
                    onChange={(e) => handleModalFilterChange(e.target.value)}
                    className="time-filter w-full px-3 py-2 border border-gray-300 rounded-lg bg-white hover:border-gray-400 focus:border-[#222fb9] focus:ring-1 focus:ring-[#222fb9] outline-none text-xs"
                  >
                    <option value="DAY">Today</option>
                    <option value="YESTERDAY">Yesterday</option>
                    <option value="WEEK">This Week</option>
                    <option value="LAST_WEEK">Last Week</option>
                    <option value="MTD">This Month</option>
                    <option value="LAST_MONTH">Last Month</option>
                    <option value="QTD">This Quarter</option>
                    <option value="LAST_QUARTER">Last Quarter</option>
                    <option value="SIX_MONTH">Last 6 Months</option>
                    <option value="YTD">This Year</option>
                    <option value="LIFETIME">Lifetime</option>
                    <option value="CUSTOM">Custom Range</option>
                  </select>
                </div>

                {/* Export CSV Button */}
                <button
                  className="btn-export w-full px-4 py-2 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center justify-center gap-1 transition-colors shadow-sm"
                  onClick={() => {
                    const users =
                      onGetSortedUsers(
                        selectedDealer.dealerId || selectedDealer.id
                      ) || [];
                    const dealerName =
                      selectedDealer.dealerName ||
                      selectedDealer.name ||
                      "Unknown Dealer";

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
                          user.testdrives?.upcoming ?? 0,
                          user.testdrives?.closed ?? 0,
                          user.testdrives?.planned_not_completed ?? 0,
                          user.opportunitiesConverted ?? 0,
                        ].join(",")
                      ),
                    ].join("\n");

                    const blob = new Blob([csvContent], {
                      type: "text/csv;charset=utf-8;",
                    });
                    const link = document.createElement("a");
                    const url = URL.createObjectURL(blob);
                    link.setAttribute("href", url);
                    link.setAttribute(
                      "download",
                      `users-${dealerName.replace(/\s+/g, "-")}-${
                        new Date().toISOString().split("T")[0]
                      }-${modalFilter.toLowerCase()}.csv`
                    );
                    link.style.visibility = "hidden";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  disabled={
                    loadingUsers[
                      selectedDealer.dealerId || selectedDealer.id
                    ] ||
                    !onGetSortedUsers(
                      selectedDealer.dealerId || selectedDealer.id
                    )?.length
                  }
                >
                  <i className="fas fa-download text-xs mr-1"></i>
                  Export CSV
                </button>
              </div>
            </div>

            {/* Dealer Summary Section */}
            <div
              id="syncedScroll"
              className="overflow-x-auto flex-1"
              style={{ maxHeight: "100%", minHeight: 0 }}
            >
              {/* TOP SUMMARY TABLE */}
              <div className="min-w-max mb-2 sticky top-0 z-50 bg-white shadow-sm">
                {(() => {
                  const currentDealer =
                    dealers.find(
                      (d) => d.dealerId === selectedDealer.dealerId
                    ) || selectedDealer;

                  return (
                    <table className="w-full border-collapse text-[10px] min-w-max">
                      <thead>
                        <tr className="bg-gray-100 border-b border-gray-300">
                          <th className="px-2 py-1.5 text-left font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Total
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Registered
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Active
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Created
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Digital Leads
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with ICS
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Created Followups
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Completed Followups
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Upcoming Followups
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Overdue Followups
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Total Calls
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Connected Calls
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Created Test Drives
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Completed Test Drives
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Upcoming Test Drives
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Overdue Test Drives
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Planned
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 whitespace-nowrap">
                            Opportunities Converted
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        <tr className="bg-white border-b border-gray-200">
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "totalUsers",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "registerUsers",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "activeUsers",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getAndFormatDealerValue(currentDealer, [
                              "saLeads",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "manuallyEnteredLeads",
                            ])}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-center border-r border-gray-200 ${
                              Number(
                                getDealerValue(currentDealer, ["cxpLeads"])
                              ) <
                              Number(getDealerValue(currentDealer, ["saLeads"]))
                                ? "text-red-600"
                                : "text-gray-700"
                            }`}
                          >
                            {getAndFormatDealerValue(currentDealer, [
                              "cxpLeads",
                            ])}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-center border-r border-gray-200 font-semibold ${
                              Number(
                                getDealerValue(currentDealer, ["saLeads"])
                              ) +
                                Number(
                                  getDealerValue(currentDealer, [
                                    "manuallyEnteredLeads",
                                  ])
                                ) !==
                              Number(
                                getDealerValue(currentDealer, ["icsLeads"])
                              )
                                ? "text-red-600"
                                : "text-gray-700"
                            }`}
                          >
                            {getAndFormatDealerValue(currentDealer, [
                              "icsLeads",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getAndFormatDealerValue(currentDealer, [
                              "saFollowUps",
                            ])}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-center border-r border-gray-200 font-semibold ${
                              Number(
                                getDealerValue(currentDealer, ["cxpFollowUps"])
                              ) <
                              Number(
                                getDealerValue(currentDealer, ["saFollowUps"])
                              )
                                ? "text-red-600"
                                : "text-gray-700"
                            }`}
                          >
                            {getAndFormatDealerValue(currentDealer, [
                              "cxpFollowUps",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "completedFollowUps",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "openFollowUps",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "closedFollowUps",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "enquiriesCalls.totalCalls",
                              "callLogs.totalCalls",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "enquiriesCalls.connectedCalls",
                              "callLogs.connected",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getAndFormatDealerValue(currentDealer, [
                              "totalTestDrives",
                              "saTestDrives",
                            ])}
                          </td>
                          <td
                            className={`px-2 py-1.5 text-center border-r border-gray-200 font-semibold ${
                              Number(
                                getDealerValue(currentDealer, ["cxpTestDrives"])
                              ) <
                              Number(
                                getDealerValue(currentDealer, [
                                  "totalTestDrives",
                                  "saTestDrives",
                                ])
                              )
                                ? "text-red-600"
                                : "text-gray-700"
                            }`}
                          >
                            {getAndFormatDealerValue(currentDealer, [
                              "cxpTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "completedTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "upcomingTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "closedTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {formatNumber(
                              currentDealer?.plannedNotCompletedTestDrives ?? 0
                            )}
                          </td>
                          <td className="px-2 py-1 text-center border-r border-gray-200">
                            {getAndFormatDealerValue(currentDealer, [
                              "opportunitiesConverted",
                            ])}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  );
                })()}
              </div>

              {/* ---------------- USER DETAILS TABLE ---------------- */}
              <div className="min-w-max">
                <DealerUserDetails
                  dealer={selectedDealer}
                  loadingUsers={loadingUsers}
                  onGetSortedUsers={onGetSortedUsers}
                  dealerUsers={dealerUsers}
                  currentFilter={modalFilter}
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-4 flex justify-end pt-3 border-t border-gray-300 flex-shrink-0">
              <button
                onClick={closeModal}
                className="px-4 py-1.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DealerSummaryTable;
