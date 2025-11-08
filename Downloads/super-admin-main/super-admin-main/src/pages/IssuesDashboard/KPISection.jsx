// components/KPISection.js
import React from 'react';

const KPISection = ({ currentView }) => {
  const kpis = {
    total: currentView.length,
    dealers: new Set(currentView.map(r => r.dealer_name)).size,
    categories: new Set(currentView.map(r => r.category)).size,
    open: currentView.filter(r => r.status === 'open').length,
    closed: currentView.filter(r => r.status === 'closed').length,
    latest: currentView.length ? new Date(currentView[0].date_reported).toLocaleDateString() : '-'
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 p-1">
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Total Issues
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.total.toLocaleString()}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Active Dealers
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.dealers}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Categories
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.categories}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Open Issues
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.open.toLocaleString()}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Closed Issues
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.closed.toLocaleString()}
        </div>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all">
        <div className="text-gray-500 text-xs uppercase tracking-wider mb-1">
          Latest Report
        </div>
        <div className="text-xl font-semibold text-black">
          {kpis.latest}
        </div>
      </div>
    </div>
  );
}

export default KPISection;