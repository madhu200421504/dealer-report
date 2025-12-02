// components/MultiDealerTrendChart.js - COMPACT SINGLE LINE VERSION
import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer
} from 'recharts';

const MultiDealerTrendChart = ({ 
  tableData, 
  processedData, 
  timeFilter, 
  selectedDealers = [],
  dealers = [] 
}) => {
  // Data transformation for single combined line
  const chartData = useMemo(() => {
    if (!tableData || !tableData.months || !Array.isArray(tableData.months) || !tableData.dealers) {
      return [];
    }

    const months = tableData.months;
    
    return months.map(month => {
      const monthData = {
        name: month,
        total: (tableData.monthTotals && tableData.monthTotals[month]) || 0
      };

      if (Array.isArray(processedData)) {
        processedData.forEach(dealer => {
          if (dealer && dealer.name) {
            const dealerKey = `dealer_${dealer.id}`;
            monthData[dealerKey] = dealer[month] || 0;
            monthData[`${dealerKey}_name`] = dealer.name;
          }
        });
      }

      return monthData;
    });
  }, [tableData, processedData]);

  // Generate distinct colors for dealers in tooltip
  const dealerColors = useMemo(() => {
    const colors = [
      '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
      '#06b6d4', '#84cc16', '#f97316', '#6366f1', '#ec4899',
      '#14b8a6', '#f43f5e', '#84cc16', '#eab308', '#a855f7'
    ];
    
    if (!Array.isArray(processedData)) return {};
    
    return processedData.reduce((acc, dealer, index) => {
      if (dealer && dealer.name) {
        const dealerKey = `dealer_${dealer.id}`;
        acc[dealerKey] = colors[index % colors.length];
      }
      return acc;
    }, {});
  }, [processedData]);

  // Custom tooltip component with scrollable dealer list
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;

    const monthData = payload[0].payload;
    const monthTotal = monthData.total || 0;

    // Get all dealer data for this month
    const dealerEntries = [];
    if (Array.isArray(processedData)) {
      processedData.forEach(dealer => {
        if (dealer && dealer.name) {
          const dealerKey = `dealer_${dealer.id}`;
          const dealerValue = monthData[dealerKey] || 0;
          dealerEntries.push({
            name: dealer.name,
            value: dealerValue,
            color: dealerColors[dealerKey] || '#3b82f6'
          });
        }
      });
    }

    // Sort dealers by value (descending)
    dealerEntries.sort((a, b) => b.value - a.value);

    return (
      <div className="bg-white p-2 border border-gray-300 rounded-lg shadow-xl min-w-48 max-w-64">
        {/* Month Header */}
        <p className="font-bold text-gray-900 mb-1 text-xs">{label}</p>
        
        {/* Total Issues */}
        <div className="flex justify-between items-center mb-2 py-1">
          <span className="text-xs font-semibold text-gray-700">Total:</span>
          <span className="text-xs font-bold text-blue-600">
            {monthTotal}
          </span>
        </div>

        {/* Individual dealer data with fixed height and scroll */}
        {dealerEntries.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-gray-600 mb-1">Dealers:</p>
            <div className="max-h-32 overflow-y-auto border border-gray-200 rounded">
              {dealerEntries.map((dealer, index) => (
                <div key={index} className="flex justify-between items-center py-1 px-2 border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                  <div className="flex items-center gap-1 flex-1 min-w-0">
                    <div 
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ backgroundColor: dealer.color }}
                    />
                    <span className="text-xs text-gray-700 truncate">
                      {dealer.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold ml-1 flex-shrink-0" style={{ color: dealer.color }}>
                    {dealer.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No data message */}
        {dealerEntries.length === 0 && (
          <div className="text-center py-1 text-gray-500 text-xs">
            No dealer data
          </div>
        )}
      </div>
    );
  };

  // Show loading/empty state
  if (!tableData || !chartData.length || !Array.isArray(processedData) || processedData.length === 0) {
    return (
      <div className="bg-white p-4 rounded-lg border border-gray-200 text-center">
        <div className="text-gray-500 text-sm">No chart data available</div>
      </div>
    );
  }

  const dealerCount = Array.isArray(processedData) ? processedData.length : 0;

  return (
    <div className="bg-white p-3 rounded-lg border border-gray-200 shadow-sm">
      {/* Compact Header */}
      <div className="mb-2">
        <h3 className="text-sm font-semibold text-gray-900">
          Dealer Trends - {timeFilter || 'All Time'}
        </h3>
        {/* <p className="text-xs text-gray-600 mt-1">
          {dealerCount} dealer{dealerCount !== 1 ? 's' : ''} combined
        </p> */}
      </div>

      {/* Compact Chart Container */}
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart 
            data={chartData} 
            margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
          >
            <CartesianGrid 
              strokeDasharray="2 2" 
              stroke="#f3f4f6" 
              vertical={false}
            />
            
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#6b7280' }}
              angle={-45}
              textAnchor="end"
              height={40}
            />
            
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#6b7280' }}
            />
            
            <Tooltip content={<CustomTooltip />} />
            
            {/* Single combined line */}
            <Line 
              type="monotone"
              dataKey="total"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ 
                fill: '#3b82f6', 
                strokeWidth: 1, 
                r: 5,
                stroke: '#fff'
              }}
              activeDot={{ 
                r: 5, 
                stroke: '#3b82f6', 
                strokeWidth: 1,
                fill: '#fff'
              }}
              name="Combined Total"
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Compact Legend */}
      {/* <div className="mt-2 text-center">
        <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 rounded text-xs">
          <div className="w-2 h-2 rounded-full bg-blue-600"></div>
          <span className="text-blue-700">
            Combined ({dealerCount})
          </span>
        </div>
      </div> */}
    </div>
  );
};

export default MultiDealerTrendChart;