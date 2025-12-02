import { useState, useEffect } from "react";
import axios from "axios";

/**
 * useApi hook with Apply Button functionality
 * - selectedDateFilter: string (DAY, YESTERDAY, WEEK, MTD, etc.)
 * - roleFilter: "PS" | "SM" | "Both"
 */
export const useApi = (selectedDateFilter, roleFilter) => {
  const [isLoading, setIsLoading] = useState(false);
  const [apiData, setApiData] = useState(null);
  const [allData, setAllData] = useState(null);
  
  // Dealers state - directly from API response
  const [allDealers, setAllDealers] = useState([]); // All dealers for dropdown
  const [filteredDealers, setFilteredDealers] = useState([]); // Filtered dealers for display
  
  const [dealerSearch, setDealerSearch] = useState("");
  const [psWiseCharts, setPsWiseCharts] = useState([]);

  // State for apply button functionality - START WITH ALL DEALERS SELECTED
  const [selectedDealers, setSelectedDealers] = useState([]);
  const [tempSelectedDealers, setTempSelectedDealers] = useState([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true); // Track initial load

  const [stats, setStats] = useState({
    distinctUsers: 0,
    saLeads: 0,
    followups: 0,
    utd: 0,
    enquiryCalls: 0,
    coldCalls: 0,
  });

  const buildApiUrl = () => {
    const baseUrl = "https://dev.smartassistapp.in/api/superAdmin/dashboard/trend-chart";
    const params = new URLSearchParams({
      type: selectedDateFilter,
      timezone: "Asia/Kolkata",
    });

    // ✅ ALWAYS pass dealer_ids - initially all dealers, then selected ones
    if (selectedDealers && selectedDealers.length > 0) {
      params.append("dealer_ids", selectedDealers.join(","));
    }
    // If no dealers selected (shouldn't happen initially), don't pass dealer_ids

    return `${baseUrl}?${params.toString()}`;
  };

  // Process PS data for PS-wise activity
  const processPsData = (psData) => {
    if (!psData) {
      setPsWiseCharts([]);
      return;
    }

    const processed = Object.entries(psData).map(([dealerName, users]) => {
      if (!Array.isArray(users) || users.length === 0) return null;

      // filter users by roleFilter
      const filteredUsers = users.filter((u) => {
        if (!u) return false;
        if (roleFilter === "Both") return true;
        return (u.role || "").toLowerCase() === roleFilter.toLowerCase();
      });

      if (filteredUsers.length === 0) return null;

      const charts = [
        {
          title: "SA Leads",
          key: "saLeads",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: Number(user.saLeads) || 0,
              id: user.user_id || user.id || Math.random().toString(),
              role: user.role || "",
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce((s, u) => s + (Number(u.saLeads) || 0), 0) /
                filteredUsers.length
            ) || 0,
          maxValue:
            Math.max(...filteredUsers.map((u) => Number(u.saLeads) || 0), 1),
        },
        {
          title: "Test Drives",
          key: "uniquetestDrives",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: Number(user.uniquetestDrives) || 0,
              id: user.user_id || user.id || Math.random().toString(),
              role: user.role || "",
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce(
                (s, u) => s + (Number(u.uniquetestDrives) || 0),
                0
              ) / filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((u) => Number(u.uniquetestDrives) || 0),
            1
          ),
        },
        {
          title: "Followups",
          key: "followups",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: Number(user.followups) || 0,
              id: user.user_id || user.id || Math.random().toString(),
              role: user.role || "",
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce((s, u) => s + (Number(u.followups) || 0), 0) /
                filteredUsers.length
            ) || 0,
          maxValue:
            Math.max(...filteredUsers.map((u) => Number(u.followups) || 0), 1),
        },
        {
          title: "Last login",
          key: "lastLogin",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: Number(user.lastLogin) || 0,
              id: user.user_id || user.id || Math.random().toString(),
              role: user.role || "",
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce((s, u) => s + (Number(u.lastLogin) || 0), 0) /
                filteredUsers.length
            ) || 0,
          maxValue:
            Math.max(...filteredUsers.map((u) => Number(u.lastLogin) || 0), 1),
        },
        {
          title: "Calls",
          key: "calls",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: Number(user.calls) || 0,
              id: user.user_id || user.id || Math.random().toString(),
              role: user.role || "",
              enquiryCalls: user.enquiryCalls || 0,
              coldCalls: user.coldCalls || 0,
              calls: user.calls || 0,
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce((s, u) => s + (Number(u.calls) || 0), 0) /
                filteredUsers.length
            ) || 0,
          maxValue: Math.max(...filteredUsers.map((u) => Number(u.calls) || 0), 1),
        },
      ].filter((c) => c.users && c.users.length > 0);

      return {
        dealerName,
        users: filteredUsers,
        charts,
      };
    });

    const valid = processed.filter((p) => p !== null && p.charts.length > 0);
    setPsWiseCharts(valid);
  };

  // Fetch data from API
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const apiUrl = buildApiUrl();

      console.log("🔗 API URL:", apiUrl); // Debug log
      console.log("🎯 Selected Dealers:", selectedDealers);
      console.log("📦 Is Initial Load:", isInitialLoad);

      const response = await axios.get(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;

      setAllData(data);
      setApiData(data);

      // ✅ Set all dealers from API response for dropdown
      if (Array.isArray(data.allDealers)) {
        setAllDealers(data.allDealers);
        setFilteredDealers(data.allDealers);
        
        // ✅ INITIALLY SET ALL DEALERS AS SELECTED
        if (isInitialLoad && selectedDealers.length === 0) {
          const allDealerIds = data.allDealers.map(dealer => dealer.dealer_id);
          setSelectedDealers(allDealerIds);
          setTempSelectedDealers(allDealerIds);
          console.log("✅ Initially selected all dealers:", allDealerIds);
        }
      }

      if (data.topCards) {
        setStats({
          distinctUsers: data.topCards.distinctUsers || 0,
          saLeads: data.topCards.saLeads || 0,
          followups: data.topCards.followups || 0,
          utd: data.topCards.utd || 0,
          enquiryCalls: data.topCards.enquiryCalls || 0,
          coldCalls: data.topCards.coldCalls || 0,
        });
      }

      if (data.psWiseActivity) {
        processPsData(data.psWiseActivity);
      }
    } catch (err) {
      console.error("useApi fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle apply button - set selected dealers and trigger API call
 const handleApplyDealers = (selectedDealerIds) => {
  console.log("🎯 Applying dealers:", selectedDealerIds);
  setSelectedDealers(selectedDealerIds);
  setIsInitialLoad(false);
};


  // Update temp selection when dropdown opens
  const updateTempSelection = () => {
    console.log("🔄 Updating temp selection with:", selectedDealers);
    setTempSelectedDealers([...selectedDealers]);
  };

  // Clear all dealer selections
  const clearAllDealers = () => {
    console.log("🗑️ Clearing all dealer selections");
    setSelectedDealers([]);
    setTempSelectedDealers([]);
    setIsInitialLoad(true);
  };

  // Select all dealers
  const selectAllDealers = () => {
    const allDealerIds = allDealers.map(dealer => dealer.dealer_id);
    console.log("✅ Selecting all dealers:", allDealerIds);
    setSelectedDealers(allDealerIds);
    setTempSelectedDealers(allDealerIds);
    setIsInitialLoad(false);
  };

  // Filter dealers based on search - always filter from ALL dealers
  useEffect(() => {
    if (!dealerSearch.trim()) {
      setFilteredDealers([...allDealers]);
    } else {
      setFilteredDealers(
        allDealers.filter((d) =>
          d.dealer_name.toLowerCase().includes(dealerSearch.toLowerCase())
        )
      );
    }
  }, [dealerSearch, allDealers]);

  // ✅ Initial data fetch on component mount (WITH all dealer_ids initially)
  useEffect(() => {
    console.log("🚀 Initial data fetch with date filter:", selectedDateFilter);
    const t = setTimeout(() => {
      fetchData();
    }, 300);
    return () => clearTimeout(t);
  }, [selectedDateFilter]);

  // ✅ Data fetch when selected dealers change (with dealer_ids)
  useEffect(() => {
    if (selectedDealers.length > 0 && !isInitialLoad) {
      console.log("🔄 Data fetch with selected dealers:", selectedDealers);
      const t = setTimeout(() => {
        fetchData();
      }, 300);
      return () => clearTimeout(t);
    }
  }, [selectedDealers, isInitialLoad]);

  // re-process psWiseActivity when roleFilter changes
  useEffect(() => {
    if (allData && allData.psWiseActivity) processPsData(allData.psWiseActivity);
  }, [roleFilter]);

  // Reset to all dealers when date filter changes
useEffect(() => {
  if (isInitialLoad && allDealers.length > 0) {
    const allDealerIds = allDealers.map(d => d.dealer_id);
    setSelectedDealers(allDealerIds);
    setTempSelectedDealers(allDealerIds);
  }
}, [allDealers]);


  return {
    isLoading,
    apiData,
    stats,
    dealers: allDealers, // ✅ Return ALL dealers for dropdown
    filteredDealers, // ✅ Filtered from ALL dealers
    dealerSearch,
    setDealerSearch,
    selectedDealers,
    tempSelectedDealers,
    setTempSelectedDealers,
    handleApplyDealers,
    updateTempSelection,
    clearAllDealers,
    selectAllDealers, // ✅ New function to select all dealers
    fetchData,
    processPsData,
    psWiseCharts,
    isInitialLoad, // ✅ Export for debugging
  };
};