import React from 'react';

const KpiSection = ({ kpiData }) => {
  return (
    <section className="kpi-section grid grid-cols-2 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-1 my-1">
      {/* <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in">
        <div className="kpi-label text-xs text-gray-600">Active Dealers:</div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up">{kpiData?.activeNetwork}</div>
        <div className="kpi-secondary text-xs text-gray-500">
          All Dealers: <span className="kpi-highlight font-semibold">{kpiData?.dealers}</span>
        </div>
      </div> */}

      <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="kpi-label text-xs text-gray-600">Active Users</div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up" style={{ animationDelay: '0.2s' }}>{kpiData?.activeUsers}</div>
        <div className="kpi-secondary text-xs text-gray-500">
          Total Users: <span className="kpi-highlight font-semibold">{kpiData?.users}</span>
        </div>
      </div>

      <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="kpi-label text-xs text-gray-600">Leads</div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up" style={{ animationDelay: '0.3s' }}>{kpiData?.leads}</div>
        <div className="kpi-secondary text-xs text-gray-500">Across all dealers</div>
      </div>

      <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="kpi-label text-xs text-gray-600">Calls</div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up" style={{ animationDelay: '0.4s' }}>{kpiData?.calls}</div>
        <div className="kpi-secondary text-xs text-gray-500">Total volume</div>
      </div>

      <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="kpi-label text-xs text-gray-600">Total Followups</div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up" style={{ animationDelay: '0.5s' }}>{kpiData?.totalFollowUps}</div>
      </div>

      <div className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in" style={{ animationDelay: '0.5s' }}>
        <div className="kpi-label text-xs text-gray-600 whitespace-normal" id="unique">
          Unique / Completed Test Drives
        </div>
        <div className="kpi-value text-xl font-bold text-gray-900 animate-count-up" style={{ animationDelay: '0.6s' }}>
          {kpiData?.uniqueTestDrives} / {kpiData?.completedTestDrives}
        </div>
      </div>
    </section>
  );
};

export default KpiSection;