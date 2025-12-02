// src/pages/Dashboard/DashboardPage.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  User,
  LayoutDashboard,
  TrendingUp,
  AlertTriangle,
  MessageSquare,
  Menu,
  X,
  BarChart3,
} from "lucide-react";
// import IssuesDash from "./IssuesDashboard/IssuesDash";
// import FeedbackPage from "../pages/IssuesDashboard/FeedbackPage";
import Dashboard from "./MainDashboard/Dashboard";
import TrendChart from "./MainTrendChart/TrendChart";
import MainAnalytics from "./MainAnalytics/MainAnalytics"

const DashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get("tab") || "dashboard";
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef(null);
  const navigate = useNavigate();

  // Update URL when tab changes and sync on hard refresh
  useEffect(() => {
    // Update URL parameter when tab changes
    const currentParams = Object.fromEntries(searchParams);
    setSearchParams({ ...currentParams, tab: activeTab });
  }, [activeTab, setSearchParams]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    setShowLogoutModal(true);
    setMobileMenuOpen(false);
  };

  const confirmLogout = () => {
    console.log("Logging out...");
    setShowLogoutModal(false);
    navigate("/login");
  };

  const handleTabClick = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  // Tab configuration for consistent styling and icons
  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "trends", label: "Trend Chart", icon: TrendingUp },
    // { id: "issues", label: "Issues", icon: AlertTriangle },
// { id: "analytics", label: "Analytics", icon: BarChart3 },
    // { id: "feedbacks", label: "Feedbacks", icon: MessageSquare },
  ];

  // Render active tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />;
      case "trends":
        return <TrendChart />;
      case "issues":
        return <IssuesDash />;
      case "analytics":
        return <MainAnalytics />;
      case "feedbacks":
        return <FeedbackPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header - Sticky removed */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-4 lg:px-1">
          {/* Desktop Layout */}
          <div className="hidden md:flex items-center justify-between gap-4 py-3">
            {/* Left Side - Title */}
            <div className="flex-shrink-0">
              <h1 className="text-lg font-bold text-gray-900 tracking-tight">
                SA - Admin Dashboard
              </h1>
              {/* <p className="text-xs text-gray-600 mt-0.5">
                Monitor system performance
              </p> */}
            </div>

            {/* Center - Navigation Tabs */}
            <nav className="inline-flex rounded-full p-1 mx-auto">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 cursor-pointer px-4 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                      activeTab === tab.id
                        ? "bg-[#222fb9] text-white shadow-sm"
                        : "text-gray-700 hover:bg-white hover:text-[#222fb9]"
                    }`}
                  >
                    <IconComponent className="w-3 h-3" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Side - Logout Button */}
            <div className="flex-shrink-0">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center w-8 h-8 cursor-pointer rounded-full border border-gray-300 bg-white hover:border-[#222fb9] transition-colors"
                title="Logout"
              >
                <User className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden py-3">
            <div className="flex items-center justify-between">
              {/* Left Side - Title */}
              <div className="flex-shrink-0">
                <h1 className="text-base font-bold text-gray-900 tracking-tight">
                  SA - Admin Dashboard
                </h1>
                {/* <p className="text-xs text-gray-600 mt-0.5">
                  Monitor system performance
                </p> */}
              </div>

              {/* Right Side - Mobile Menu and Logout Button */}
              <div className="flex items-center gap-2">
                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center w-8 h-8 rounded-full border border-gray-300 bg-white hover:border-[#222fb9] transition-colors"
                  title="Logout"
                >
                  <User className="w-4 h-4 text-gray-600" />
                </button>

                {/* Mobile Menu Button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-300 bg-white hover:border-[#222fb9] transition-colors"
                >
                  {mobileMenuOpen ? (
                    <X className="w-4 h-4 text-gray-600" />
                  ) : (
                    <Menu className="w-4 h-4 text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Navigation Menu */}
            {mobileMenuOpen && (
              <div
                ref={mobileMenuRef}
                className="mt-3 pb-2 border-t border-gray-200 pt-3"
              >
                <nav className="flex flex-col space-y-1">
                  {tabs.map((tab) => {
                    const IconComponent = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => handleTabClick(tab.id)}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeTab === tab.id
                            ? "bg-[#222fb9] text-white"
                            : "text-gray-700 hover:bg-gray-100 hover:text-[#222fb9]"
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="py-1">{renderTabContent()}</div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="logout-modal-backdrop">
          <div className="logout-modal">
            <h3 className="text-base font-semibold text-gray-900 mb-1">
              Confirm Logout
            </h3>
            <p className="text-xs text-gray-600 mb-4">
              Are you sure you want to logout?
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="px-3 py-1.5 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="px-3 py-1.5 text-xs bg-[#222fb9] text-white rounded-lg hover:bg-[#1b2499] transition-colors font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
