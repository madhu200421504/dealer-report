// components/DealerPerformanceCards.js
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const DealerPerformance = ({ data }) => {
  const chartData = useMemo(() => {
    if (!data?.topCards) return [];
    const { totalLeads = 0, totalIssues = 0 } = data.topCards;
    const total = totalLeads + totalIssues || 1;

    return [
      { 
        name: 'Total Issues', 
        value: totalIssues, 
        color: '#EF4444',
        percentage: ((totalIssues / total) * 100).toFixed(1),
        actualValue: totalIssues
      },
      { 
        name: 'Total Leads', 
        value: totalLeads, 
        color: '#10B981',
        percentage: ((totalLeads / total) * 100).toFixed(1),
        actualValue: totalLeads
      }
    ];
  }, [data]);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg text-sm">
          <p className="font-bold text-gray-900 mb-1">{item.name}</p>
          <div className="space-y-1">
            <div className="flex justify-between gap-4">
              <span className="text-gray-600">Count:</span>
              <span className="font-semibold">{item.actualValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-gray-600">Percentage:</span>
              <span className="font-semibold text-blue-600">{item.percentage}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
    if (percent === 0) return null;
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    const item = chartData[index];
    if (!item || item.value === 0 || item.percentage < 3) return null;

    return (
      <text
        x={x}
        y={y}
        fill="black"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: '11px', fontWeight: 'bold' }}
      >
        {`${item.percentage}%`}
      </text>
    );
  };

 return (
    <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
      <h3 className="text-base font-semibold text-gray-900 mb-1">Leads vs Issues</h3>
      
      <div className="flex justify-center -mt-2 -mb-3">
        <div style={{ width: '200px', height: '160px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
                label={renderCustomizedLabel}
                labelLine={false}
                startAngle={90}
                endAngle={-270}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-1 flex justify-center gap-6">
        <div className="text-center">
          <div className="text-sm font-bold text-green-600">
            {chartData[1]?.actualValue.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500">Leads ({chartData[1]?.percentage || 0}%)</div>
        </div>
        <div className="text-center">
          <div className="text-sm font-bold text-red-600">
            {chartData[0]?.actualValue.toLocaleString()}
          </div>
          <div className="text-xs text-gray-500">Issues ({chartData[0]?.percentage || 0}%)</div>
        </div>
      </div>
    </div>
  );
};

export default DealerPerformance;