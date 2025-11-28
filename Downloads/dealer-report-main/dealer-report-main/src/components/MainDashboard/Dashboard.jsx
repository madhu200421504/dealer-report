import React, { useState, useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Import components
import KpiSection from "./components/KpiSection/KpiSection";
import FilterBar from "./components/Header/FilterBar";
import DealerSummaryTable from "./Components/DealerSummaryTable/DealerSummaryTable";
import CallLogsTable from "./Components/CallLogsTable/CallLogsTable";

const Dashboard = () => {
  // State declarations
  const [selectedFilter, setSelectedFilter] = useState("DAY");
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [invalidDateRange, setInvalidDateRange] = useState(false);
  const [dealerSearch, setDealerSearch] = useState("");
  const [selectedDealers, setSelectedDealers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // ✅ ADDED: Toast throttle reference (like TrendChart)
  const lastToastTimeRef = useRef(0);

  // Data state
  const [kpiData, setKpiData] = useState({
    dealers: 0,
    activeNetwork: 0,
    users: 0,
    activeUsers: 0,
    leads: 0,
    calls: 0,
  });

  const [dealers, setDealers] = useState([]);
  const [filteredDealers, setFilteredDealers] = useState([]);
  const [dealerUsers, setDealerUsers] = useState({});
  const [userCallLogs, setUserCallLogs] = useState({});
  const [loadingUsers, setLoadingUsers] = useState({});

  // CHANGED: Track multiple expanded rows instead of single
  const [expandedSummaryRows, setExpandedSummaryRows] = useState(new Set());
  const [expandedCallLogsRows, setExpandedCallLogsRows] = useState(new Set());
  const [sortColumn, setSortColumn] = useState("saLeads");
  const [sortDirection, setSortDirection] = useState("desc");
  const [table1Length, setTable1Length] = useState(10);
  const [table2Length, setTable2Length] = useState(10);
  const [dealerSummaryCallsViewType, setDealerSummaryCallsViewType] =
    useState("table");
  const [dealerSummaryCallsDataType, setDealerSummaryCallsDataType] =
    useState("enquiries");

  // Use ref to track current filter for API calls
  const currentFilterRef = useRef("DAY");

  // ✅ ADDED: Safe toast function (like TrendChart)
  const safeToast = {
    success: (message) => {
      try {
        const now = Date.now();
        if (now - lastToastTimeRef.current > 1000) {
          toast.success(message);
          lastToastTimeRef.current = now;
        }
      } catch (error) {
        console.log("Toast error:", error);
      }
    },
    error: (message) => {
      try {
        const now = Date.now();
        if (now - lastToastTimeRef.current > 3000) {
          toast.error(message);
          lastToastTimeRef.current = now;
        }
      } catch (error) {
        console.log("Toast error:", error);
      }
    },
    warning: (message) => {
      try {
        const now = Date.now();
        if (now - lastToastTimeRef.current > 2000) {
          toast.warning(message);
          lastToastTimeRef.current = now;
        }
      } catch (error) {
        console.log("Toast error:", error);
      }
    },
  };

  // ✅ FIXED: Internet connection monitoring (like TrendChart)
  useEffect(() => {
    const handleOnline = () => {
      console.log("✅ Internet connection restored");
      setIsOnline(true);
      const now = Date.now();
      if (now - lastToastTimeRef.current > 3000) {
        safeToast.success("🌐 Internet connection restored!");
        lastToastTimeRef.current = now;
      }
    };

    const handleOffline = () => {
      console.log("❌ Internet connection lost");
      setIsOnline(false);
      const now = Date.now();
      if (now - lastToastTimeRef.current > 3000) {
        safeToast.error("📡 Please check your internet connection!");
        lastToastTimeRef.current = now;
      }
    };

    // Check initial network status
    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // ✅ FIXED: Check internet connection before API calls (like TrendChart)
  const checkInternetConnection = () => {
    if (!navigator.onLine) {
      const now = Date.now();
      if (now - lastToastTimeRef.current > 3000) {
        safeToast.error("📡 Please check your internet connection!");
        lastToastTimeRef.current = now;
      }
      return false;
    }
    return true;
  };

  // Initialize dashboard - RUNS ONLY ONCE
  useEffect(() => {
    const savedFilter = localStorage.getItem("selectedFilter") || "DAY";
    console.log("🚀 Initializing dashboard with filter:", savedFilter);
    setSelectedFilter(savedFilter);
    currentFilterRef.current = savedFilter;

    // Fetch initial data only if online
    if (savedFilter !== "CUSTOM" && checkInternetConnection()) {
      fetchDashboardData(savedFilter);
    }
  }, []);

  // Auto-expand all rows when dealers data loads
  useEffect(() => {
    if (dealers.length > 0 && selectedDealers.length === 0) {
      console.log("✅ Auto-selecting all dealers:", dealers.length);
      setSelectedDealers([...dealers]);
    }
  }, [dealers, selectedDealers.length]);

  // Filter dealers based on search
  useEffect(() => {
    if (!dealerSearch.trim()) {
      setFilteredDealers(dealers);
    } else {
      const search = dealerSearch.toLowerCase();
      setFilteredDealers(
        dealers.filter(
          (d) =>
            d.dealerName?.toLowerCase().includes(search) ||
            d.name?.toLowerCase().includes(search)
        )
      );
    }
  }, [dealerSearch, dealers]);

  // API Functions
  const mapFilterToApi = (filter) => {
    const filterMap = {
      DAY: "DAY",
      YESTERDAY: "YESTERDAY",
      WEEK: "WEEK",
      LAST_WEEK: "LAST_WEEK",
      MTD: "MTD",
      LAST_MONTH: "LAST_MONTH",
      QTD: "QTD",
      LAST_QUARTER: "LAST_QUARTER",
      SIX_MONTH: "SIX_MONTH",
      YTD: "YTD",
      LIFETIME: "LIFETIME",
      CUSTOM: "CUSTOM",
    };
    return filterMap[filter] || "DAY";
  };

  // Data processing function
  const processDealerData = (apiResponse) => {
    if (!apiResponse?.data) {
      console.log("❌ No data in API response");
      return [];
    }

    const { data } = apiResponse;
    console.log(
      "🔧 Processing API data for filter:",
      currentFilterRef.current,
      data
    );

    let dealerData = [];

    // Handle different response structures properly
    if (Array.isArray(data.dealerData)) {
      dealerData = data.dealerData;
      console.log("📊 Using dealerData array:", dealerData.length);
    } else if (data.dealerData && typeof data.dealerData === "object") {
      dealerData = [data.dealerData];
      console.log("📊 Using single dealerData object");
    } else if (data.dealerId || data.dealerName) {
      dealerData = [data];
      console.log("📊 Using direct dealer data");
    } else if (Array.isArray(data)) {
      dealerData = data;
      console.log("📊 Using direct data array");
    } else {
      console.log(
        "⚠️ No dealer data found in response structure:",
        Object.keys(data)
      );
      dealerData = [];
    }

    if (dealerData.length === 0) {
      console.log("⚠️ No dealer data found in response");
      return [];
    }

    // Process each dealer
    const processedDealers = dealerData.map((dealer, index) => {
      const getNum = (value, fallback = 0) => {
        if (value === null || value === undefined || value === "")
          return fallback;
        const num = Number(value);
        return isNaN(num) ? fallback : num;
      };

      // Enhanced data extraction with proper fallbacks
      const dealerObj = {
        dealerId: dealer.dealerId || dealer.id || `dealer-${index}`,
        dealerName: dealer.dealerName || dealer.name || "Unknown Dealer",
        id: dealer.dealerId || dealer.id || `dealer-${index}`,
        name: dealer.dealerName || dealer.name || "Unknown Dealer",

        // Users data
        totalUsers: getNum(dealer.totalUsers),
        registerUsers: getNum(dealer.registerUsers),
        activeUsers: getNum(dealer.activeUsers),

        // Leads data
        totalLeads: getNum(dealer.totalLeads),
        saLeads: getNum(dealer.saLeads),
        manuallyEnteredLeads: getNum(dealer.manuallyEnteredLeads),

        // Follow-ups data
        totalFollowUps: getNum(dealer.totalFollowUps),
        saFollowUps: getNum(dealer.saFollowUps),
        completedFollowUps: getNum(dealer.completedFollowUps),
        openFollowUps: getNum(dealer.openFollowUps),
        closedFollowUps: getNum(dealer.closedFollowUps),

        // Test drives data
        totalTestDrives: getNum(dealer.totalTestDrives || dealer.saTestDrives),
        completedTestDrives: getNum(dealer.completedTestDrives),
        uniqueTestDrives: getNum(dealer.uniqueTestDrives),
        upcomingTestDrives: getNum(dealer.upcomingTestDrives),
        closedTestDrives: getNum(dealer.closedTestDrives),

        // Analytics data
        newOrders: getNum(dealer.newOrders),
        netOrders: getNum(dealer.netOrders),
        retail: getNum(dealer.retail),
        cancellations: getNum(dealer.cancellations),
        opportunitiesConverted: getNum(dealer.opportunitiesConverted),

        // Calls data
        enquiriesCalls: dealer.enquiriesCalls || {},
        coldCalls: dealer.coldCalls || {},
        combinedCalls: dealer.combinedCalls || {}, // ✅ This is crucial!

        callLogs: dealer.callLogs || {},

        // Users data for expanded rows
        users: dealer.users || [],
      };

      console.log(`🏪 Processed dealer ${index}:`, {
        name: dealerObj.dealerName,
        saLeads: dealerObj.saLeads,
        totalUsers: dealerObj.totalUsers,
        completedFollowUps: dealerObj.completedFollowUps,
        closedFollowUps: dealerObj.closedFollowUps,
        closedTestDrives: dealerObj.closedTestDrives,
      });
      return dealerObj;
    });

    console.log(
      "🎉 Processed dealers for filter:",
      currentFilterRef.current,
      processedDealers
    );
    return processedDealers;
  };

  // MAIN DASHBOARD DATA FETCH
  const fetchDashboardData = async (filterType) => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    // Update current filter reference
    currentFilterRef.current = filterType;
    console.log("🌐 Fetching data for filter:", filterType);

    const token = localStorage.getItem("token");
    if (!token) {
      safeToast.error("🔐 No authentication token found");
      setIsLoading(false);
      return;
    }

    try {
      let url = "";
      const isCustomMode =
        filterType === "CUSTOM" && customStartDate && customEndDate;
      const apiFilterType = mapFilterToApi(filterType);

      // Build URL based on selection
      if (selectedDealers.length === 0) {
        url = isCustomMode
          ? `https://dev.smartassistapp.in/api/generalManager/dashboard/report?start_date=${customStartDate}&end_date=${customEndDate}`
          : `https://dev.smartassistapp.in/api/generalManager/dashboard/report?type=${apiFilterType}`;
      } else if (selectedDealers.length === 1) {
        const dealerId = selectedDealers[0].dealerId || selectedDealers[0].id;
        url = isCustomMode
          ? `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${dealerId}&start_date=${customStartDate}&end_date=${customEndDate}`
          : `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${dealerId}&type=${apiFilterType}`;
      } else {
        const dealerIds = selectedDealers
          .map((d) => d.dealerId || d.id)
          .join(",");
        url = isCustomMode
          ? `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealerIds=${dealerIds}&start_date=${customStartDate}&end_date=${customEndDate}`
          : `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealerIds=${dealerIds}&type=${apiFilterType}`;
      }

      console.log("🔗 API URL for filter:", filterType, url);

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        console.error("❌ HTTP Error:", response.status, response.statusText);
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const res = await response.json();
      console.log("📥 Full API Response for filter:", filterType, res);

      if (res?.status === 200 && res.data) {
        console.log("✅ API Success - Processing data...");
        const updatedDealers = processDealerData(res);

        console.log("🔄 Processed dealers count:", updatedDealers.length);

        if (updatedDealers.length === 0) {
          console.log("⚠️ No dealers after processing");
          safeToast.warning("📊 No dealer data found for selected filter");
          setDealers([]);
          setFilteredDealers([]);
          setKpiData({
            dealers: 0,
            activeNetwork: 0,
            users: 0,
            activeUsers: 0,
            leads: 0,
            calls: 0,
            totalFollowUps: 0,
            uniqueTestDrives: 0,
            completedTestDrives: 0,
            newOrders: 0,
            netOrders: 0,
            retail: 0,
            cancellations: 0,
          });
        } else {
          const sortedDealers = [...updatedDealers].sort(
            (a, b) => (b.saLeads ?? 0) - (a.saLeads ?? 0)
          );

          console.log("✅ Setting dealers state:", sortedDealers.length);

          setDealers(sortedDealers);
          setFilteredDealers(sortedDealers);

          // Enhanced KPI data mapping with all overview fields
          const overview = res.data.overview || {};
          console.log("📊 Overview data:", overview);

          const kpiUpdate = {
            dealers: overview.dealers || sortedDealers.length,
            activeNetwork: overview.activeNetwork || sortedDealers.length,
            users: overview.users || 0,
            activeUsers: overview.activeUsers || 0,
            leads: overview.leads || 0,
            calls: overview.calls || 0,
            totalFollowUps: overview.totalFollowUps || 0,
            uniqueTestDrives: overview.uniqueTestDrives || 0,
            completedTestDrives: overview.completedTestDrives || 0,
            newOrders: overview.newOrders || 0,
            netOrders: overview.netOrders || 0,
            retail: overview.retail || 0,
            cancellations: overview.cancellations || 0,
          };

          console.log("📊 Setting KPI data:", kpiUpdate);
          setKpiData(kpiUpdate);

          // safeToast.success(`✅ Data loaded for ${getFilterLabel(filterType)}`);
          console.log("✅ Data successfully loaded for filter:", filterType);
        }
      }
    } catch (error) {
      console.error("❌ API failed for filter:", filterType, error);

      // Check if error is due to network failure
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        safeToast.error("📡 Please check your internet connection!");
      } else {
        safeToast.error("❌ Failed to fetch data: " + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // User data fetch - ENHANCED VERSION with filter parameter
  const fetchDealerUsersData = async (dealer, filterType = null) => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    const id = dealer.dealerId || dealer.id;
    const token = localStorage.getItem("token");

    if (!token) {
      console.error("❌ No authentication token found");
      return;
    }

    if (!id) {
      console.error("❌ No dealer ID provided:", dealer);
      return;
    }

    // Use provided filterType or fall back to selectedFilter
    const effectiveFilter = filterType || selectedFilter;

    console.log("🔄 Fetching user data for:", {
      dealerId: id,
      dealerName: dealer.dealerName || dealer.name,
      filter: effectiveFilter,
      customStartDate,
      customEndDate,
    });

    setLoadingUsers((prev) => ({ ...prev, [id]: true }));

    try {
      let url = "";
      const isCustomMode =
        effectiveFilter === "CUSTOM" && customStartDate && customEndDate;
      const apiFilter = mapFilterToApi(effectiveFilter);

      if (isCustomMode) {
        url = `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${id}&start_date=${customStartDate}&end_date=${customEndDate}`;
      } else {
        url = `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${id}&type=${apiFilter}`;
      }

      console.log("🔗 API URL for user data:", url);

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const res = await response.json();
      console.log("📥 User data API response:", res);

      if (res?.status === 200 && res.data) {
        let userData = [];
        let freshDealerData = null;

        // Enhanced data extraction logic
        if (Array.isArray(res.data.dealerData)) {
          freshDealerData = res.data.dealerData.find(
            (d) => (d.dealerId || d.id) === id
          );
          userData = freshDealerData?.users || [];
          console.log("✅ Found users in dealerData array:", userData.length);
        } else if (
          res.data.dealerData &&
          typeof res.data.dealerData === "object"
        ) {
          freshDealerData = res.data.dealerData;
          userData = res.data.dealerData.users || [];
          console.log("✅ Found users in single dealerData:", userData.length);
        } else if (res.data.users) {
          userData = res.data.users || [];
          freshDealerData = res.data;
          console.log("✅ Found users in data.users:", userData.length);
        } else if (res.data.dealerId || res.data.dealerName) {
          userData = res.data.users || [];
          freshDealerData = res.data;
          console.log(
            "✅ Found users in single dealer response:",
            userData.length
          );
        } else {
          console.log(
            "⚠️ No user data found in response structure:",
            Object.keys(res.data)
          );
        }

        if (userData.length > 0) {
          const processedUsers = userData.map((user) => {
            console.log("🔍 Raw user data:", user);
            return {
              user_id: user.user_id,
              user: user.user,
              user_role: user.user_role,
              registerUser:
                user.registerUser !== undefined ? user.registerUser : true,
              active: user.active !== undefined ? user.active : false,
              last_login: user.last_login || null,
              leads: user.leads || {
                sa: 0,
                manuallyEntered: 0,
                cxp: 0,
                ics: 0,
              },
              followups: user.followups || {
                sa: 0,
                completed: 0,
                open: 0,
                closed: 0,
                cxp: 0,
              },
              testdrives: user.testdrives || {
                sa: 0,
                completed: 0,
                unique: 0,
                upcoming: 0,
                closed: 0,
                cxp: 0,
                planned_not_completed: 0,
              },
              newOrders: user.newOrders || 0,
              netOrders: user.netOrders || 0,
              retail: user.retail || 0,
              cancellations: user.cancellations || 0,
              opportunitiesConverted: user.opportunitiesConverted || 0,
              enquiriesCalls: user.enquiriesCalls || {},
              coldCalls: user.coldCalls || {},
            };
          });

          console.log("✅ Processed users:", processedUsers);
          setDealerUsers((prev) => ({ ...prev, [id]: processedUsers }));

          // Enhanced dealer data update with proper timing
          if (freshDealerData) {
            console.log(
              "🔄 Updating dealer data with fresh API response:",
              freshDealerData
            );

            // Process the fresh dealer data to ensure consistent structure
            const processedDealerData = {
              dealerId: freshDealerData.dealerId || freshDealerData.id || id,
              dealerName:
                freshDealerData.dealerName ||
                freshDealerData.name ||
                dealer.dealerName,
              id: freshDealerData.dealerId || freshDealerData.id || id,
              name:
                freshDealerData.dealerName ||
                freshDealerData.name ||
                dealer.dealerName,

              // Users data
              totalUsers: freshDealerData.totalUsers || 0,
              registerUsers: freshDealerData.registerUsers || 0,
              activeUsers: freshDealerData.activeUsers || 0,

              // Leads data
              totalLeads: freshDealerData.totalLeads || 0,
              saLeads: freshDealerData.saLeads || 0,
              manuallyEnteredLeads: freshDealerData.manuallyEnteredLeads || 0,
              cxpLeads: freshDealerData.cxpLeads || 0,
              icsLeads: freshDealerData.icsLeads || 0,

              // Follow-ups data
              totalFollowUps: freshDealerData.totalFollowUps || 0,
              saFollowUps: freshDealerData.saFollowUps || 0,
              completedFollowUps: freshDealerData.completedFollowUps || 0,
              openFollowUps: freshDealerData.openFollowUps || 0,
              closedFollowUps: freshDealerData.closedFollowUps || 0,
              cxpFollowUps: freshDealerData.cxpFollowUps || 0,

              // Test drives data
              totalTestDrives:
                freshDealerData.totalTestDrives ||
                freshDealerData.saTestDrives ||
                0,
              completedTestDrives: freshDealerData.completedTestDrives || 0,
              uniqueTestDrives: freshDealerData.uniqueTestDrives || 0,
              upcomingTestDrives: freshDealerData.upcomingTestDrives || 0,
              closedTestDrives: freshDealerData.closedTestDrives || 0,
              cxpTestDrives: freshDealerData.cxpTestDrives || 0,
              plannedNotCompletedTestDrives:
                freshDealerData.plannedNotCompletedTestDrives || 0,

              // Opportunities
              opportunitiesConverted:
                freshDealerData.opportunitiesConverted || 0,

              // Calls data
              enquiriesCalls: freshDealerData.enquiriesCalls || {},
              coldCalls: freshDealerData.coldCalls || {},
              callLogs: freshDealerData.callLogs || {},

              // Users array
              users: freshDealerData.users || [],
            };

            // Use setTimeout to ensure state updates happen in the right order
            setTimeout(() => {
              setDealers((prevDealers) =>
                prevDealers.map((d) =>
                  (d.dealerId || d.id) === id
                    ? { ...d, ...processedDealerData }
                    : d
                )
              );
              console.log(
                "✅ Dealer data updated in state for:",
                processedDealerData.dealerName
              );
            }, 0);
          }
        } else {
          console.log("⚠️ No user data found in response");
          setDealerUsers((prev) => ({ ...prev, [id]: [] }));
        }
      } else {
        console.log("❌ API response not successful:", res);
        setDealerUsers((prev) => ({ ...prev, [id]: [] }));
      }
    } catch (error) {
      console.error("❌ Failed to fetch dealer users:", error);

      // Check if error is due to network failure
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        safeToast.error("📡 Please check your internet connection!");
      }

      setDealerUsers((prev) => ({ ...prev, [id]: [] }));
    } finally {
      setLoadingUsers((prev) => ({ ...prev, [id]: false }));
    }
  };

  // EVENT HANDLERS
  const handleFilterChange = (filter) => {
    console.log("🔄 Filter changing to:", filter, "from:", selectedFilter);

    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    // Clear previous data immediately
    setDealers([]);
    setFilteredDealers([]);
    setSelectedDealers([]);
    setExpandedSummaryRows(new Set());
    setExpandedCallLogsRows(new Set());
    setDealerUsers({});
    setUserCallLogs({});

    // Update filter state
    setSelectedFilter(filter);
    localStorage.setItem("selectedFilter", filter);
    currentFilterRef.current = filter;

    if (filter === "CUSTOM") {
      console.log("⏳ Custom filter selected, waiting for dates");
      return;
    }

    // Fetch new data for the selected filter
    console.log("🚀 Fetching fresh data for new filter:", filter);
    fetchDashboardData(filter);
  };

  // Enhanced toggle functions to handle multiple expanded rows
  const toggleSummaryRow = async (event, dealer) => {
    event.stopPropagation();

    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    const id = dealer.dealerId || dealer.id;

    setExpandedSummaryRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });

    if (!dealerUsers[id]?.length) {
      await fetchDealerUsersData(dealer);
    }
  };

  // Enhanced toggle function for call logs
  const toggleCallLogsRow = async (event, dealer) => {
    event.stopPropagation();

    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    const id = dealer.dealerId || dealer.id;
    console.log(
      "🎯 Toggling call logs row for dealer:",
      dealer.dealerName,
      "ID:",
      id
    );
    console.log(
      "📊 Current expanded rows before toggle:",
      Array.from(expandedCallLogsRows)
    );

    setExpandedCallLogsRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
        console.log("📌 Collapsing row:", id);
      } else {
        newSet.add(id);
        console.log("📌 Expanding row:", id);

        // Force fetch user data when expanding
        if (!dealerUsers[id]?.length) {
          console.log("🔄 Fetching user data for expanded row...");
          fetchDealerUsersData(dealer);
        }
      }
      console.log("📊 Updated expandedCallLogsRows:", Array.from(newSet));
      return newSet;
    });
  };

  // Functions to expand/collapse all rows
  const expandAllSummaryRows = () => {
    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    const allIds = new Set(
      dealers.map((dealer) => dealer.dealerId || dealer.id)
    );
    setExpandedSummaryRows(allIds);

    // Fetch user data for all dealers
    dealers.forEach(async (dealer) => {
      const id = dealer.dealerId || dealer.id;
      if (!dealerUsers[id]?.length) {
        await fetchDealerUsersData(dealer);
      }
    });
  };

  const collapseAllSummaryRows = () => {
    setExpandedSummaryRows(new Set());
  };

  const expandAllCallLogsRows = () => {
    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    const allIds = new Set(
      dealers.map((dealer) => dealer.dealerId || dealer.id)
    );
    setExpandedCallLogsRows(allIds);
  };

  const collapseAllCallLogsRows = () => {
    setExpandedCallLogsRows(new Set());
  };

  // Check if all rows are expanded
  const areAllSummaryRowsExpanded = () => {
    return expandedSummaryRows.size === dealers.length && dealers.length > 0;
  };

  const areAllCallLogsRowsExpanded = () => {
    return expandedCallLogsRows.size === dealers.length && dealers.length > 0;
  };

  const applyCustomDate = () => {
    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    if (!customStartDate || !customEndDate) {
      safeToast.warning("📅 Please select both start and end dates");
      return;
    }
    if (new Date(customEndDate) < new Date(customStartDate)) {
      safeToast.error("📅 End date cannot be earlier than start date");
      return;
    }

    console.log(
      "📅 Applying custom date range:",
      customStartDate,
      "to",
      customEndDate
    );

    setDealers([]);
    setFilteredDealers([]);
    setSelectedDealers([]);
    setExpandedSummaryRows(new Set());
    setExpandedCallLogsRows(new Set());
    setDealerUsers({});

    fetchDashboardData("CUSTOM");
  };

  const validateCustomDates = () => {
    if (customStartDate && customEndDate) {
      setInvalidDateRange(new Date(customStartDate) > new Date(customEndDate));
    } else {
      setInvalidDateRange(false);
    }
  };

  const resetCustomDate = () => {
    setCustomStartDate("");
    setCustomEndDate("");
    setSelectedFilter("DAY");
    setInvalidDateRange(false);

    handleFilterChange("DAY");
  };

  const refreshDashboardData = () => {
    // Check internet connection
    if (!checkInternetConnection()) {
      return;
    }

    console.log("🔃 Refreshing data for current filter:", selectedFilter);

    setExpandedSummaryRows(new Set());
    setExpandedCallLogsRows(new Set());
    setDealerUsers({});
    setUserCallLogs({});

    fetchDashboardData(selectedFilter);
  };

  const toggleDealerSelection = (dealer) => {
    const isSelected = selectedDealers.some(
      (d) => (d.dealerId || d.id) === (dealer.dealerId || dealer.id)
    );

    let newSelectedDealers;
    if (isSelected) {
      newSelectedDealers = selectedDealers.filter(
        (d) => (d.dealerId || d.id) !== (dealer.dealerId || dealer.id)
      );
    } else {
      newSelectedDealers = [...selectedDealers, dealer];
    }

    setSelectedDealers(newSelectedDealers);
  };

  const toggleSelectAll = () => {
    if (selectedDealers.length === filteredDealers.length) {
      setSelectedDealers([]);
    } else {
      setSelectedDealers([...filteredDealers]);
    }
  };

  const clearSelection = () => {
    setSelectedDealers([]);
  };

  const isDealerSelected = (dealer) => {
    return selectedDealers.some(
      (d) => (d.dealerId || d.id) === (dealer.dealerId || dealer.id)
    );
  };

  const areAllSelected = () => {
    return (
      filteredDealers.length > 0 &&
      selectedDealers.length === filteredDealers.length
    );
  };

  const getFilterLabel = (filter) => {
    const labels = {
      DAY: "Today",
      YESTERDAY: "Yesterday",
      WEEK: "This Week",
      LAST_WEEK: "Last Week",
      MTD: "This Month",
      LAST_MONTH: "Last Month",
      QTD: "This Quarter",
      LAST_QUARTER: "Last Quarter",
      SIX_MONTH: "Last 6 Months",
      YTD: "This Year",
      LIFETIME: "Lifetime",
    };
    return labels[filter] || filter;
  };

  // Table Methods
  const sortData = (column) => {
    if (sortColumn === column) {
      setSortDirection(
        sortDirection === "asc"
          ? "desc"
          : sortDirection === "desc"
          ? "default"
          : "asc"
      );
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortedUsers = (dealerId) => {
    const users = dealerUsers[dealerId] ?? [];
    return [...users].sort((a, b) => {
      const saA = a.leads?.sa ?? 0;
      const saB = b.leads?.sa ?? 0;
      return saB - saA;
    });
  };

  const getUserCalls = (user) => {
    if (dealerSummaryCallsDataType === "enquiries") {
      return user.enquiriesCalls ?? user.calls ?? {};
    } else if (dealerSummaryCallsDataType === "coldcalls") {
      return user.coldCalls ?? user.calls ?? {};
    } else {
      return user.calls ?? {};
    }
  };

  // const getDealerCalls = (dealer) => {
  //   let calls = {};

  //   if (dealerSummaryCallsDataType === "enquiries") {
  //     calls = dealer.enquiriesCalls || {};
  //   } else if (dealerSummaryCallsDataType === "coldcalls") {
  //     calls = dealer.coldCalls || {};
  //   } else if (dealerSummaryCallsDataType === "combinedCalls") {
  //     // Use the pre-calculated combinedCalls data from API
  //     calls = dealer.combinedCalls || {};
  //   } else {
  //     calls = dealer.callLogs || {};
  //   }

  //   const durationSec = calls.durationSec ?? calls.duration ?? 0;
  //   return {
  //     ...calls,
  //     duration: formatDuration(Number(durationSec)),
  //   };
  // };
  const getDealerCalls = (dealer) => {
    console.log("📊 getDealerCalls called for:", dealer.dealerName);
    console.log("📊 Data type:", dealerSummaryCallsDataType);
    console.log("📊 Dealer calls data available:", {
      enquiriesCalls: dealer.enquiriesCalls,
      coldCalls: dealer.coldCalls,
      combinedCalls: dealer.combinedCalls,
      callLogs: dealer.callLogs,
    });

    let calls = {};

    switch (dealerSummaryCallsDataType) {
      case "enquiries":
        calls = dealer.enquiriesCalls || {};
        console.log("📊 Using enquiries data:", calls);
        break;

      case "coldcalls":
        calls = dealer.coldCalls || {};
        console.log("📊 Using coldcalls data:", calls);
        break;

      case "combinedCalls":
        // ✅ FIX: Use the combinedCalls data from API response
        calls = dealer.combinedCalls || {};
        console.log("📊 Using combinedCalls data:", calls);
        break;

      default:
        calls = dealer.callLogs || {};
        console.log("📊 Using default callLogs:", calls);
        break;
    }

    // ✅ FIX: Properly extract all call metrics with fallbacks
    const result = {
      totalCalls: calls.totalCalls || 0,
      outgoing: calls.outgoing || 0,
      incoming: calls.incoming || 0,
      connectedCalls: calls.connectedCalls || 0,
      declined: calls.declined || 0,
      missed: calls.missed || 0,
      duration: formatDuration(calls.duration || 0),
      callsAbove1Min: calls.callsAbove1Min || 0,
      avgConnected: calls.avgConnected || 0, // This might not be in your API response
    };

    console.log("📊 Final calls result for UI:", result);
    return result;
  };
  const getSortedCallLogs = async (dealerId) => {
    // Check internet connection
    if (!checkInternetConnection()) {
      return [];
    }

    console.log("🔍 Getting sorted call logs for dealer:", dealerId);
    console.log("🔍 Current data type:", dealerSummaryCallsDataType);

    try {
      // Make direct API call to get fresh data
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("❌ No token found");
        return [];
      }

      let url = "";
      if (selectedFilter === "CUSTOM" && customStartDate && customEndDate) {
        url = `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${dealerId}&start_date=${customStartDate}&end_date=${customEndDate}`;
      } else {
        const apiFilter = mapFilterToApi(selectedFilter);
        url = `https://dev.smartassistapp.in/api/generalManager/dashboard/report?dealer_id=${dealerId}&type=${apiFilter}`;
      }

      console.log("🔄 Making API call to:", url);

      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const res = await response.json();
      console.log("✅ API Response received:", res);

      if (res?.status === 200 && res.data) {
        let userData = [];

        // Extract user data from API response
        if (Array.isArray(res.data.dealerData)) {
          const dealerData = res.data.dealerData.find(
            (d) => (d.dealerId || d.id) === dealerId
          );
          userData = dealerData?.users || [];
          console.log("✅ Found users in dealerData array:", userData.length);
        } else if (
          res.data.dealerData &&
          typeof res.data.dealerData === "object"
        ) {
          userData = res.data.dealerData.users || [];
          console.log("✅ Found users in single dealerData:", userData.length);
        } else if (res.data.users) {
          userData = res.data.users || [];
          console.log("✅ Found users in data.users:", userData.length);
        } else if (res.data.dealerId || res.data.dealerName) {
          userData = res.data.users || [];
          console.log(
            "✅ Found users in single dealer response:",
            userData.length
          );
        }

        if (userData.length > 0) {
          const processedUsers = userData.map((user) => {
            console.log("🔍 Raw user data:", user);

            let calls = {};
            if (dealerSummaryCallsDataType === "enquiries") {
              calls = user.enquiriesCalls || user.calls || {};
            } else if (dealerSummaryCallsDataType === "coldcalls") {
              calls = user.coldCalls || user.calls || {};
            } else {
              calls = user.calls || {};
            }

            return {
              userId: user.user_id,
              name: user.user,
              user_role: user.user_role,
              calls: {
                total: calls.totalCalls || 0,
                outgoing: calls.outgoing || 0,
                incoming: calls.incoming || 0,
                connected: calls.connectedCalls || calls.connected || 0,
                declined: calls.declined || 0,
                duration: formatDuration(
                  calls.durationSec || calls.duration || 0
                ),
              },
            };
          });

          console.log("✅ Processed users with calls data:", processedUsers);
          const sorted = processedUsers.sort(
            (a, b) => (b.calls.total || 0) - (a.calls.total || 0)
          );
          console.log("📞 Sorted users:", sorted);
          return sorted;
        } else {
          console.log("⚠️ No user data found in API response");
          return [];
        }
      } else {
        console.log("❌ API response not successful");
        return [];
      }
    } catch (error) {
      console.error("❌ API call failed:", error);

      // Check if error is due to network failure
      if (
        error.message.includes("Failed to fetch") ||
        error.message.includes("NetworkError")
      ) {
        safeToast.error("📡 Please check your internet connection!");
      }

      return [];
    }
  };

  const formatDuration = (sec) => {
    if (!sec || sec === 0) return "00:00:00";

    const h = Math.floor(sec / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((sec % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = Math.floor(sec % 60)
      .toString()
      .padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  // Get sorted dealers for summary table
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

  const getSortedDealersForCallLogs = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;
    return [...list].sort((a, b) => {
      const totalA = getDealerCalls(a)?.totalCalls ?? 0;
      const totalB = getDealerCalls(b)?.totalCalls ?? 0;
      return totalB - totalA;
    });
  };

  // Debug effect to monitor state changes
  useEffect(() => {
    console.log("📊 CURRENT STATE:", {
      filter: selectedFilter,
      dealersCount: dealers.length,
      selectedDealersCount: selectedDealers.length,
      expandedSummaryRows: expandedSummaryRows.size,
      expandedCallLogsRows: expandedCallLogsRows.size,
      isLoading: isLoading,
      isOnline: isOnline,
    });
  }, [
    selectedFilter,
    dealers,
    selectedDealers,
    expandedSummaryRows,
    expandedCallLogsRows,
    isLoading,
    isOnline,
  ]);

  return (
    <div className="dashboard-container w-full min-h-screen bg-gray-50">
      {/* ✅ FIXED: Toast Container with proper z-index */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        style={{ zIndex: 9999 }}
      />

      {isLoading && (
        <div className="loader-overlay fixed inset-0  flex items-center justify-center z-50">
          <div className="spinner w-10 h-10 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
        </div>
      )}

      {/* ✅ ADDED: Network Status Indicator */}
      {!isOnline && (
        <div className="network-status fixed top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-xs">
          ❌ Check your internet connection
        </div>
      )}

      <div className="content-section active w-full">
        <main className="main-content p-2">
          {/* Header */}
          <div className="mb-2">
            <FilterBar
              selectedFilter={selectedFilter}
              customStartDate={customStartDate}
              customEndDate={customEndDate}
              invalidDateRange={invalidDateRange}
              dealerSearch={dealerSearch}
              selectedDealers={selectedDealers}
              getFilterLabel={getFilterLabel}
              onFilterChange={handleFilterChange}
              onCustomStartDateChange={setCustomStartDate}
              onCustomEndDateChange={setCustomEndDate}
              onDealerSearchChange={setDealerSearch}
              onValidateCustomDates={validateCustomDates}
              onApplyCustomDate={applyCustomDate}
              onResetCustomDate={resetCustomDate}
              onRefresh={refreshDashboardData}
              dealers={dealers}
              filteredDealers={filteredDealers}
              isDealerSelected={isDealerSelected}
              areAllSelected={areAllSelected}
              onToggleDealerSelection={toggleDealerSelection}
              onToggleSelectAll={toggleSelectAll}
              onClearSelection={clearSelection}
            />
          </div>

          {/* KPI Section */}
          <div className="mb-2">
            <KpiSection kpiData={kpiData} />
          </div>

          {/* Tables */}
          <div className="mb-4">
            <DealerSummaryTable
              key={`summary-${selectedFilter}-${dealers.length}`}
              dealers={getSortedDealersForSummary()}
              selectedDealers={selectedDealers}
              tableLength={table1Length}
              setTableLength={setTable1Length}
              expandedSummaryRows={expandedSummaryRows}
              dealerUsers={dealerUsers}
              loadingUsers={loadingUsers}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onToggleSummaryRow={toggleSummaryRow}
              onSortData={sortData}
              onGetSortedUsers={getSortedUsers}
              onFetchDealerUsers={fetchDealerUsersData}
              onExpandAllSummaryRows={expandAllSummaryRows}
              onCollapseAllSummaryRows={collapseAllSummaryRows}
              areAllSummaryRowsExpanded={areAllSummaryRowsExpanded}
            />

            <CallLogsTable
              dealers={getSortedDealersForCallLogs()}
              selectedDealers={selectedDealers}
              tableLength={table2Length}
              setTableLength={setTable2Length}
              expandedCallLogsRows={expandedCallLogsRows}
              userCallLogs={userCallLogs}
              loadingUsers={false}
              dealerSummaryCallsViewType={dealerSummaryCallsViewType}
              dealerSummaryCallsDataType={dealerSummaryCallsDataType}
              onToggleCallLogsRow={toggleCallLogsRow}
              onSetDealerSummaryCallsViewType={setDealerSummaryCallsViewType}
              onSetDealerSummaryCallsDataType={setDealerSummaryCallsDataType}
              onGetDealerCalls={getDealerCalls}
              onGetSortedCallLogs={getSortedCallLogs}
              onFormatDuration={formatDuration}
              onExpandAllCallLogsRows={expandAllCallLogsRows}
              onCollapseAllCallLogsRows={collapseAllCallLogsRows}
              areAllCallLogsRowsExpanded={areAllCallLogsRowsExpanded}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
