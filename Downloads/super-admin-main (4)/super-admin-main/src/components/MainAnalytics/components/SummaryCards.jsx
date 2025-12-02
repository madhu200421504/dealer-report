// components/SummaryCards.js - Updated to use filtered data
import React from 'react';

const SummaryCards = ({ data, filteredData }) => {
  // Use filteredData if available, otherwise fall back to original data
  const displayData = filteredData || data;

  // Handle loading state
  if (!displayData) {
    return (
      <section className="grid grid-cols-2 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1 my-1">
        {Array.from({ length: 6 }).map((_, index) => (
          <div 
            key={index} 
            className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center animate-pulse"
          >
            <div className="h-4 bg-gray-200 rounded mb-2 mx-auto w-3/4"></div>
            <div className="h-6 bg-gray-200 rounded mb-1"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto"></div>
          </div>
        ))}
      </section>
    );
  }

  // Safely access topCards with fallback values
  const topCards = displayData?.topCards || {
    activeDealers: 0,
    totalLeads: 0,
    dealersWithIssues: 0,
    totalIssues: 0,
    closedIssues: 0
  };

  const cards = [
    {
      title: "Active Dealers",
      value: topCards.activeDealers || 0,
      description: "Currently active",
      animationDelay: '0s'
    },
    {
      title: "Total Leads",
      value: (topCards.totalLeads || 0).toLocaleString(),
      description: "All time",
      animationDelay: '0.1s'
    },
    {
      title: "Dealers With Issues",
      value: topCards.dealersWithIssues || 0,
      description: "Need attention",
      animationDelay: '0.2s'
    },
    {
      title: "Total Issues",
      value: topCards.totalIssues || 0,
      description: "Reported",
      animationDelay: '0.3s'
    },
    {
      title: "Closed Issues",
      value: topCards.closedIssues || 0,
      description: "Resolved",
      animationDelay: '0.4s'
    },
    {
      title: "Open Issues",
      value: Math.max(0, (topCards.totalIssues || 0) - (topCards.closedIssues || 0)),
      description: "Pending",
      animationDelay: '0.5s'
    }
  ];

  return (
    <section className="grid grid-cols-2 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1 my-1">
      {cards.map((card, index) => {
        return (
          <div 
            key={index} 
            className="kpi-card bg-white rounded-lg shadow-sm border border-gray-200 p-3 text-center hover:bg-gray-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md animate-fade-in"
            style={{ animationDelay: card.animationDelay }}
          >
            <div className="kpi-label text-xs text-gray-600 mb-1">{card.title}</div>
            <div 
              className="kpi-value text-xl font-bold text-gray-900 animate-count-up" 
              style={{ animationDelay: `${0.2 + index * 0.1}s` }}
            >
              {card.value}
            </div>
            <div className="kpi-secondary text-xs text-gray-500 mt-1">
              {card.description}
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default SummaryCards;