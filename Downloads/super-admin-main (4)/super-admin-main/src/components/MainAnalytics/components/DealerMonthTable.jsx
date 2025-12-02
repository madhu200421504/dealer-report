// components/DealerMonthTable.js - Compact version
import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp, Search, Download } from 'lucide-react';

// Helper functions moved outside the component
const extractLocation = (dealerName) => {
  if (!dealerName || typeof dealerName !== 'string') return 'Unknown';
  const parts = dealerName.split(', ');
  return parts.length > 1 ? parts[1] : 'Unknown';
};

const DealerMonthTable = ({ data, dealers, timeFilter, selectedDealers = [], onDealerFilterChange }) => {
  const [sortField, setSortField] = useState('total');
  const [sortDirection, setSortDirection] = useState('desc');
  const [searchTerm, setSearchTerm] = useState('');

  // Process data directly from API response
  const tableData = useMemo(() => {
    if (!data) return { months: [], dealers: [], monthTotals: {}, grandTotal: 0 };

    const dealerWiseCounts = data.subcategoryDetail?.dealerWiseCounts || [];
    const periodWiseCounts = data.subcategoryDetail?.periodWiseCounts || [];
    
    // Get unique months/labels from period counts
    const months = [...new Set(periodWiseCounts.map(p => p.label))];
    
    // Get all unique dealer IDs from dealerWiseCounts
    const allDealerIds = [...new Set(dealerWiseCounts.map(d => d.dealer_id))];
    
    // Create dealer data with monthly counts
    const dealerData = allDealerIds.map(dealerId => {
      const dealerIssues = dealerWiseCounts.filter(d => d.dealer_id === dealerId);
      
      // Find dealer info with fallbacks
      let dealerName = 'Unknown Dealer';
      let dealerInfo = dealers.find(d => d.id === dealerId);
      
      if (dealerInfo && dealerInfo.dealer_name) {
        dealerName = dealerInfo.dealer_name;
      } else if (dealerIssues.length > 0 && dealerIssues[0].dealer_name) {
        dealerName = dealerIssues[0].dealer_name;
      } else if (dealerInfo && dealerInfo.name) {
        dealerName = dealerInfo.name;
      }
      
      const monthlyData = {};
      
      // Initialize all months with 0
      months.forEach(month => {
        monthlyData[month] = 0;
      });
      
      // Fill actual data from dealerWiseCounts
      dealerIssues.forEach(issue => {
        const month = issue.label;
        monthlyData[month] = (monthlyData[month] || 0) + (issue.count || 0);
      });
      
      const total = dealerIssues.reduce((sum, issue) => sum + (issue.count || 0), 0);
      
      return {
        name: dealerName,
        id: dealerId,
        location: extractLocation(dealerName),
        total,
        ...monthlyData
      };
    });

    // Calculate totals for each month
    const monthTotals = {};
    months.forEach(month => {
      monthTotals[month] = dealerData.reduce((sum, dealer) => sum + (dealer[month] || 0), 0);
    });

    const grandTotal = dealerData.reduce((sum, dealer) => sum + dealer.total, 0);

    return {
      months,
      dealers: dealerData,
      monthTotals,
      grandTotal
    };
  }, [data, dealers]);

  // Filter and sort data
  const processedData = useMemo(() => {
    let filteredData = tableData.dealers;
    
    // Apply dealer filter
    if (selectedDealers.length > 0) {
      filteredData = filteredData.filter(dealer => 
        selectedDealers.includes(dealer.id)
      );
    }
    
    // Apply search filter
    if (searchTerm) {
      filteredData = filteredData.filter(dealer =>
        dealer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dealer.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply sorting
    return [...filteredData].sort((a, b) => {
      let aValue, bValue;
      
      if (sortField === 'name') {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      } else if (sortField === 'location') {
        aValue = a.location.toLowerCase();
        bValue = b.location.toLowerCase();
      } else if (sortField === 'total') {
        aValue = a.total;
        bValue = b.total;
      } else {
        aValue = a[sortField] || 0;
        bValue = b[sortField] || 0;
      }
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      }
      return aValue < bValue ? 1 : -1;
    });
  }, [tableData.dealers, searchTerm, sortField, sortDirection, selectedDealers]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <ChevronDown className="w-3 h-3 opacity-30" />;
    return sortDirection === 'asc' ? 
      <ChevronUp className="w-3 h-3" /> : 
      <ChevronDown className="w-3 h-3" />;
  };

  // Export functionality
  const handleExport = () => {
    const headers = ['Dealer', 'Location', ...tableData.months, 'Total'];
    const csvData = processedData.map(row => [
      `"${row.name}"`,
      `"${row.location}"`,
      ...tableData.months.map(month => row[month] || 0),
      row.total
    ]);
    
    // Add totals row
    csvData.push([
      'Total',
      '',
      ...tableData.months.map(month => tableData.monthTotals[month] || 0),
      tableData.grandTotal
    ]);
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dealer-issues-${timeFilter}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm text-xs">
      {/* Header */}
      <div className="p-2 border-b border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-gray-900">Dealer Issues</h3>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-1">
            {/* Search */}
            <div className="relative">
              <Search className="w-3 h-3 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search dealers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-7 pr-2 py-1 w-full sm:w-40 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Export Button */}
            <button
              onClick={handleExport}
              className="px-2 py-1 border border-gray-300 rounded text-xs hover:bg-gray-50 flex items-center gap-1 transition-colors"
            >
              <Download className="w-3 h-3" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th 
                className="px-2 py-1 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors sticky left-0 bg-gray-50 z-10"
                onClick={() => handleSort('name')}
              >
                <div className="flex items-center gap-1">
                  <span>Dealer</span>
                  <SortIcon field="name" />
                </div>
              </th>
              {tableData.months.map(month => (
                <th 
                  key={month}
                  className="px-1 py-1 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors min-w-12"
                  onClick={() => handleSort(month)}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-xs">{month}</span>
                    <SortIcon field={month} />
                  </div>
                </th>
              ))}
              <th 
                className="px-2 py-1 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors bg-gray-100"
                onClick={() => handleSort('total')}
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Total</span>
                  <SortIcon field="total" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {/* Dealer Rows */}
            {processedData.map((dealer, index) => (
              <tr key={dealer.id} className="hover:bg-gray-50 transition-colors group">
                <td className="px-2 py-1 sticky left-0 bg-white z-5 group-hover:bg-gray-50">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-gray-900 truncate max-w-32">
                      {dealer.name}
                    </div>
                    {/* <div className="text-xs text-gray-500 truncate max-w-32">
                      {dealer.location}
                    </div> */}
                  </div>
                </td>
                {tableData.months.map(month => (
                  <td 
                    key={month}
                    className={`px-1 py-1 text-center text-xs font-medium transition-all ${
                      dealer[month] > 0 ? 'text-gray-900' : 'text-gray-400'
                    }`}
                  >
                    {dealer[month] || 0}
                  </td>
                ))}
                <td className="px-2 py-1 text-center text-xs font-semibold text-gray-900 bg-gray-50 group-hover:bg-gray-100">
                  {dealer.total}
                </td>
              </tr>
            ))}
            
            {/* Total Row */}
            <tr className="bg-gray-100 border-t border-gray-300">
              <td className="px-2 py-1 text-xs font-bold text-gray-900 sticky left-0 bg-gray-100 z-5">
                Total
              </td>
              {tableData.months.map(month => (
                <td 
                  key={month}
                  className="px-1 py-1 text-center text-xs font-bold text-gray-900 bg-gray-200"
                >
                  {tableData.monthTotals[month] || 0}
                </td>
              ))}
              <td className="px-2 py-1 text-center text-xs font-bold text-gray-900 bg-gray-300">
                {tableData.grandTotal}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DealerMonthTable;