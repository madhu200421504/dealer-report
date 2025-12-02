import React, { useState, useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";

// Import components
import KpiSection from "./Components/KpiSection/KpiSection";
import FilterBar from "./Components/FilterBar/FilterBar";
import DealerSummaryTable from "./Components/DealerSummaryTable/DealerSummaryTable";
import CallLogsTable from "./Components/CallLogsTable/CallLogsTable";

const Dashboard = () => {
  // ✅ Network status state
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // State declarations
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [invalidDateRange, setInvalidDateRange] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dealerSearch, setDealerSearch] = useState("");
  const [selectedDealers, setSelectedDealers] = useState([]);
  const [tempSelectedDealers, setTempSelectedDealers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshingSA, setRefreshingSA] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [showQuickActionBtn, setShowQuickActionBtn] = useState(true);
  const [lastScrollTop, setLastScrollTop] = useState(0);
  const [isVerticalScroll, setIsVerticalScroll] = useState(true);
  const [expandedSummaryRow, setExpandedSummaryRow] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [sortColumn, setSortColumn] = useState("saLeads");
  const [sortDirection, setSortDirection] = useState("desc");
  const [table1Length, setTable1Length] = useState(12);
  const [table2Length, setTable2Length] = useState(12);
  const [dealerSummaryCallsViewType, setDealerSummaryCallsViewType] =
    useState("table");
  const [dealerSummaryCallsDataType, setDealerSummaryCallsDataType] =
    useState("combinedCalls");
  
  // Data state
  const [kpiData, setKpiData] = useState({
    dealers: 0,
    activeNetwork: 0,
    users: 0,
    activeUsers: 0,
    leads: 0,
    calls: 0,
    totalFollowUps: 0,
    uniqueTestDrives: 0,
    completedTestDrives: 0,
  });

  const [dealers, setDealers] = useState([]);
  const [filteredDealers, setFilteredDealers] = useState([]);
  const [dealerUsers, setDealerUsers] = useState({});
  const [userCallLogs, setUserCallLogs] = useState({});
  const [loadingUsers, setLoadingUsers] = useState({});

  const headerRef = useRef(null);
  const originalHeaderOffsetTop = useRef(0);
  const isInitialMount = useRef(true);
  const isAutoUpdate = useRef(false);
  const hasInitialized = useRef(false);

  // ✅ Axios instance with base config
  const api = axios.create({
    baseURL: "https://dev.smartassistapp.in/api",
    timeout: 30000,
  });

  // ✅ Axios request interceptor for auth
  api.interceptors.request.use(
    (config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // ✅ Axios response interceptor for error handling
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        localStorage.removeItem("token");
      }
      return Promise.reject(error);
    }
  );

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

  // ✅ Network detection effect
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("🌐 Internet connection restored!");
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error("📡 Please check your internet connection!");
    };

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

  // ✅ FIXED: COMPLETE API IMPLEMENTATION - ALWAYS PASS dealer_Ids
 // ✅ FINAL FIXED: API IMPLEMENTATION WITH CACHE BUSTING
// ✅ FIXED: COMPLETE API IMPLEMENTATION - BETTER LOGGING
const fetchSuperAdminDashboard = async (type) => {
  setIsLoading(true);

  const isCustomMode = selectedFilter === "CUSTOM" && customStartDate && customEndDate;

  try {
    let url = "/superAdmin/dashboard/NoSM";
    
    // ✅ BETTER LOGGING FOR DEBUGGING
    console.log("🔍 DEBUG - Before API call:", {
      selectedDealersCount: selectedDealers.length,
      tempSelectedDealersCount: tempSelectedDealers.length,
      selectedFilter,
      type
    });

    // ✅ ALWAYS PASS dealer_Ids PARAMETER
    const dealerIds = selectedDealers.length > 0 
      ? selectedDealers.map((d) => d.dealerId).join(",")
      : "";

    // ✅ ALWAYS ADD TIMESTAMP FOR CACHE BUSTING
    const timestamp = new Date().getTime();

    console.log("🔄 API CALL - Fetching dashboard:", { 
      selectedDealersCount: selectedDealers.length,
      dealerIds: dealerIds || 'EMPTY - CHECK WHY!',
      dealerIdsLength: dealerIds.length,
      type,
      timestamp
    });

    let params = {
      dealer_Ids: dealerIds, // ✅ ALWAYS dealer_Ids
      _t: timestamp, // ✅ ALWAYS cache busting
    };

    if (isCustomMode) {
      params.start_date = customStartDate;
      params.end_date = customEndDate;
    } else {
      params.type = type;
    }

    console.log("📡 Final API URL Params:", params);

    const response = await api.get(url, { 
      params,
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    });

    if (response.data?.status === 200 && response.data.data) {
      const newDealerData = response.data.data.dealerData ?? [];

      // Process and update data
      const updatedDealers = newDealerData.map((d) => ({
        ...d,
        callLogs: d.callLogs || {
          totalCalls: 0,
          outgoing: 0,
          incoming: 0,
          connected: 0,
          declined: 0,
          durationSec: 0,
        },
      }));

      updatedDealers.sort((a, b) => (b.saLeads ?? 0) - (a.saLeads ?? 0));

      setDealers(updatedDealers);
      setFilteredDealers(updatedDealers);

      // Update KPI data
      const updatedKpi = {
        dealers: response.data.data.dealers ?? 0,
        activeNetwork: response.data.data.activeNetwork ?? 0,
        users: response.data.data.users ?? 0,
        activeUsers: response.data.data.activeUsers ?? 0,
        leads: response.data.data.leads ?? 0,
        calls: response.data.data.calls ?? 0,
        totalFollowUps: response.data.data.totalFollowUps ?? 0,
        uniqueTestDrives: response.data.data.uniqueTestDrives ?? 0,
        completedTestDrives: response.data.data.completedTestDrives ?? 0,
      };

      setKpiData(updatedKpi);
      localStorage.setItem("kpiData", JSON.stringify(updatedKpi));
      
      console.log("✅ Dashboard data fetched successfully");
    } else {
      toast.error(response.data?.message || "Failed to fetch dashboard data");
    }
  } catch (error) {
    console.error("❌ API failed:", error);
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else {
      toast.error("Failed to fetch dashboard data");
    }
  } finally {
    setIsLoading(false);
  }
};

  // ✅ FIXED: Other API functions with ALWAYS dealer_Ids parameter
  const toggleSummaryRow = async (event, dealer) => {
    event.stopPropagation();
    const id = dealer.dealerId;

    if (expandedSummaryRow === id) {
      setExpandedSummaryRow(null);
      return;
    }

    setExpandedSummaryRow(id);
    if (dealerUsers[id]?.length) return;

    setLoadingUsers((prev) => ({ ...prev, [id]: true }));

    try {
      let params = {};
      if (selectedFilter === "CUSTOM" && customStartDate && customEndDate) {
        params = { 
          dealer_Ids: id, // ✅ ALWAYS dealer_Ids for single dealer
          start_date: customStartDate, 
          end_date: customEndDate 
        };
      } else {
        params = { 
          dealer_Ids: id, // ✅ ALWAYS dealer_Ids for single dealer
          type: selectedFilter 
        };
      }

      const response = await api.get("/superAdmin/dashboard/NoSM", { params });
      const res = response.data;

      const dealerData = Array.isArray(res?.data?.dealerData)
        ? res.data.dealerData.find((d) => d.dealerId === id)
        : res?.data?.dealerData;

      if (dealerData) {
        setDealerUsers((prev) => ({
          ...prev,
          [id]: dealerData.users || [],
        }));

        const userLogs = dealerData.users?.map((user) => {
          const durationSec = Number(user.calls?.durationSec ?? 0);
          return {
            userId: user.user_id,
            name: user.user,
            role: user.user_role,
            active: user.active,
            calls: {
              total: Number(user.calls?.totalCalls ?? 0),
              outgoing: Number(user.calls?.outgoing ?? 0),
              incoming: Number(user.calls?.incoming ?? 0),
              connected: Number(user.calls?.connected ?? 0),
              declined: Number(user.calls?.declined ?? 0),
              duration: formatDuration(durationSec),
              durationSec,
              avgConnected: user.calls?.avgConnected ?? 0,
              callsAbove1Min: user.calls?.callsAbove1Min ?? 0,
            },
          };
        }) || [];

        setUserCallLogs((prev) => ({
          ...prev,
          [id]: userLogs,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch dealer users:", error);
      toast.error("Failed to fetch user details");
    } finally {
      setLoadingUsers((prev) => ({ ...prev, [id]: false }));
    }
  };

  const fetchDealerUsers = async (dealer) => {
    const id = dealer.dealerId;
    setLoadingUsers((prev) => ({ ...prev, [id]: true }));

    try {
      let params = {};
      if (selectedFilter === "CUSTOM" && customStartDate && customEndDate) {
        params = { 
          dealer_Ids: id, // ✅ ALWAYS dealer_Ids for single dealer
          start_date: customStartDate, 
          end_date: customEndDate 
        };
      } else {
        params = { 
          dealer_Ids: id, // ✅ ALWAYS dealer_Ids for single dealer
          type: selectedFilter 
        };
      }

      const response = await api.get("/superAdmin/dashboard/NoSM", { params });
      const res = response.data;

      const dealerData = Array.isArray(res?.data?.dealerData)
        ? res.data.dealerData.find((d) => d.dealerId === id)
        : res?.data?.dealerData;

      if (dealerData) {
        const userLogs = dealerData.users?.map((user) => {
          return {
            userId: user.user_id,
            name: user.user,
            calls: user.calls || {},
            enquiriesCalls: user.enquiriesCalls || {},
            coldCalls: user.coldCalls || {},
            combinedCalls: user.combinedCalls || {},
          };
        }) || [];

        setUserCallLogs((prev) => ({
          ...prev,
          [id]: userLogs,
        }));
      }
    } catch (error) {
      console.error("Failed to fetch dealer users:", error);
      toast.error("Failed to fetch user call logs");
    } finally {
      setLoadingUsers((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleFetchUsersByDateFilter = async (dealerId, dateFilter) => {
    setLoadingUsers((prev) => ({ ...prev, [dealerId]: true }));

    try {
      const isCustomMode = dateFilter === "CUSTOM" && customStartDate && customEndDate;

      let params = {};
      if (isCustomMode) {
        params = { 
          dealer_Ids: dealerId, // ✅ ALWAYS dealer_Ids for single dealer
          start_date: customStartDate, 
          end_date: customEndDate 
        };
      } else {
        params = { 
          dealer_Ids: dealerId, // ✅ ALWAYS dealer_Ids for single dealer
          type: dateFilter 
        };
      }

      const response = await api.get("/superAdmin/dashboard/NoSM", { params });
      const res = response.data;

      const dealerData = Array.isArray(res?.data?.dealerData)
        ? res.data.dealerData.find((d) => d.dealerId === dealerId)
        : res?.data?.dealerData;

      if (dealerData) {
        setDealers((prevDealers) =>
          prevDealers.map((dealer) =>
            dealer.dealerId === dealerId
              ? { ...dealer, ...dealerData }
              : dealer
          )
        );

        setFilteredDealers((prevFiltered) =>
          prevFiltered.map((dealer) =>
            dealer.dealerId === dealerId ? { ...dealer, ...dealerData } : dealer
          )
        );

        if (dealerData.users) {
          setDealerUsers((prev) => ({
            ...prev,
            [dealerId]: dealerData.users || [],
          }));

          const userLogs = dealerData.users?.map((user) => ({
            userId: user.user_id,
            name: user.user,
            calls: user.calls || {},
            enquiriesCalls: user.enquiriesCalls || {},
            coldCalls: user.coldCalls || {},
            combinedCalls: user.combinedCalls || {},
          })) || [];

          setUserCallLogs((prev) => ({
            ...prev,
            [dealerId]: userLogs,
          }));
        }

        return { ...dealerData };
      }

      return null;
    } catch (error) {
      console.error("❌ Failed to fetch users by date filter:", error);
      toast.error("Failed to fetch user data: " + (error.response?.data?.message || error.message));
      return null;
    } finally {
      setLoadingUsers((prev) => ({ ...prev, [dealerId]: false }));
    }
  };

  // Rest of the functions remain the same...
  const toggleCallLogsRow = async (event, dealer) => {
    event.stopPropagation();
    const id = dealer.dealerId;

    if (expandedRow === id) {
      setExpandedRow(null);
      return;
    }

    setExpandedRow(id);
    await fetchDealerUsers(dealer);
  };

  // Filter dealers based on search
  useEffect(() => {
    if (!dealerSearch.trim()) {
      setFilteredDealers(dealers);
    } else {
      const search = dealerSearch.toLowerCase();
      setFilteredDealers(
        dealers.filter((d) => d.dealerName?.toLowerCase().includes(search))
      );
    }
  }, [dealerSearch, dealers]);

  // ✅ FIXED: Auto-update selectedDealers when dealers data changes - ONLY INITIAL LOAD
  useEffect(() => {
    console.log("🔄 Dealers changed! New count:", dealers.length);

    if (dealers.length > 0 && selectedDealers.length === 0 && !hasInitialized.current) {
      console.log("🚀 Initial load - selecting all dealers");
      setSelectedDealers([...dealers]);
      setTempSelectedDealers([...dealers]);
    }
  }, [dealers]);

  // ✅ FIXED: Initialization Effect
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Authentication required. Please login first.");
      console.error("No token found in localStorage");
      return;
    }

    const savedFilter = localStorage.getItem("selectedFilter");
    const savedData = localStorage.getItem("kpiData");

    if (savedData) setKpiData(JSON.parse(savedData));

    if (headerRef.current)
      originalHeaderOffsetTop.current = headerRef.current.offsetTop;

    const initialFilter = savedFilter && savedFilter !== "CUSTOM" ? savedFilter : "DAY";

    console.log("🚀 Initializing with filter:", initialFilter);

    setSelectedFilter(initialFilter);
    fetchSuperAdminDashboard(mapFilterToApi(initialFilter));

    hasInitialized.current = true;
  }, []);

  // ✅ FIXED: Filter Change Effect (Skip initial mount)
  useEffect(() => {
    if (!hasInitialized.current) return;

    if (isInitialMount.current) {
      isInitialMount.current = false;
      console.log("⏭️ Skipping initial mount - already fetched");
      return;
    }

    if (!selectedFilter) return;

    console.log("✅ Filter changed - fetching:", selectedFilter);
    fetchSuperAdminDashboard(mapFilterToApi(selectedFilter));
  }, [selectedFilter]);

  // ✅ FIXED: Custom Date Effect
  useEffect(() => {
    if (!hasInitialized.current) return;
    if (selectedFilter !== "CUSTOM") return;
    if (!customStartDate || !customEndDate) return;

    console.log("📅 Custom date changed - fetching:", customStartDate, customEndDate);
    fetchSuperAdminDashboard("CUSTOM");
  }, [customStartDate, customEndDate, selectedFilter]);

  // ✅ DEBUG: Monitor selectedDealers changes - ADD THIS EFFECT
useEffect(() => {
  console.log("🎯 SELECTED_DEALERS_UPDATED:", {
    count: selectedDealers.length,
    dealers: selectedDealers.map(d => ({ 
      id: d.dealerId, 
      name: d.dealerName 
    }))
  });
}, [selectedDealers]);

// ✅ DEBUG: Monitor tempSelectedDealers changes  
useEffect(() => {
  console.log("🎯 TEMP_SELECTED_DEALERS_UPDATED:", {
    count: tempSelectedDealers.length,
    dealers: tempSelectedDealers.map(d => ({ 
      id: d.dealerId, 
      name: d.dealerName 
    }))
  });
}, [tempSelectedDealers]);

// ✅ Save all dealers to localStorage when first loaded
useEffect(() => {
  if (dealers.length > 0 && !localStorage.getItem("allDealers")) {
    localStorage.setItem("allDealers", JSON.stringify(dealers));
    console.log("💾 Saved all dealers to localStorage:", dealers.length);
  }
}, [dealers]);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      setShowQuickActionBtn(scrollY < lastScrollTop);
      setLastScrollTop(scrollY <= 0 ? 0 : scrollY);
      setIsSticky(scrollY >= originalHeaderOffsetTop.current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollTop]);

  // ✅ FIXED: Apply dealer selection - This will trigger API call
// ✅ FIXED: Apply dealer selection - PROPERLY UPDATE SELECTED DEALERS
// ✅ ALTERNATIVE FIX: Direct tempSelectedDealers use karo
const applyDealerSelection = () => {
  console.log("🔄 Applying dealer selection - ALTERNATIVE FIX");
  
  // ✅ Use tempSelectedDealers directly for API call FIRST
  const dealerIdsForApi = tempSelectedDealers.length > 0 
    ? tempSelectedDealers.map((d) => d.dealerId).join(",")
    : "";

  console.log("📊 Direct API call with:", {
    tempSelectedCount: tempSelectedDealers.length,
    dealerIdsForApi: dealerIdsForApi || 'EMPTY'
  });

  // ✅ THEN update state
  setSelectedDealers([...tempSelectedDealers]);
  setDropdownOpen(false);
  
  // ✅ Make API call with the temp dealers directly
  const apiFilter = mapFilterToApi(selectedFilter);
  
  // ✅ Create custom API call with temp dealers
  const fetchWithTempDealers = async () => {
    setIsLoading(true);
    try {
      let url = "/superAdmin/dashboard/NoSM";
      const timestamp = new Date().getTime();

      let params = {
        dealer_Ids: dealerIdsForApi, // ✅ Use temp dealers directly
        _t: timestamp,
      };

      if (selectedFilter === "CUSTOM" && customStartDate && customEndDate) {
        params.start_date = customStartDate;
        params.end_date = customEndDate;
      } else {
        params.type = apiFilter;
      }

      console.log("🎯 DIRECT API CALL with temp dealers:", params);

      const response = await api.get(url, { params });
      
      if (response.data?.status === 200 && response.data.data) {
        const newDealerData = response.data.data.dealerData ?? [];
        const updatedDealers = newDealerData.map((d) => ({
          ...d,
          callLogs: d.callLogs || {
            totalCalls: 0, outgoing: 0, incoming: 0, connected: 0, declined: 0, durationSec: 0,
          },
        }));

        updatedDealers.sort((a, b) => (b.saLeads ?? 0) - (a.saLeads ?? 0));
        setDealers(updatedDealers);
        setFilteredDealers(updatedDealers);

        const updatedKpi = {
          dealers: response.data.data.dealers ?? 0,
          activeNetwork: response.data.data.activeNetwork ?? 0,
          users: response.data.data.users ?? 0,
          activeUsers: response.data.data.activeUsers ?? 0,
          leads: response.data.data.leads ?? 0,
          calls: response.data.data.calls ?? 0,
          totalFollowUps: response.data.data.totalFollowUps ?? 0,
          uniqueTestDrives: response.data.data.uniqueTestDrives ?? 0,
          completedTestDrives: response.data.data.completedTestDrives ?? 0,
        };

        setKpiData(updatedKpi);
        localStorage.setItem("kpiData", JSON.stringify(updatedKpi));
        
        console.log("✅ Dashboard data fetched successfully with temp dealers");
      }
    } catch (error) {
      console.error("❌ API failed:", error);
      toast.error("Failed to fetch dashboard data");
    } finally {
      setIsLoading(false);
    }
  };

  fetchWithTempDealers();
};

  // ✅ FIXED: Cancel dealer selection
  const cancelDealerSelection = () => {
    console.log("❌ Canceling dealer selection");
    setTempSelectedDealers([...selectedDealers]);
    setDropdownOpen(false);
  };

  // ✅ FIXED: Toggle temporary dealer selection
  const toggleTempDealerSelection = (dealer) => {
    const isSelected = tempSelectedDealers.some(
      (d) => d.dealerId === dealer.dealerId
    );
    let newSelectedDealers;

    if (isSelected) {
      newSelectedDealers = tempSelectedDealers.filter(
        (d) => d.dealerId !== dealer.dealerId
      );
    } else {
      newSelectedDealers = [...tempSelectedDealers, dealer];
    }

    setTempSelectedDealers(newSelectedDealers);
  };

  // ✅ FIXED: Toggle temporary select all
  const toggleTempSelectAll = () => {
    if (tempSelectedDealers.length === filteredDealers.length) {
      setTempSelectedDealers([]);
    } else {
      setTempSelectedDealers([...filteredDealers]);
    }
  };

  // ✅ FIXED: Clear temporary selection
  const clearTempSelection = () => {
    setTempSelectedDealers([]);
  };

  // ✅ FIXED: Check if all are temporarily selected
  const areAllTempSelected = () => {
    return tempSelectedDealers.length === filteredDealers.length && filteredDealers.length > 0;
  };

  // ✅ FIXED: Check if dealer is temporarily selected
  const isDealerTempSelected = (dealer) => {
    return tempSelectedDealers.some((d) => d.dealerId === dealer.dealerId);
  };

  const handleFilterChange = (filter) => {
    setExpandedSummaryRow(null);
    setExpandedRow(null);
    setSelectedFilter(filter);
    localStorage.setItem("selectedFilter", filter);
    
    // ✅ IMMEDIATELY FETCH DATA WHEN FILTER CHANGES
    if (filter !== "CUSTOM") {
      fetchSuperAdminDashboard(mapFilterToApi(filter));
    }
  };

  const validateCustomDates = () => {
    if (customStartDate && customEndDate) {
      setInvalidDateRange(new Date(customStartDate) > new Date(customEndDate));
    } else {
      setInvalidDateRange(false);
    }
  };

  const applyCustomDate = () => {
    if (!customStartDate || !customEndDate) {
      toast.warning("Please select both start and end dates");
      return;
    }

    if (new Date(customEndDate) < new Date(customStartDate)) {
      toast.error("End date cannot be earlier than start date");
      return;
    }

    setIsLoading(true);
    setSelectedFilter("CUSTOM");
    localStorage.setItem("selectedFilter", "CUSTOM");
    // ✅ Data fetch will be triggered by useEffect
  };

  const resetCustomDate = () => {
    setCustomStartDate("");
    setCustomEndDate("");
    setSelectedFilter("DAY");
    setInvalidDateRange(false);
    // ✅ Data fetch will be triggered by useEffect
  };

  const refreshSuperAdminDealers = () => {
    setRefreshingSA(true);
    const expandedSummary = expandedSummaryRow;
    const expandedCallLogs = expandedRow;

    setExpandedSummaryRow(null);
    setExpandedRow(null);

    const apiFilter = mapFilterToApi(selectedFilter);
    fetchSuperAdminDashboard(apiFilter);

    setTimeout(() => {
      setExpandedSummaryRow(expandedSummary);
      setExpandedRow(expandedCallLogs);
      setRefreshingSA(false);
    }, 1500);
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

  // Table Methods (remain the same)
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

  const getDealerCalls = (dealer) => {
    let calls = {};

    if (dealerSummaryCallsDataType === "enquiries") {
      calls = dealer.enquiriesCalls || {};
    } else if (dealerSummaryCallsDataType === "coldcalls") {
      calls = dealer.coldCalls || {};
    } else if (dealerSummaryCallsDataType === "combinedCalls") {
      calls = dealer.combinedCalls || {};
    } else {
      calls = dealer.callLogs || {};
    }

    const durationSec = calls.durationSec ?? calls.duration ?? 0;
    return {
      ...calls,
      duration: formatDuration(Number(durationSec)),
    };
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

  const getSortedUsers = (dealerId) => {
    const users = dealerUsers[dealerId] ?? [];
    return [...users].sort((a, b) => {
      const saA = a.leads?.sa ?? 0;
      const saB = b.leads?.sa ?? 0;

      if (saB !== saA) return saB - saA;
      if (a.active && !b.active) return -1;
      if (!a.active && b.active) return 1;

      return a.user.toLowerCase().localeCompare(b.user.toLowerCase());
    });
  };

  const getSortedCallLogs = (dealerId) => {
    const users = userCallLogs[dealerId] ?? [];
    return [...users].sort(
      (a, b) => (b.calls.total ?? 0) - (a.calls.total ?? 0)
    );
  };

  const formatDuration = (sec) => {
    const h = Math.floor(sec / 3600)
      .toString()
      .padStart(2, "0");
    const m = Math.floor((sec % 3600) / 60)
      .toString()
      .padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${h}:${m}:${s}`;
  };

  // Get sorted dealers for summary table
  const getSortedDealersForSummary = () => {
    const list = selectedDealers.length > 0 ? [...selectedDealers] : [...dealers];

    if (!sortColumn || sortDirection === "default") return list;

    return [...list].sort((a, b) => {
      const valA = a[sortColumn] ?? 0;
      const valB = b[sortColumn] ?? 0;
      return sortDirection === "asc" ? valA - valB : valB - valA;
    });
  };

  // Get sorted dealers for call logs table
  const getSortedDealersForCallLogs = () => {
    const list = selectedDealers.length > 0 ? selectedDealers : dealers;
    return [...list].sort((a, b) => {
      const totalA = getDealerCalls(a)?.totalCalls ?? 0;
      const totalB = getDealerCalls(b)?.totalCalls ?? 0;
      return totalB - totalA;
    });
  };

  return (
    <div className="dashboard-container w-full min-h-screen bg-gray-50">
     {/* <ToastContainer
  position="top-right"
  autoClose={3000}       // 3 seconds
  hideProgressBar={false}
  newestOnTop={false}
  closeOnClick
  rtl={false}            // rtl={true} mat rakho jab tak Arabic UI na ho
  pauseOnFocusLoss
  draggable
  pauseOnHover
  theme="light"
/> */}


      {/* Loading Overlay */}
      {isLoading && (
        <div className="loader-overlay fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="spinner w-10 h-10 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
        </div>
      )}
      
      {/* Header */}
      <FilterBar
        selectedFilter={selectedFilter}
        customStartDate={customStartDate}
        customEndDate={customEndDate}
        invalidDateRange={invalidDateRange}
        dealerSearch={dealerSearch}
        selectedDealers={selectedDealers}
        tempSelectedDealers={tempSelectedDealers}
        isSticky={isSticky}
        headerRef={headerRef}
        getFilterLabel={getFilterLabel}
        onFilterChange={handleFilterChange}
        onCustomStartDateChange={setCustomStartDate}
        onCustomEndDateChange={setCustomEndDate}
        onDealerSearchChange={setDealerSearch}
        onValidateCustomDates={validateCustomDates}
        onApplyCustomDate={applyCustomDate}
        onResetCustomDate={resetCustomDate}
        onRefresh={refreshSuperAdminDealers}
        refreshingSA={refreshingSA}
        dealers={dealers}
        filteredDealers={filteredDealers}
        isDealerTempSelected={isDealerTempSelected}
        areAllTempSelected={areAllTempSelected}
        onToggleTempDealerSelection={toggleTempDealerSelection}
        onToggleTempSelectAll={toggleTempSelectAll}
        onClearTempSelection={clearTempSelection}
        onApplyDealerSelection={applyDealerSelection}
        onCancelDealerSelection={cancelDealerSelection}
        dropdownOpen={dropdownOpen}
        setDropdownOpen={setDropdownOpen}
      />

      {/* Main Content - Full Width */}
      <div className="content-section active py-0 px-4 lg:px-6 w-full">
        <main className="main-content w-full">
          {/* KPI Section */}
          <div className="w-full">
            <KpiSection kpiData={kpiData} />
          </div>

          {/* Tables - Full Width */}
          <div className="w-full">
            <DealerSummaryTable
              dealers={getSortedDealersForSummary()}
              selectedDealers={selectedDealers}
              tableLength={table1Length}
              setTableLength={setTable1Length}
              expandedSummaryRow={expandedSummaryRow}
              dealerUsers={dealerUsers}
              loadingUsers={loadingUsers}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
              onToggleSummaryRow={toggleSummaryRow}
              onSortData={sortData}
              onGetSortedUsers={getSortedUsers}
              selectedFilter={selectedFilter}
              onFilterChange={handleFilterChange}
              onFetchDealerUsers={handleFetchUsersByDateFilter}
            />

            <CallLogsTable
              dealers={getSortedDealersForCallLogs()}
              selectedDealers={selectedDealers}
              tableLength={table2Length}
              setTableLength={setTable2Length}
              expandedRow={expandedRow}
              userCallLogs={userCallLogs}
              loadingUsers={loadingUsers}
              dealerSummaryCallsViewType={dealerSummaryCallsViewType}
              dealerSummaryCallsDataType={dealerSummaryCallsDataType}
              onToggleCallLogsRow={toggleCallLogsRow}
              onSetDealerSummaryCallsViewType={setDealerSummaryCallsViewType}
              onSetDealerSummaryCallsDataType={setDealerSummaryCallsDataType}
              onGetDealerCalls={getDealerCalls}
              onGetSortedCallLogs={getSortedCallLogs}
              onFormatDuration={formatDuration}
              onGetUserCalls={getUserCalls}
              selectedTimePeriod={selectedFilter}
            />
          </div>
        </main>
      </div>

      {/* Click outside handler for dropdown */}
      {dropdownOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setDropdownOpen(false)}
        ></div>
      )}
    </div>
  );
};

export default Dashboard;