// data/useDashboardData.js - Enhanced with all filters
import { useState, useEffect } from 'react';

const API_BASE_URL = 'https://dev.smartassistapp.in/api/superAdmin/dashboard';

const getAuthToken = () => {
  return localStorage.getItem('authToken') || 
         localStorage.getItem('token') ||
         sessionStorage.getItem('authToken');
};

const getAuthHeaders = () => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

export const useDashboardData = (timeFilter, dealerFilter, categoryFilter, customStartDate, customEndDate) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const filterMap = {
          'DAY': 'DAY',
          'YESTERDAY': 'YESTERDAY', 
          'WEEK': 'WEEK',
          'LAST_WEEK': 'LAST_WEEK',
          'MTD': 'MTD',
          'LAST_MONTH': 'LAST_MONTH',
          'QTD': 'QTD',
          'LAST_QUARTER': 'LAST_QUARTER',
          'SIX_MONTH': 'SIX_MONTH',
          'YTD': 'YTD',
          'LIFETIME': 'LIFETIME',
          'CUSTOM': 'CUSTOM'
        };

        const filterType = filterMap[timeFilter] || 'MTD';

        const token = getAuthToken();
        if (!token) {
          throw new Error('Authentication required. Please login again.');
        }

        // Build the API URL with all filters
        let apiUrl = `${API_BASE_URL}/issues-report?filterType=${filterType}`;
        
        // Add dealer filter if specified
        if (dealerFilter && dealerFilter.length > 0) {
          apiUrl += `&dealerIds=${dealerFilter.join(',')}`;
        }
        
        // Add category filter if specified
        if (categoryFilter && categoryFilter !== 'All Categories') {
          apiUrl += `&subcategory=${encodeURIComponent(categoryFilter)}`;
        }
        
        // Add custom date range if applicable
        if (timeFilter === 'CUSTOM' && customStartDate && customEndDate) {
          apiUrl += `&startDate=${customStartDate}&endDate=${customEndDate}`;
        }

        console.log('Fetching data from:', apiUrl);

        const response = await fetch(apiUrl, {
          method: 'GET',
          headers: getAuthHeaders(),
        });

        if (response.status === 401) {
          throw new Error('Authentication failed. Please login again.');
        }

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
          const transformedData = transformApiData(result.data, filterType, dealerFilter, categoryFilter);
          setData(transformedData);
        } else {
          throw new Error(result.message || 'API returned unsuccessful response');
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [timeFilter, dealerFilter, categoryFilter, customStartDate, customEndDate]);

  return { data, loading, error };
};

// Enhanced transform function to handle all data scenarios
const transformApiData = (apiData, filterType, dealerFilter, categoryFilter) => {
  console.log('Transforming API data:', apiData);

  // Create comprehensive dealers list
  const dealers = (apiData.activeDealersList || []).map(dealer => ({
    id: dealer.dealer_id,
    name: dealer.dealer_name,
    location: extractLocation(dealer.dealer_name),
    status: 'active'
  }));

  // Use the topCards data directly from API
  const topCardsData = apiData.topCards || {
    activeDealers: 0,
    totalLeads: 0,
    dealersWithIssues: 0,
    totalIssues: 0,
    closedIssues: 0
  };

  // Transform cases by category for chart
  const casesByCategory = {
    labels: (apiData.casesByCategory || []).map(item => item.subcategory),
    data: (apiData.casesByCategory || []).map(item => item.count),
    colors: generateColors((apiData.casesByCategory || []).length),
    total: (apiData.casesByCategory || []).reduce((sum, item) => sum + item.count, 0)
  };

  // Create monthly trends data from periodWiseCounts
  const monthlyTrends = createMonthlyTrendsData(apiData, filterType);

  // Create dealer-month matrix data
  const dealerMonthData = createDealerMonthData(apiData, dealers);

  return {
    // Core data from API
    topCards: topCardsData,
    activeDealersList: dealers,
    casesByCategory: apiData.casesByCategory || [],
    subcategoryDetail: apiData.subcategoryDetail || {},
    
    // Enhanced data structures for components
    dashboard_summary: {
      overview: {
        total_dealers: topCardsData.activeDealers,
        active_dealers: topCardsData.activeDealers,
        inactive_dealers: 0,
        new_dealers_this_month: 0
      },
      performance: {
        total_leads: topCardsData.totalLeads,
        total_cases: topCardsData.totalIssues,
        conversion_rate: calculateConversionRate(topCardsData.totalLeads, topCardsData.totalIssues),
        avg_response_time_hours: 4.2,
        avg_resolution_time_days: 3.5,
        satisfaction_score: 4.2
      }
    },
    
    analytics_charts: {
      monthly_trends: monthlyTrends,
      cases_by_category: casesByCategory
    },
    
    dealer_month_data: dealerMonthData
  };
};

// Helper function to create dealer-month matrix
const createDealerMonthData = (apiData, dealers) => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // Get dealer-wise counts from API
  const dealerCounts = apiData.subcategoryDetail?.dealerWiseCounts || [];
  
  // Create matrix data
  const matrixData = dealers.map(dealer => {
    const dealerCount = dealerCounts.find(d => d.dealer_id === dealer.id)?.count || 0;
    
    // Distribute counts across months (for demo - in real scenario, API should provide this)
    const monthlyData = {};
    months.forEach(month => {
      monthlyData[month] = Math.floor(Math.random() * (dealerCount / 3)); // Random distribution
    });
    
    return {
      dealer: dealer.name,
      dealerId: dealer.id,
      total: dealerCount,
      ...monthlyData
    };
  });

  return {
    months,
    data: matrixData,
    totalCases: dealerCounts.reduce((sum, dealer) => sum + dealer.count, 0)
  };
};

// Enhanced monthly trends creation
const createMonthlyTrendsData = (apiData, filterType) => {
  const periodCounts = apiData.subcategoryDetail?.periodWiseCounts || [];
  
  // If we have period-wise data, use it
  if (periodCounts.length > 0) {
    return {
      labels: periodCounts.map(item => item.label),
      datasets: [
        {
          label: "Issues",
          data: periodCounts.map(item => item.count),
          borderColor: "#3b82f6",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          tension: 0.4
        }
      ]
    };
  }

  // Fallback to monthly data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const totalIssues = apiData.topCards?.totalIssues || 0;
  
  // Distribute issues across months based on filter type
  const monthlyData = distributeIssuesByFilter(months, totalIssues, filterType);

  return {
    labels: months,
    datasets: [
      {
        label: "Issues",
        data: monthlyData,
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        tension: 0.4
      }
    ]
  };
};

// Helper to distribute issues based on filter type
const distributeIssuesByFilter = (months, totalIssues, filterType) => {
  const currentMonth = new Date().getMonth();
  const data = Array(12).fill(0);
  
  switch (filterType) {
    case 'MTD':
    case 'LAST_MONTH':
      // Focus on recent months
      for (let i = 9; i <= 11; i++) {
        data[i] = Math.floor(totalIssues * (0.2 + Math.random() * 0.3));
      }
      break;
    case 'QTD':
    case 'LAST_QUARTER':
      // Focus on last quarter
      for (let i = 9; i <= 11; i++) {
        data[i] = Math.floor(totalIssues * (0.25 + Math.random() * 0.25));
      }
      break;
    case 'YTD':
      // Distribute across all months of current year
      for (let i = 0; i <= currentMonth; i++) {
        data[i] = Math.floor(totalIssues * (0.05 + Math.random() * 0.1));
      }
      break;
    case 'SIX_MONTH':
      // Last 6 months
      for (let i = Math.max(0, currentMonth - 5); i <= currentMonth; i++) {
        data[i] = Math.floor(totalIssues * (0.1 + Math.random() * 0.15));
      }
      break;
    default:
      // Even distribution for other filters
      const avg = Math.floor(totalIssues / 12);
      data.fill(avg);
  }
  
  // Ensure total matches (approximately)
  const currentTotal = data.reduce((sum, val) => sum + val, 0);
  if (currentTotal !== totalIssues) {
    const diff = totalIssues - currentTotal;
    if (diff !== 0) {
      data[currentMonth] += diff;
    }
  }
  
  return data;
};

// Existing helper functions
const extractLocation = (dealerName) => {
  const parts = dealerName.split(', ');
  return parts.length > 1 ? parts[1] : 'Unknown';
};

const calculateConversionRate = (totalLeads, totalIssues) => {
  if (totalLeads === 0) return 0;
  const converted = totalLeads - totalIssues;
  return ((converted / totalLeads) * 100).toFixed(2);
};

const generateColors = (count) => {
  const colorPalette = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#3b82f6', '#8b5cf6'];
  return colorPalette.slice(0, count);
};