// charts/CasesByCategoryChart.js - Compact version
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Filter } from 'lucide-react';

const CasesByCategoryChart = ({ data, categoryFilter, onCategoryFilterChange }) => {
  if (!data) return null;

  const chartData = data.casesByCategory.map((item, index) => ({
    name: item.subcategory,
    cases: item.count,
    color: data.analytics_charts.cases_by_category.colors[index] || '#3b82f6',
    percentage: ((item.count / data.analytics_charts.cases_by_category.total) * 100).toFixed(1)
  }));

  // Sort data by number of cases (descending)
  const sortedData = [...chartData].sort((a, b) => b.cases - a.cases);
  const totalCases = data.analytics_charts.cases_by_category.total;

  // Calculate dynamic bar size based on data length
  const getDynamicBarSize = () => {
    const dataLength = sortedData.length;
    if (dataLength <= 5) return 20;
    if (dataLength <= 10) return 16;
    if (dataLength <= 15) return 12;
    if (dataLength <= 20) return 10;
    return 8; // For more than 20 items
  };

  // Calculate dynamic height based on data length
  const getDynamicHeight = () => {
    const dataLength = sortedData.length;
    const barSize = getDynamicBarSize();
    const spacing = 6; // Reduced spacing between bars
    return Math.max(200, dataLength * (barSize + spacing) + 40); // Minimum 200px
  };

  // Calculate YAxis width based on longest category name
  const getYAxisWidth = () => {
    const maxNameLength = Math.max(...sortedData.map(item => item.name.length));
    return Math.min(120, Math.max(60, maxNameLength * 4)); // Min 60px, Max 120px
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-2 border border-gray-300 rounded shadow-lg text-xs">
          <p className="font-semibold text-gray-800 mb-1">{label}</p>
          <p className="text-gray-600 mb-1">
            Cases: <span className="font-semibold">{data.cases}</span>
          </p>
          <p className="text-gray-600 mb-1">
            {data.percentage}%
          </p>
          <button 
            onClick={() => onCategoryFilterChange(label)}
            className="px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors text-xs"
          >
            Filter
          </button>
        </div>
      );
    }
    return null;
  };

  // Custom bar label - only show for wider bars
  const renderInsideBarLabel = (props) => {
    const { x, y, width, value } = props;
    const textX = x + 4;
    const textY = y + 8;

    // Only show label if bar is wide enough
    if (width > 40) {
      return (
        <text 
          x={textX} 
          y={textY} 
          fill="white" 
          fontSize={10} 
          fontWeight={600}
          textAnchor="start"
        >
          {value}
        </text>
      );
    }
    return null;
  };

  // Custom YAxis tick with truncation for long names
  const renderYAxisTick = (props) => {
    const { x, y, payload } = props;
    const maxLength = 15; // Reduced maximum characters
    let displayText = payload.value;
    
    // Truncate long text and add ellipsis
    if (displayText.length > maxLength) {
      displayText = displayText.substring(0, maxLength) + '...';
    }

    return (
      <text x={x} y={y} dy={2} textAnchor="end" fill="#374151" fontSize={11}>
        {displayText}
      </text>
    );
  };

  return (
    <div className="bg-white p-3 rounded-lg border border-gray-200">
      {/* Compact Header */}
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold text-gray-900">Cases by Category</h3>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>Total: </span>
          <span className="font-semibold text-gray-900">{totalCases}</span>
        </div>
      </div>
      
      {/* Active Filter Badge */}
      {categoryFilter !== 'All Categories' && (
        <div className="flex items-center justify-between mb-2 p-1 bg-blue-50 rounded text-xs">
          <div className="flex items-center gap-1 text-blue-700">
            <Filter className="w-3 h-3" />
            <span className="max-w-32 truncate">
              {categoryFilter}
            </span>
          </div>
          <button 
            onClick={() => onCategoryFilterChange('All Categories')}
            className="w-4 h-4 flex items-center justify-center bg-blue-200 rounded-full hover:bg-blue-300 text-blue-700 text-xs"
          >
            ×
          </button>
        </div>
      )}
      
      {/* Chart Container */}
      <div style={{ height: `${getDynamicHeight()}px` }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ 
              top: 5, 
              right: 10, 
              left: getYAxisWidth(), 
              bottom: 5 
            }}
          >
            <CartesianGrid 
              strokeDasharray="2 2" 
              horizontal={true} 
              vertical={false}
              stroke="#f0f0f0"
            />
            <XAxis 
              type="number" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#6b7280' }}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={renderYAxisTick}
              width={getYAxisWidth()}
              interval={0}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="cases" 
              name="Cases"
              radius={[0, 2, 2, 0]}
              barSize={getDynamicBarSize()}
              label={renderInsideBarLabel}
            >
              {sortedData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  strokeWidth={1}
                  opacity={categoryFilter === 'All Categories' || categoryFilter === entry.name ? 1 : 0.5}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default CasesByCategoryChart;