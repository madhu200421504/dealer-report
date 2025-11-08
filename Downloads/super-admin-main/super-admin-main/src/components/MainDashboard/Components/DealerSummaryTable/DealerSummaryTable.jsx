import React from "react";
import DealerUserDetails from "./DealerUserDetails";

const DealerSummaryTable = ({
  dealers,
  selectedDealers,
  tableLength,
  setTableLength,
  expandedSummaryRow,
  dealerUsers,
  loadingUsers,
  sortColumn,
  sortDirection,
  onToggleSummaryRow,
  onSortData,
  onGetSortedUsers,
  onExportCSV,
}) => {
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
    if (onExportCSV) {
      onExportCSV();
    } else {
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
        "Total Calls",
        "Connected Calls",
        "CXP Follow-ups",
        "Completed Follow-ups",
        "Upcoming Follow-ups",
        "Overdue Follow-ups",
        "SA Test Drives",
        "CXP Test Drives",
        "Completed Test Drives",
        "Unique Test Drives",
        "Upcoming Test Drives",
        "Overdue Test Drives",
        "Planned Test Drives",
        "Opportunities Converted",
      ];

      const csvContent = [
        headers.join(","),
        ...dataToExport.map((dealer) =>
          [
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
              "enquiriesCalls.totalCalls",
              "callLogs.totalCalls",
            ]),
            getDealerValue(dealer, [
              "enquiriesCalls.connectedCalls",
              "callLogs.connected",
            ]),
            getDealerValue(dealer, ["cxpFollowUps"]),
            getDealerValue(dealer, ["completedFollowUps"]),
            getDealerValue(dealer, ["openFollowUps"]),
            getDealerValue(dealer, ["closedFollowUps"]),
            getDealerValue(dealer, ["totalTestDrives", "saTestDrives"]),
            getDealerValue(dealer, ["cxpTestDrives"]),
            getDealerValue(dealer, ["completedTestDrives"]),
            getDealerValue(dealer, ["uniqueTestDrives"]),
            getDealerValue(dealer, ["upcomingTestDrives"]),
            getDealerValue(dealer, ["closedTestDrives"]),
            getDealerValue(dealer, ["planned_not_completed"]),

            getDealerValue(dealer, ["opportunitiesConverted"]),
          ].join(",")
        ),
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
    }
  };

  return (
    <div className="table-section bg-white rounded-lg border text-xs border-gray-200 mb-1 relative z-20">
      {/* Table Header */}
      <div className="table-header px-4 py-1 border-b border-gray-200 flex flex-col sm:flex-row text-xs items-start  justify-between gap-1 sm:gap-0 bg-gray-50 relative z-30">
        <div>
          <h2 className="table-title text-xs font-bold text-gray-900">
            Dealer Summary — Engagement
          </h2>
          <p className="table-subtitle text-xs text-gray-600 mt-0.5">
            Users, Leads, Follow-ups, Test Drives (with CXP/ICS sync)
          </p>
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
                  Leads
                </th>
                <th
                  colSpan={7}
                  className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-purple-50"
                >
                  Follow-ups
                </th>
                <th
                  colSpan={7}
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
                    <SortIcon column="totalUsers" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("registerUsers")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Registered
                    <SortIcon column="registerUsers" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData("activeUsers")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Active
                    <SortIcon column="activeUsers" />
                  </span>
                </th>

                {/* Leads Sub-headers */}
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("saLeads")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    SA
                    <SortIcon column="saLeads" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("manuallyEnteredLeads")}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Digital Leads</span>
                    <SortIcon column="manuallyEnteredLeads" />
                  </div>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("cxpLeads")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Sync with CXP
                    <SortIcon column="cxpLeads" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData("icsLeads")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Sync with ICS
                    <SortIcon column="icsLeads" />
                  </span>
                </th>

                {/* Followups Sub-headers */}
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("saFollowUps")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    SA
                    <SortIcon column="saFollowUps" />
                  </span>
                </th>

                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("enquiriesConnectedCalls")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Connected Calls
                    <SortIcon column="enquiriesConnectedCalls" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("cxpFollowUps")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Sync with CXP
                    <SortIcon column="cxpFollowUps" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("completedFollowUps")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Completed
                    <SortIcon column="completedFollowUps" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("openFollowUps")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Upcoming
                    <SortIcon column="openFollowUps" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData("closedFollowUps")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Overdue
                    <SortIcon column="closedFollowUps" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("enquiriesCalls")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Calls
                    <SortIcon column="enquiriesCalls" />
                  </span>
                </th>

                {/* Test Drives Sub-headers */}
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("totalTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    SA
                    <SortIcon column="totalTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("cxpTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Sync with CXP
                    <SortIcon column="cxpTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("completedTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Completed
                    <SortIcon column="completedTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("uniqueTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Unique
                    <SortIcon column="uniqueTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData("upcomingTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Upcoming
                    <SortIcon column="upcomingTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData("closedTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Overdue
                    <SortIcon column="closedTestDrives" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData("plannedNotCompletedTestDrives")}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Planned
                    <SortIcon column="plannedNotCompletedTestDrives" />
                  </span>
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="bg-white text-xs relative z-10">
              {getSortedDealersForSummary()
                .slice(0, tableLength)
                .map((dealer, index) => (
                  <React.Fragment key={dealer.dealerId || dealer.id}>
                    {/* Main Data Row */}
                    <tr
                      className={`group transition-colors relative ${
                        index % 2 === 0 ? "bg-gray-50" : "bg-white"
                      }`}
                    >
                      {/* Dealer Name - No hover color */}
                      <td className="sticky left-0 bg-inherit z-40 border-r border-gray-300 px-3 py-2 text-left text-xs text-gray-900 min-w-[180px]">
                        <button
                          className="expand-btn flex items-center cursor-pointer gap-2 text-[#222fb9] hover:text-[#1a259c] transition-colors w-full text-left"
                          onClick={(e) => onToggleSummaryRow(e, dealer)}
                        >
                          <svg
                            className={`w-3 h-3 transform transition-transform duration-200 ${
                              expandedSummaryRow ===
                              (dealer.dealerId || dealer.id)
                                ? "rotate-90"
                                : "rotate-0"
                            }`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 5l7 7-7 7"
                            />
                          </svg>
                          <span className="font-semibold truncate">
                            {dealer.dealerName || dealer.name}
                          </span>
                        </button>
                      </td>

                      {/* Users Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-medium group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["totalUsers"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["registerUsers"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["activeUsers"])}
                      </td>

                      {/* Leads Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["saLeads"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["manuallyEnteredLeads"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpLeads"])}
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
                        {getDealerValue(dealer, ["icsLeads"])}
                      </td>
                      {/* Follow-ups Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["saFollowUps"])}
                      </td>

                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "enquiriesCalls.connectedCalls",
                          "callLogs.connected",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["completedFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 text-blue-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["openFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["closedFollowUps"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "enquiriesCalls.totalCalls",
                          "callLogs.totalCalls",
                        ])}
                      </td>
                      {/* New column for Planned — temporary until backend field is known */}

                      {/* Test Drives Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "totalTestDrives",
                          "saTestDrives",
                        ])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpTestDrives"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["completedTestDrives"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["uniqueTestDrives"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-200 text-blue-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["upcomingTestDrives"])}
                      </td>
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["closedTestDrives"])}
                      </td>

                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-blue-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {dealer?.plannedNotCompletedTestDrives ?? 0}
                      </td>

                      {/* Opportunities Data - With hover color */}
                      <td className="px-2 py-1 text-center font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["opportunitiesConverted"])}
                      </td>
                    </tr>

                    {/* Expanded User Details */}
                    {expandedSummaryRow === (dealer.dealerId || dealer.id) && (
                      <DealerUserDetails
                        dealer={dealer}
                        loadingUsers={loadingUsers}
                        onGetSortedUsers={onGetSortedUsers}
                      />
                    )}
                  </React.Fragment>
                ))}
            </tbody>
          </table>
        </div>

        {/* Show More/Less Buttons */}
        {(selectedDealers.length > 0
          ? selectedDealers.length
          : dealers.length) > 10 && (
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
              {selectedDealers.length > 0
                ? selectedDealers.length
                : dealers.length}{" "}
              dealers
            </div>
            <div className="flex gap-1 self-end sm:self-auto">
              {tableLength <
                (selectedDealers.length > 0
                  ? selectedDealers.length
                  : dealers.length) && (
                <button
                  className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                  onClick={() => setTableLength((prev) => prev + 10)}
                >
                  <i className="fas fa-chevron-down text-[10px]"></i>
                  Show More
                </button>
              )}
              {tableLength > 10 && (
                <button
                  className="px-3 py-1 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                  onClick={() => setTableLength(10)}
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
  );
};

export default DealerSummaryTable;
