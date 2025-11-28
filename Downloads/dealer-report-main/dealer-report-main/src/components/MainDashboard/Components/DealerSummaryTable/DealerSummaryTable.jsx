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
  onRefreshDashboardData,
  onFetchDealerUsers, // Add this prop for modal-specific API calls
}) => {
  const [selectedDealer, setSelectedDealer] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [modalFilter, setModalFilter] = useState(selectedFilter); // Separate state for modal

  // Check if there's only one dealer to show
  const hasMultipleDealers = selectedDealers.length > 1 || dealers.length > 1;

  // Sync modal filter with parent filter when modal opens
  useEffect(() => {
    if (showUserModal) {
      setModalFilter(selectedFilter);
    }
  }, [showUserModal, selectedFilter]);

  // Add this useEffect to debug modal state
  useEffect(() => {
    if (showUserModal && selectedDealer) {
      console.log("🔍 MODAL STATE DEBUG:", {
        showUserModal,
        selectedDealer: {
          id: selectedDealer.dealerId || selectedDealer.id,
          name: selectedDealer.dealerName || selectedDealer.name,
        },
        modalFilter,
        selectedFilter,
        hasOnFetchDealerUsers: !!onFetchDealerUsers,
      });
    }
  }, [
    showUserModal,
    selectedDealer,
    modalFilter,
    selectedFilter,
    onFetchDealerUsers,
  ]);
  // ✅ CORRECTED: Add selectedDealer.dealerId to dependencies to avoid infinite loop
  useEffect(() => {
    if (showUserModal && selectedDealer) {
      const dealerId = selectedDealer.dealerId || selectedDealer.id;
      const freshDealer = dealers.find(
        (d) => (d.dealerId || d.id) === dealerId
      );

      if (freshDealer) {
        // Only update if the data actually changed
        const hasChanged =
          JSON.stringify(freshDealer) !== JSON.stringify(selectedDealer);

        if (hasChanged) {
          console.log(
            "🔄 Updating selectedDealer with fresh data from dealers prop"
          );
          setSelectedDealer(freshDealer);
        }
      }
    }
  }, [dealers, showUserModal, selectedDealer?.dealerId]); // ✅ Use dealerId specifically

  // Handle filter change in modal - this only affects the modal
  // const handleModalFilterChange = async (filterValue) => {
  //   console.log("🔧 Modal filter changing to:", filterValue);
  //   console.log("🔧 Current selected dealer:", selectedDealer);

  //   if (!selectedDealer) {
  //     console.error("❌ No selected dealer found!");
  //     return;
  //   }

  //   setModalFilter(filterValue);

  //   // Trigger API call to refresh ONLY the modal user data with new filter
  //   if (selectedDealer && onFetchDealerUsers) {
  //     const dealerId = selectedDealer.dealerId || selectedDealer.id;
  //     console.log(
  //       "🔄 Calling API with dealerId:",
  //       dealerId,
  //       "filter:",
  //       filterValue
  //     );

  //     try {
  //       await onFetchDealerUsers(dealerId, filterValue);
  //       console.log("✅ API call completed successfully");
  //     } catch (error) {
  //       console.error("❌ API call failed:", error);
  //     }
  //   } else {
  //     console.error("❌ Missing required props:", {
  //       selectedDealer: !!selectedDealer,
  //       onFetchDealerUsers: !!onFetchDealerUsers,
  //     });
  //   }
  // };
  // Handle filter change in modal - this only affects the modal
  // Handle filter change in modal - this only affects the modal
  const handleModalFilterChange = async (filterValue) => {
    console.log("🔧 Modal filter changing to:", filterValue);
    console.log("🔧 Current selected dealer:", selectedDealer);

    if (!selectedDealer) {
      console.error("❌ No selected dealer found!");
      return;
    }

    setModalFilter(filterValue);

    if (selectedDealer && onFetchDealerUsers) {
      const dealerId = selectedDealer.dealerId || selectedDealer.id;
      console.log(
        "🔄 Calling API with dealerId:",
        dealerId,
        "filter:",
        filterValue
      );

      try {
        // ✅ CRITICAL: Pass the filterValue as the second parameter
        await onFetchDealerUsers(selectedDealer, filterValue);
        console.log("✅ API call completed successfully");

        // ✅ FIX: Instead of calling onRefreshDashboardData, we need to manually update the dealers state
        // The issue is that onRefreshDashboardData refreshes ALL dealers, but we need to update just this one
        // We'll handle this in the fetchDealerUsersData function
      } catch (error) {
        console.error("❌ API call failed:", error);
      }
    } else {
      console.error("❌ Missing required props:", {
        selectedDealer: !!selectedDealer,
        onFetchDealerUsers: !!onFetchDealerUsers,
      });
    }
  };
  // When dealer is selected, fetch users with current filter
  // const handleDealerClick = (dealer) => {
  //   console.log(
  //     "🎯 Opening modal for dealer:",
  //     dealer.dealerName || dealer.name
  //   );
  //   console.log("🎯 Dealer ID:", dealer.dealerId || dealer.id);

  //   setSelectedDealer(dealer);
  //   setShowUserModal(true);

  //   // Use modalFilter instead of selectedFilter for initial load
  //   const initialFilter = modalFilter || selectedFilter;
  //   console.log("🎯 Using filter for initial load:", initialFilter);

  //   // Fetch users for this dealer with current filter
  //   if (onFetchDealerUsers) {
  //     const dealerId = dealer.dealerId || dealer.id;
  //     console.log(
  //       "🎯 Initial API call with dealerId:",
  //       dealerId,
  //       "filter:",
  //       initialFilter
  //     );
  //     onFetchDealerUsers(dealerId, initialFilter);
  //   }

  //   if (onToggleSummaryRow) {
  //     const mockEvent = { preventDefault: () => {}, stopPropagation: () => {} };
  //     onToggleSummaryRow(mockEvent, dealer);
  //   }
  // };
  // When dealer is selected, fetch users with current filter
  const handleDealerClick = (dealer) => {
    console.log(
      "🎯 Opening modal for dealer:",
      dealer.dealerName || dealer.name
    );
    console.log("🎯 Dealer ID:", dealer.dealerId || dealer.id);

    setSelectedDealer(dealer);
    setShowUserModal(true);

    // ✅ FIX: Use modalFilter instead of selectedFilter for initial load
    const initialFilter = modalFilter || selectedFilter;
    console.log("🎯 Using filter for initial load:", initialFilter);

    // ✅ FIX: Pass the filter as second parameter
    if (onFetchDealerUsers) {
      const dealerId = dealer.dealerId || dealer.id;
      console.log(
        "🎯 Initial API call with dealerId:",
        dealerId,
        "filter:",
        initialFilter
      );
      onFetchDealerUsers(dealer, initialFilter); // Pass dealer object and filter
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

      "SA Follow-ups",

      "Completed Follow-ups",
      "Upcoming Follow-ups",
      "Overdue Follow-ups",

      "Total Test Drives",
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
      ...dataToExport.map((dealer) => {
        const row = [
          `"${(dealer.dealerName || dealer.name || "").replace(/"/g, '""')}"`,
          getDealerValue(dealer, ["totalUsers"]),
          getDealerValue(dealer, ["registerUsers"]),
          getDealerValue(dealer, ["activeUsers"]),
          getDealerValue(dealer, ["saLeads"]),
          getDealerValue(dealer, ["manuallyEnteredLeads"]),

          getDealerValue(dealer, ["saFollowUps"]),

          getDealerValue(dealer, ["completedFollowUps"]),
          getDealerValue(dealer, ["openFollowUps"]),
          getDealerValue(dealer, ["closedFollowUps"]),

          getDealerValue(dealer, ["totalTestDrives"]),
          getDealerValue(dealer, ["completedTestDrives"]),
          getDealerValue(dealer, ["uniqueTestDrives"]),
          getDealerValue(dealer, ["upcomingTestDrives"]),
          getDealerValue(dealer, ["closedTestDrives"]),

          getDealerValue(dealer, ["newOrders"]),
          getDealerValue(dealer, ["netOrders"]),
          getDealerValue(dealer, ["retail"]),
          getDealerValue(dealer, ["cancellations"]),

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
              {/* Table Header - Keep your existing table header */}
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
                    colSpan={2}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-green-50"
                  >
                    Enquiries
                  </th>
                  <th
                    colSpan={4}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-purple-50"
                  >
                    Follow-ups
                  </th>
                  <th
                    colSpan={5}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-orange-50"
                  >
                    Test Drives
                  </th>
                  <th
                    colSpan={4}
                    className="border-r border-gray-300 px-2 py-2 text-center font-semibold text-gray-700 bg-orange-50"
                  >
                    Analytics{" "}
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
                    onClick={() =>
                      hasMultipleDealers && onSortData("totalUsers")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Total
                      {hasMultipleDealers && <SortIcon column="totalUsers" />}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("registerUsers")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Registered
                      {hasMultipleDealers && (
                        <SortIcon column="registerUsers" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("activeUsers")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Active
                      {hasMultipleDealers && <SortIcon column="activeUsers" />}
                    </span>
                  </th>

                  {/* Leads Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => hasMultipleDealers && onSortData("saLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      SA
                      {hasMultipleDealers && <SortIcon column="saLeads" />}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("manuallyEnteredLeads")
                    }
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>Digital Enquiries</span>
                      {hasMultipleDealers && (
                        <SortIcon column="manuallyEnteredLeads" />
                      )}
                    </div>
                  </th>
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() => hasMultipleDealers && onSortData("cxpLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {hasMultipleDealers && <SortIcon column="cxpLeads" />}
                    </span>
                  </th> */}
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => hasMultipleDealers && onSortData("icsLeads")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with ICS
                      {hasMultipleDealers && <SortIcon column="icsLeads" />}
                    </span>
                  </th> */}

                  {/* Followups Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("saFollowUps")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      SA
                      {hasMultipleDealers && <SortIcon column="saFollowUps" />}
                    </span>
                  </th>
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers &&
                      onSortData("enquiriesConnectedCalls")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Connected Calls
                      {hasMultipleDealers && (
                        <SortIcon column="enquiriesConnectedCalls" />
                      )}
                    </span>
                  </th> */}
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("cxpFollowUps")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {hasMultipleDealers && <SortIcon column="cxpFollowUps" />}
                    </span>
                  </th> */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("completedFollowUps")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Completed
                      {hasMultipleDealers && (
                        <SortIcon column="completedFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("openFollowUps")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Upcoming
                      {hasMultipleDealers && (
                        <SortIcon column="openFollowUps" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("closedFollowUps")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Overdue
                      {hasMultipleDealers && (
                        <SortIcon column="closedFollowUps" />
                      )}
                    </span>
                  </th>
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("enquiriesCalls")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Calls
                      {hasMultipleDealers && (
                        <SortIcon column="enquiriesCalls" />
                      )}
                    </span>
                  </th> */}

                  {/* Test Drives Sub-headers */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("totalTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Total
                      {hasMultipleDealers && (
                        <SortIcon column="totalTestDrives" />
                      )}
                    </span>
                  </th>
                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("cxpTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Sync with CXP
                      {hasMultipleDealers && (
                        <SortIcon column="cxpTestDrives" />
                      )}
                    </span>
                  </th> */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("completedTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Completed
                      {hasMultipleDealers && (
                        <SortIcon column="completedTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("uniqueTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Unique
                      {hasMultipleDealers && (
                        <SortIcon column="uniqueTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                    onClick={() =>
                      hasMultipleDealers && onSortData("upcomingTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Upcoming
                      {hasMultipleDealers && (
                        <SortIcon column="upcomingTestDrives" />
                      )}
                    </span>
                  </th>
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("closedTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Overdue
                      {hasMultipleDealers && (
                        <SortIcon column="closedTestDrives" />
                      )}
                    </span>
                  </th>

                  {/* ✅ ADDED: New Orders Column */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("newOrders")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      New Orders
                      {hasMultipleDealers && <SortIcon column="newOrders" />}
                    </span>
                  </th>

                  {/* ✅ ADDED: Net Orders Column */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("netOrders")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Net Orders
                      {hasMultipleDealers && <SortIcon column="netOrders" />}
                    </span>
                  </th>

                  {/* ✅ ADDED: Retail Column */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() => hasMultipleDealers && onSortData("retail")}
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Retail
                      {hasMultipleDealers && <SortIcon column="retail" />}
                    </span>
                  </th>

                  {/* ✅ ADDED: Cancellations Column */}
                  <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers && onSortData("cancellations")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Cancellations
                      {hasMultipleDealers && (
                        <SortIcon column="cancellations" />
                      )}
                    </span>
                  </th>

                  {/* <th
                    className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                    onClick={() =>
                      hasMultipleDealers &&
                      onSortData("plannedNotCompletedTestDrives")
                    }
                  >
                    <span className="inline-flex items-center justify-center gap-1">
                      Planned
                      {hasMultipleDealers && (
                        <SortIcon column="plannedNotCompletedTestDrives" />
                      )}
                    </span>
                  </th> */}
                </tr>
              </thead>

              {/* Table Body - Keep your existing table body */}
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
                      {/* <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpLeads"])}
                      </td> */}
                      {/* <td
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
                      </td> */}

                      {/* Follow-ups Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["saFollowUps"])}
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
                      {/* <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "enquiriesCalls.connectedCalls",
                          "callLogs.connected",
                        ])}
                      </td> */}
                      {/* <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpFollowUps"])}
                      </td> */}

                      {/* <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "enquiriesCalls.totalCalls",
                          "callLogs.totalCalls",
                        ])}
                      </td> */}

                      {/* Test Drives Data - With hover color */}
                      <td className="px-2 py-1 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, [
                          "totalTestDrives",
                          "saTestDrives",
                        ])}
                      </td>
                      {/* <td className="px-2 py-1 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["cxpTestDrives"])}
                      </td> */}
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

                      {/* ✅ ADDED: New Orders Column */}
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-green-600 group-hover:bg-[#222fb9]/3">
                        {getDealerValue(dealer, ["newOrders"])}
                      </td>

                      {/* ✅ ADDED: Net Orders Column */}
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-blue-600 group-hover:bg-[#222fb9]/3">
                        {getDealerValue(dealer, ["netOrders"])}
                      </td>

                      {/* ✅ ADDED: Retail Column */}
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-purple-600 group-hover:bg-[#222fb9]/3">
                        {getDealerValue(dealer, ["retail"])}
                      </td>

                      {/* ✅ ADDED: Cancellations Column */}
                      <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3">
                        {getDealerValue(dealer, ["cancellations"])}
                      </td>

                      {/* <td className="px-2 py-1 text-center border-r border-gray-300 font-semibold text-blue-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {dealer?.plannedNotCompletedTestDrives ?? 0}
                      </td> */}

                      {/* Opportunities Data - With hover color */}
                      <td className="px-2 py-1 text-center font-semibold text-green-600 group-hover:bg-[#222fb9]/3 relative z-20">
                        {getDealerValue(dealer, ["opportunitiesConverted"])}
                      </td>
                    </tr>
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
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-300 flex-shrink-0">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-800">
                  User Details -{" "}
                  {selectedDealer.dealerName || selectedDealer.name}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600 bg-white px-2 py-1 rounded border border-gray-200">
                    {onGetSortedUsers(
                      selectedDealer.dealerId || selectedDealer.id
                    )?.length || 0}{" "}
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
              {/* Export CSV Button - On the right end */}
              {/* <div className="flex items-center gap-3">
  <button
    className="btn-export px-3 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-1 transition-colors shadow-sm"
    onClick={() => {
      // ✅ FIX: Get users from dealerUsers instead of onGetSortedUsers
      const dealerId = selectedDealer.dealerId || selectedDealer.id;
      const users = dealerUsers[dealerId] || [];
      const dealerName = selectedDealer.dealerName || selectedDealer.name || "Unknown Dealer";

      console.log("📊 Exporting users data:", {
        dealerId,
        dealerName,
        usersCount: users.length,
        usersData: users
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
        "New Orders",
        "Net Orders", 
        "Retail",
        "Cancellations",
        "Opportunities Converted",
      ];

      const csvContent = [
        headers.join(","),
        ...users.map((user) => {
          // ✅ FIX: Use proper data access with fallbacks
          const row = [
            `"${(user.user || user.name || "").replace(/"/g, '""')}"`,
            `"${(user.user_role || user.role || "").replace(/"/g, '""')}"`,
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
            user.leads?.sa ?? user.saLeads ?? 0,
            user.leads?.manuallyEntered ?? user.manuallyEnteredLeads ?? 0,
            user.followups?.sa ?? user.saFollowUps ?? 0,
            user.followups?.completed ?? user.completedFollowUps ?? 0,
            user.followups?.open ?? user.openFollowUps ?? 0,
            user.followups?.closed ?? user.closedFollowUps ?? 0,
            user.testdrives?.total ?? user.totalTestDrives ?? 0,
            user.testdrives?.completed ?? user.completedTestDrives ?? 0,
            user.testdrives?.unique ?? user.uniqueTestDrives ?? 0,
            user.testdrives?.upcoming ?? user.upcomingTestDrives ?? 0,
            user.testdrives?.closed ?? user.closedTestDrives ?? 0,
            user.testdrives?.planned_not_completed ?? user.plannedNotCompletedTestDrives ?? 0,
            user.newOrders ?? 0,
            user.netOrders ?? 0,
            user.retail ?? 0,
            user.cancellations ?? 0,
            user.opportunitiesConverted ?? 0,
          ];
          return row.join(",");
        }),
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
        }-${modalFilter.toLowerCase()}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      console.log("✅ CSV export completed successfully");
    }}
    disabled={
      loadingUsers[selectedDealer.dealerId || selectedDealer.id] ||
      !dealerUsers[selectedDealer.dealerId || selectedDealer.id]?.length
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
</div> */}
            </div>

            {/* Optimized Dealer Summary Section - Get FRESH dealer data */}
            {/* Optimized Dealer Summary Section - Get FRESH dealer data */}
            <div className="mb-4 flex-shrink-0">
              <h3 className="text-sm font-semibold text-gray-800 mb-2 px-1">
                Dealer Summary -{" "}
                {selectedDealer.dealerName || selectedDealer.name}
              </h3>

              {/* Get the LATEST dealer data from the main dealers array */}
              {(() => {
                const currentDealer =
                  dealers.find((d) => d.dealerId === selectedDealer.dealerId) ||
                  selectedDealer;

                return (
                  <div
                    className="overflow-x-auto"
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
                    <table className="w-full border-collapse text-xs min-w-max">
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
                            SA
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Digital Enquiries
                          </th>
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with ICS
                          </th> */}
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            SA
                          </th>
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Connected Calls
                          </th> */}
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th> */}
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Completed
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Upcoming
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Overdue
                          </th>
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Calls
                          </th> */}
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Total
                          </th>
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Sync with CXP
                          </th> */}
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Completed
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Unique
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Upcoming
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Overdue
                          </th>
                          {/* <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            Planned
                          </th> */}
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            newOrders
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            netOrders
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            retail
                          </th>
                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 border-r border-gray-300 whitespace-nowrap">
                            cancellations
                          </th>

                          <th className="px-2 py-1.5 text-center font-semibold text-gray-700 whitespace-nowrap">
                            Opportunities Converted
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="bg-white border-b border-gray-200">
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getDealerValue(currentDealer, ["totalUsers"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, ["registerUsers"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getDealerValue(currentDealer, ["activeUsers"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getDealerValue(currentDealer, ["saLeads"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, [
                              "manuallyEnteredLeads",
                            ])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, ["cxpLeads"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold">
                            {getDealerValue(currentDealer, ["icsLeads"])}
                          </td> */}
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getDealerValue(currentDealer, ["saFollowUps"])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getDealerValue(currentDealer, [
                              "enquiriesCalls.connectedCalls",
                              "callLogs.connected",
                            ])}
                          </td> */}
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, ["cxpFollowUps"])}
                          </td> */}
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getDealerValue(currentDealer, [
                              "completedFollowUps",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 text-blue-600">
                            {getDealerValue(currentDealer, ["openFollowUps"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, ["closedFollowUps"])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, [
                              "enquiriesCalls.totalCalls",
                              "callLogs.totalCalls",
                            ])}
                          </td> */}
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getDealerValue(currentDealer, [
                              "totalTestDrives",
                              "saTestDrives",
                            ])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200">
                            {getDealerValue(currentDealer, ["cxpTestDrives"])}
                          </td> */}
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-green-600">
                            {getDealerValue(currentDealer, [
                              "completedTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-[#222fb9]">
                            {getDealerValue(currentDealer, [
                              "uniqueTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 text-blue-600">
                            {getDealerValue(currentDealer, [
                              "upcomingTestDrives",
                            ])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, [
                              "closedTestDrives",
                            ])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-blue-600">
                            {currentDealer?.plannedNotCompletedTestDrives ?? 0}
                          </td> */}
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, ["newOrders"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, ["netOrders"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, ["retail"])}
                          </td>
                          <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, ["cancellations"])}
                          </td>
                          {/* <td className="px-2 py-1.5 text-center border-r border-gray-200 font-semibold text-red-600">
                            {getDealerValue(currentDealer, [
                              "closedTestDrives",
                            ])}
                          </td> */}
                          <td className="px-2 py-1.5 text-center font-semibold text-green-600">
                            {getDealerValue(currentDealer, [
                              "opportunitiesConverted",
                            ])}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>
            {/* User Details Content */}
            <div className="flex-1 overflow-auto min-h-0">
              <DealerUserDetails
                dealer={selectedDealer}
                loadingUsers={loadingUsers}
                onGetSortedUsers={onGetSortedUsers}
                dealerUsers={dealerUsers}
                currentFilter={modalFilter}
              />
            </div>

            {/* Modal Footer */}
            <div className="mt-4 flex justify-end pt-3 border-t border-gray-300 flex-shrink-0">
              <button
                onClick={closeModal}
                className="px-4 py-1.5 bg-[#222fb9] text-white rounded-lg hover:bg-[#1a259c] transition-colors font-medium"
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
