import { useState, useEffect } from "react";

export const useApi = (selectedDateFilter, roleFilter, selectedDealers) => {
  const [isLoading, setIsLoading] = useState(false);
  const [apiData, setApiData] = useState(null);
  const [allData, setAllData] = useState(null);
  const [dealers, setDealers] = useState([]);
  const [filteredDealers, setFilteredDealers] = useState([]);
  const [dealerSearch, setDealerSearch] = useState("");
  const [psWiseCharts, setPsWiseCharts] = useState([]);

  const [stats, setStats] = useState({
    distinctUsers: 0,
    saLeads: 0,
    followups: 0,
    testDrives: 0,
    enquiryCalls: 0,
    coldCalls: 0,
  });

  // Build API URL WITH dealer filter
  const buildApiUrl = () => {
    const baseUrl =
      "https://api.smartassistapp.in/api/superAdmin/dashboard/trend-chart";
    const params = new URLSearchParams({
      type: selectedDateFilter,
      timezone: "Asia/Kolkata",
    });

    // Add dealer filter
    if (selectedDealers.length > 0) {
      params.append("dealerIds", selectedDealers.join(","));
    }

    return `${baseUrl}?${params.toString()}`;
  };

  // Chart data ko stats ke according adjust karo
  const adjustChartDataBasedOnStats = (
    chartData,
    originalStats,
    filteredStats
  ) => {
    if (!chartData || !originalStats || !filteredStats) return chartData;

    console.log("📊 Adjusting chart data based on filtered stats:", {
      originalLeads: originalStats.saLeads,
      filteredLeads: filteredStats.saLeads,
      originalFollowups: originalStats.followups,
      filteredFollowups: filteredStats.followups,
    });

    const adjustedChartData = JSON.parse(JSON.stringify(chartData));

    // Calculate ratio for each metric
    const ratios = {
      leads: filteredStats.saLeads / Math.max(originalStats.saLeads, 1),
      testDrives:
        filteredStats.testDrives / Math.max(originalStats.testDrives, 1),
      followups: filteredStats.followups / Math.max(originalStats.followups, 1),
      enquiryCalls:
        filteredStats.enquiryCalls / Math.max(originalStats.enquiryCalls, 1),
    };

    console.log("📈 Adjustment ratios:", ratios);

    // Adjust left chart data (day level)
    if (adjustedChartData.left) {
      Object.keys(adjustedChartData.left).forEach((metric) => {
        if (
          adjustedChartData.left[metric] &&
          Array.isArray(adjustedChartData.left[metric])
        ) {
          adjustedChartData.left[metric] = adjustedChartData.left[metric].map(
            (item) => ({
              ...item,
              count: Math.max(
                0,
                Math.round(item.count * (ratios[metric] || 0))
              ),
            })
          );
        }
      });
    }

    // Adjust right chart data (hour level)
    if (adjustedChartData.right) {
      Object.keys(adjustedChartData.right).forEach((metric) => {
        if (
          adjustedChartData.right[metric] &&
          Array.isArray(adjustedChartData.right[metric])
        ) {
          adjustedChartData.right[metric] = adjustedChartData.right[metric].map(
            (item) => ({
              ...item,
              count: Math.max(
                0,
                Math.round(item.count * (ratios[metric] || 0))
              ),
            })
          );
        }
      });
    }

    return adjustedChartData;
  };

  // Main filtering function
  const filterAllData = (data, dealerIds) => {
    if (!data) return null;

    console.log("🎯 Filtering ALL data for dealers:", dealerIds);

    // Store original stats for comparison
    const originalStats = data.topCards ? { ...data.topCards } : null;

    // If no dealers selected, return all data
    if (dealerIds.length === 0) {
      return data;
    }

    const filtered = JSON.parse(JSON.stringify(data));

    // 1. Filter psWiseActivity
    if (data.psWiseActivity) {
      const filteredPsWiseActivity = {};
      const selectedDealerNames = dealers
        .filter((dealer) => dealerIds.includes(dealer.dealer_id))
        .map((dealer) => dealer.dealer_name);

      Object.entries(data.psWiseActivity).forEach(([dealerName, users]) => {
        if (selectedDealerNames.includes(dealerName)) {
          filteredPsWiseActivity[dealerName] = users;
        }
      });

      filtered.psWiseActivity = filteredPsWiseActivity;
    }

    // 2. Recalculate stats from filtered psWiseActivity
    let filteredStats = null;
    if (filtered.psWiseActivity && filtered.topCards) {
      let totalDistinctUsers = 0;
      let totalSaLeads = 0;
      let totalFollowups = 0;
      let totalTestDrives = 0;
      let totalEnquiryCalls = 0;
      let totalColdCalls = 0;

      Object.values(filtered.psWiseActivity).forEach((users) => {
        users.forEach((user) => {
          totalDistinctUsers += user.lastLogin > 0 ? 1 : 0;
          totalSaLeads += user.saLeads || 0;
          totalFollowups += user.followups || 0;
          totalTestDrives += user.uniquetestDrives || 0;
          totalEnquiryCalls += user.enquiryCalls || 0;
          totalColdCalls += user.coldCalls || 0;
        });
      });

      filteredStats = {
        distinctUsers: totalDistinctUsers,
        saLeads: totalSaLeads,
        followups: totalFollowups,
        testDrives: totalTestDrives,
        enquiryCalls: totalEnquiryCalls,
        coldCalls: totalColdCalls,
      };

      filtered.topCards = {
        ...filtered.topCards,
        ...filteredStats,
      };
    }

    // 3. ADJUST CHART DATA BASED ON FILTERED STATS
    if (originalStats && filteredStats && data.left && data.right) {
      console.log("🔄 Adjusting chart data based on stats ratio");

      const adjustedCharts = adjustChartDataBasedOnStats(
        { left: data.left, right: data.right },
        originalStats,
        filteredStats
      );

      filtered.left = adjustedCharts.left;
      filtered.right = adjustedCharts.right;
    }

    // 4. FINAL DEBUG - Check if chart data actually changed
    console.log("✅ FINAL FILTERED DATA - Charts should update:", {
      stats: filtered.topCards,
      leadsChartData: filtered.left?.leads?.slice(0, 3), // First 3 items
      followupsChartData: filtered.left?.followups?.slice(0, 3), // First 3 items
    });

    return filtered;
  };

  // Process PS data for charts
  const processPsData = (psData) => {
    if (!psData) {
      setPsWiseCharts([]);
      return;
    }

    console.log("🎯 Processing PS data for dealers:", Object.keys(psData));

    const processedData = Object.entries(psData).map(([dealerName, users]) => {
      // Filter users by role
      const filteredUsers = Array.isArray(users)
        ? users.filter((user) =>
            roleFilter === "Both" ? true : user.role === roleFilter
          )
        : [];

      if (filteredUsers.length === 0) return null;

      const charts = [
        {
          title: "SA Leads",
          key: "saLeads",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: user.saLeads || 0,
              id: user.user_id || Math.random().toString(),
              role: user.role || "", // ✅ ADDED role field
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce(
                (sum, user) => sum + (user.saLeads || 0),
                0
              ) / filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((user) => user.saLeads || 0),
            1
          ),
        },
        {
          title: "Test Drives",
          key: "uniquetestDrives",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: user.uniquetestDrives || 0,
              id: user.user_id || Math.random().toString(),
              role: user.role || "", // ✅ ADDED role field
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce(
                (sum, user) => sum + (user.uniquetestDrives || 0),
                0
              ) / filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((user) => user.uniquetestDrives || 0),
            1
          ),
        },
        {
          title: "Followups",
          key: "followups",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: user.followups || 0,
              id: user.user_id || Math.random().toString(),
              role: user.role || "", // ✅ ADDED role field
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce(
                (sum, user) => sum + (user.followups || 0),
                0
              ) / filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((user) => user.followups || 0),
            1
          ),
        },
        {
          title: "Last login",
          key: "lastLogin",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: user.lastLogin || 0,
              id: user.user_id || Math.random().toString(),
              role: user.role || "", // ✅ ADDED role field
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce(
                (sum, user) => sum + (user.lastLogin || 0),
                0
              ) / filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((user) => user.lastLogin || 0),
            1
          ),
        },
        {
          title: "Calls",
          key: "calls",
          users: filteredUsers
            .map((user) => ({
              name: user.name || "Unknown",
              value: user.calls || 0,
              id: user.user_id || Math.random().toString(),
              role: user.role || "", // ✅ ADDED role field
              // Include all call types for filtering
              enquiryCalls: user.enquiryCalls || 0,
              coldCalls: user.coldCalls || 0,
              calls: user.calls || 0,
            }))
            .sort((a, b) => b.value - a.value),
          dealerAvg:
            Math.round(
              filteredUsers.reduce((sum, user) => sum + (user.calls || 0), 0) /
                filteredUsers.length
            ) || 0,
          maxValue: Math.max(
            ...filteredUsers.map((user) => user.calls || 0),
            1
          ),
        },
      ].filter((chart) => chart.users.length > 0);

      return {
        dealerName,
        users: filteredUsers,
        charts: charts,
      };
    });

    // Filter out null values
    const validData = processedData.filter(
      (dealer) => dealer !== null && dealer.charts.length > 0
    );
    console.log(
      "✅ Processed PS Data after filtering:",
      validData.length,
      "dealers"
    );
    setPsWiseCharts(validData);
  };

  // Fetch data from API
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const apiUrl = buildApiUrl();

      console.log("🔍 Fetching data with dealer filter:", apiUrl);

      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("📦 API Response received");

      // Store all data
      setAllData(data);

      // Apply filtering
      const filtered = filterAllData(data, selectedDealers);
      setApiData(filtered);

      // Set dealers
      if (data.activeDealers) {
        setDealers(data.activeDealers);
        setFilteredDealers(data.activeDealers);
      }

      // Set stats
      if (filtered && filtered.topCards) {
        setStats({
          distinctUsers: filtered.topCards.distinctUsers || 0,
          saLeads: filtered.topCards.saLeads || 0,
          followups: filtered.topCards.followups || 0,
          testDrives: filtered.topCards.testDrives || 0,
          enquiryCalls: filtered.topCards.enquiryCalls || 0,
          coldCalls: filtered.topCards.coldCalls || 0,
        });
      }

      // Process PS data
      if (filtered && filtered.psWiseActivity) {
        processPsData(filtered.psWiseActivity);
      }
    } catch (error) {
      console.error("❌ Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initialize data
  useEffect(() => {
    fetchData();
  }, [selectedDateFilter]);

  // Re-filter when selected dealers change
  useEffect(() => {
    if (allData) {
      console.log(
        "🔄 Re-filtering data due to dealer selection change:",
        selectedDealers
      );
      const filtered = filterAllData(allData, selectedDealers);
      setApiData(filtered);

      // Update stats and PS data
      if (filtered && filtered.topCards) {
        setStats({
          distinctUsers: filtered.topCards.distinctUsers || 0,
          saLeads: filtered.topCards.saLeads || 0,
          followups: filtered.topCards.followups || 0,
          testDrives: filtered.topCards.testDrives || 0,
          enquiryCalls: filtered.topCards.enquiryCalls || 0,
          coldCalls: filtered.topCards.coldCalls || 0,
        });
      }

      if (filtered && filtered.psWiseActivity) {
        processPsData(filtered.psWiseActivity);
      }
    }
  }, [selectedDealers, allData]);

  // Re-process PS data when role filter changes
  useEffect(() => {
    if (apiData && apiData.psWiseActivity) {
      processPsData(apiData.psWiseActivity);
    }
  }, [roleFilter]);

  // Filter dealers based on search
  useEffect(() => {
    if (!dealerSearch.trim()) {
      setFilteredDealers([...dealers]);
    } else {
      const filtered = dealers.filter((dealer) =>
        dealer.dealer_name.toLowerCase().includes(dealerSearch.toLowerCase())
      );
      setFilteredDealers(filtered);
    }
  }, [dealerSearch, dealers]);

  return {
    isLoading,
    apiData,
    stats,
    dealers,
    filteredDealers,
    dealerSearch,
    setDealerSearch,
    fetchData,
    processPsData,
    psWiseCharts,
  };
};
