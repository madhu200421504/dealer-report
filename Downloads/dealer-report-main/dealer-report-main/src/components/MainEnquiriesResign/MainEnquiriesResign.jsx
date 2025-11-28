import { useNavigate } from "react-router-dom";
import { enquiryService, authService } from "../../services/enquiryService";
import { useState, useRef, useEffect, useCallback } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MainEnquiriesResign = () => {
  const navigate = useNavigate();

  // Network Status State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // State Management
  const [allLead, setAllLead] = useState({ leads: [], pagination: {} });
  const [allUser, setAllUser] = useState([]);
  const [isReassignCardOpen, setIsReassignCardOpen] = useState(false);
  const [isReassigning, setIsReassigning] = useState(false);
  const [showDatePopup, setShowDatePopup] = useState(false);
  const [isDateLoading, setIsDateLoading] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [dropdownOpenPopup, setDropdownOpenPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);
  const [error, setError] = useState("");

  // View Details Modal States
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedLeadDetails, setSelectedLeadDetails] = useState(null);
  const [activeTab, setActiveTab] = useState("profile");

  // Activity States
  const [leadActivities, setLeadActivities] = useState({
    upcoming: [],
    completed: [],
    overdue: [],
  });
  const [isLoadingActivities, setIsLoadingActivities] = useState(false);
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [newActivity, setNewActivity] = useState({
    activity_type: "Call",
    subject: "",
    remarks: "",
    activity_date: new Date().toISOString().split("T")[0],
    status: "Scheduled",
    priority: "Medium",
  });

  // Filter States
  const [pageNumber, setPageNumber] = useState(1);
  const [pageLimit, setPageLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter Dropdown Data
  const [leadSourceList, setLeadSourceList] = useState([]);
  const [leadOwnerList, setLeadOwnerList] = useState([]);
  const [statusList, setStatusList] = useState([]);
  const [vehicleNameList, setVehicleNameList] = useState([]);

  // Selected Filters
  const [selectedLeadSource, setSelectedLeadSource] = useState("");
  const [selectedLeadOwner, setSelectedLeadOwner] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedVehicleName, setSelectedVehicleName] = useState("");

  // Date Filter
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedDateRangeMsg, setSelectedDateRangeMsg] = useState("");

  // User Selection
  const [selectedUserPopup, setSelectedUserPopup] = useState(null);
  const [searchUserTermPopup, setSearchUserTermPopup] = useState("");
  const [filteredUsersPopup, setFilteredUsersPopup] = useState([]);

  // Form State
  const [formData, setFormData] = useState({
    user_name: "",
    leadIds: "",
  });

  const popupDropdownRef = useRef(null);

  // Constants
  const STATUS_COLORS = {
    Lost: "bg-red-100 text-red-800",
    "Follow Up": "bg-blue-100 text-blue-800",
    Converted: "bg-green-100 text-green-800",
    default: "bg-gray-100 text-gray-800",
  };

  // ==================== NETWORK STATUS MONITORING ====================
  // ==================== NETWORK STATUS MONITORING ====================

  // Add a ref to track the last toast time
  const lastToastTimeRef = useRef(0);

  useEffect(() => {
    const handleOnline = () => {
      console.log("✅ Internet connection restored");
      setIsOnline(true);
      // Only show success toast if we were previously offline
      if (!isOnline) {
        toast.success("🌐 Internet connection restored!");
      }
    };

    const handleOffline = () => {
      console.log("❌ Internet connection lost");
      setIsOnline(false);
      // Only show error toast if we were previously online
      if (isOnline) {
        toast.error("📡 Please check your internet connection!");
      }
    };

    // Check initial network status
    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [isOnline]); // Add isOnline as dependency

  // Check internet connection before API calls - UPDATED VERSION
  const checkInternetConnection = () => {
    if (!navigator.onLine) {
      const now = Date.now();
      // Only show toast if it hasn't been shown in the last 3 seconds
      if (now - lastToastTimeRef.current > 3000) {
        toast.error("📡 Please check your internet connection!");
        lastToastTimeRef.current = now;
      }
      return false;
    }
    return true;
  };
  useEffect(() => {
    const handleOnline = () => {
      console.log("✅ Internet connection restored");
      setIsOnline(true);
      toast.success("🌐 Internet connection restored!");
    };

    const handleOffline = () => {
      console.log("❌ Internet connection lost");
      setIsOnline(false);
      toast.error("📡 Please check your internet connection!");
    };

    // Check initial network status
    if (!navigator.onLine) {
      handleOffline();
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Check internet connection before API calls

  // ==================== ACTIVITY FUNCTIONS ====================

  // Fetch lead activities from API - UPDATED VERSION
  const fetchLeadActivities = async (leadId) => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      setIsLoadingActivities(true);
      console.log("📋 Fetching activities for lead:", leadId);

      const response = await enquiryService.getLeadDetails(leadId);
      const activitiesData = response.data.data;

      console.log("✅ Fetched lead activities data:", activitiesData);

      // Extract activities from the nested structure
      const extractActivities = (category) => {
        const tasks = category.tasks || [];
        const events = category.events || [];
        return [...tasks, ...events];
      };

      // Categorize activities based on the API response structure
      const categorized = {
        upcoming: extractActivities(activitiesData.upcoming || {}),
        completed: activitiesData.completed?.events || [],
        overdue: extractActivities(activitiesData.overdue || {}),
      };

      console.log("📊 Categorized activities:", {
        upcoming: categorized.upcoming.length,
        completed: categorized.completed.length,
        overdue: categorized.overdue.length,
      });

      setLeadActivities(categorized);
    } catch (error) {
      console.error("❌ Error fetching lead activities:", error);
      setLeadActivities({ upcoming: [], completed: [], overdue: [] });

      if (error.response?.status !== 404) {
        handleApiError(error, "lead activities");
      }
    } finally {
      setIsLoadingActivities(false);
    }
  };

  // Create new activity
  const handleCreateActivity = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      const activityPayload = {
        lead_id: selectedLeadDetails.lead_id,
        activity_type: newActivity.activity_type,
        subject: newActivity.subject,
        remarks: newActivity.remarks,
        activity_date: newActivity.activity_date,
        status: newActivity.status,
        priority: newActivity.priority,
      };

      const response = await enquiryService.createActivity(activityPayload);

      if (response.data.success) {
        toast.success("Activity created successfully!");
        await fetchLeadActivities(selectedLeadDetails.lead_id);
        setShowAddActivityModal(false);
        resetActivityForm();
      } else {
        toast.error("Failed to create activity. Please try again.");
      }
    } catch (error) {
      console.error("❌ Error creating activity:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error creating activity. Please try again.");
      }
      handleApiError(error, "creating activity");
    }
  };

  // Update activity
  const handleUpdateActivity = async (activityId) => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      const activityPayload = {
        activity_type: newActivity.activity_type,
        subject: newActivity.subject,
        remarks: newActivity.remarks,
        activity_date: newActivity.activity_date,
        status: newActivity.status,
        priority: newActivity.priority,
      };

      const response = await enquiryService.updateActivity(
        activityId,
        activityPayload
      );

      if (response.data.success) {
        toast.success("Activity updated successfully!");
        await fetchLeadActivities(selectedLeadDetails.lead_id);
        setShowAddActivityModal(false);
        setEditingActivity(null);
        resetActivityForm();
      } else {
        toast.error("Failed to update activity. Please try again.");
      }
    } catch (error) {
      console.error("❌ Error updating activity:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error updating activity. Please try again.");
      }
      handleApiError(error, "updating activity");
    }
  };

  // Delete activity
  const handleDeleteActivity = async (activityId) => {
    if (!window.confirm("Are you sure you want to delete this activity?")) {
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      const response = await enquiryService.deleteActivity(activityId);

      if (response.data.success) {
        toast.success("Activity deleted successfully!");
        await fetchLeadActivities(selectedLeadDetails.lead_id);
      } else {
        toast.error("Failed to delete activity. Please try again.");
      }
    } catch (error) {
      console.error("❌ Error deleting activity:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error deleting activity. Please try again.");
      }
      handleApiError(error, "deleting activity");
    }
  };

  // Reset activity form
  const resetActivityForm = () => {
    setNewActivity({
      activity_type: "Call",
      subject: "",
      remarks: "",
      activity_date: new Date().toISOString().split("T")[0],
      status: "Scheduled",
      priority: "Medium",
    });
  };

  // ==================== COMPONENT LIFECYCLE ====================

  // Authentication Check
  const hasInitialized = useRef(false);

  // Authentication Check - ONLY RUN ONCE
  useEffect(() => {
    const checkAuthentication = () => {
      if (!authService.isAuthenticated()) {
        setError("Please login to access this page");
        setTimeout(() => navigate("/login"), 2000);
        return false;
      }
      return true;
    };

    if (checkAuthentication() && !hasInitialized.current) {
      hasInitialized.current = true;
      initializeData();
    }
  }, [navigate]);

  // Fetch leads when filters change - BUT NOT ON INITIAL MOUNT
  useEffect(() => {
    // Only fetch if we've already initialized and filters change
    if (authService.isAuthenticated() && hasInitialized.current) {
      fetchLeads();
    }
  }, [
    pageNumber,
    pageLimit,
    selectedLeadSource,
    selectedLeadOwner,
    selectedStatus,
    selectedVehicleName,
    search,
  ]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownOpenPopup &&
        popupDropdownRef.current &&
        !popupDropdownRef.current.contains(event.target)
      ) {
        setDropdownOpenPopup(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [dropdownOpenPopup]);

  // Handle tab changes in details modal
  useEffect(() => {
    if (
      showDetailsModal &&
      selectedLeadDetails &&
      ["upcoming", "completed", "overdue"].includes(activeTab)
    ) {
      fetchLeadActivities(selectedLeadDetails.lead_id);
    }
  }, [activeTab, showDetailsModal, selectedLeadDetails]);

  // ==================== DATA INITIALIZATION ====================

  const initializeData = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      // Only fetch dropdown data and users
      await Promise.all([fetchDropdownData(), getUser()]);
      // fetchLeads() will be called by the filter useEffect automatically
    } catch (error) {
      console.error("❌ Error initializing data:", error);
      setError("Failed to initialize data. Please refresh the page.");
    }
  };

  // ==================== API FUNCTIONS ====================

  const fetchDropdownData = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      setIsLoadingDropdowns(true);
      setError("");

      const response = await enquiryService.getDropdownData();
      const data = response.data.data?.dropDownData;

      if (data) {
        setLeadSourceList(
          data.all_sources?.map((s) => s.trim()).filter((s) => s !== "") || []
        );
        setStatusList(
          data.all_status?.map((s) => s.trim()).filter((s) => s !== "") || []
        );
        setVehicleNameList(
          data.all_vehicles?.map((v) => v.trim()).filter((v) => v !== "") || []
        );

        const users =
          data.all_users?.map((user) => ({
            user_id: user.id,
            name: user.name,
          })) || [];
        setLeadOwnerList(users);
      } else {
        resetDropdownData();
      }
    } catch (error) {
      console.error("❌ Error fetching dropdown data:", error);
      handleApiError(error, "dropdown data");
      resetDropdownData();
    } finally {
      setIsLoadingDropdowns(false);
    }
  };

  const getUser = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      setError("");
      const response = await enquiryService.getAllDealerUser();
      const data = response.data;

      if (data?.data?.rows && Array.isArray(data.data.rows)) {
        const users = data.data.rows.map((user) => ({
          user_id: user.user_id,
          name:
            user.name ||
            `${user.fname || ""} ${user.lname || ""}`.trim() ||
            "Unknown User",
        }));

        setAllUser(users);
        setFilteredUsersPopup(users);
      } else {
        resetUserData();
      }
    } catch (error) {
      console.error("❌ Error fetching users for reassign:", error);
      handleApiError(error, "users");
      resetUserData();
    }
  };

  // const fetchLeads = async () => {
  //   if (!authService.isAuthenticated()) {
  //     setError("Authentication required");
  //     return;
  //   }

  //   // Check internet connection first
  //   if (!checkInternetConnection()) {
  //     return;
  //   }

  //   setIsLoading(true);
  //   setError("");

  //   try {
  //     const payload = {
  //       page: pageNumber,
  //       limit: pageLimit,
  //       search: search || undefined,
  //       source: selectedLeadSource || undefined,
  //       user_id: selectedLeadOwner || undefined,
  //       status: selectedStatus || undefined,
  //       pmi: selectedVehicleName || undefined,
  //     };

  //     // Clean up payload
  //     Object.keys(payload).forEach((key) => {
  //       if (payload[key] === undefined || payload[key] === "") {
  //         delete payload[key];
  //       }
  //     });

  //     const response = await enquiryService.getAllLeadByDealer(payload);
  //     const leadRes = response.data;

  //     const leadsWithSelection = (leadRes.data?.leads || []).map((lead) => ({
  //       ...lead,
  //       selected: false,
  //     }));

  //     setAllLead({
  //       leads: leadsWithSelection,
  //       pagination: leadRes.data?.pagination || {},
  //     });

  //     setTotalRecords(leadRes.data?.pagination?.totalRecords || 0);
  //     setTotalPages(
  //       Math.ceil((leadRes.data?.pagination?.totalRecords || 0) / pageLimit)
  //     );
  //   } catch (error) {
  //     console.error("❌ Error fetching leads:", error);
  //     handleApiError(error, "leads");
  //     resetLeadData();
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // ==================== FILTER & PAGINATION FUNCTIONS ====================
  const fetchLeads = async (isResetCall = false) => {
    if (!authService.isAuthenticated()) {
      setError("Authentication required");
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // For reset calls, only include page and limit
      const payload = isResetCall
        ? {
            page: pageNumber,
            limit: pageLimit,
          }
        : {
            page: pageNumber,
            limit: pageLimit,
            search: search || undefined,
            source: selectedLeadSource || undefined,
            user_id: selectedLeadOwner || undefined,
            status: selectedStatus || undefined,
            pmi: selectedVehicleName || undefined,
          };

      console.log("📡 Fetching leads with payload:", payload);

      // Clean up payload - remove undefined or empty values
      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined || payload[key] === "") {
          delete payload[key];
        }
      });

      const response = await enquiryService.getAllLeadByDealer(payload);
      const leadRes = response.data;

      const leadsWithSelection = (leadRes.data?.leads || []).map((lead) => ({
        ...lead,
        selected: false,
      }));

      setAllLead({
        leads: leadsWithSelection,
        pagination: leadRes.data?.pagination || {},
      });

      setTotalRecords(leadRes.data?.pagination?.totalRecords || 0);
      setTotalPages(
        Math.ceil((leadRes.data?.pagination?.totalRecords || 0) / pageLimit)
      );
    } catch (error) {
      console.error("❌ Error fetching leads:", error);
      handleApiError(error, "leads");
      resetLeadData();
    } finally {
      setIsLoading(false);
    }
  };
  const onLimitChange = (e) => {
    setPageLimit(Number(e.target.value));
    setPageNumber(1);
  };

  const handleSearchInput = (e) => {
    setSearch(e.target.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      setPageNumber(1);
      fetchLeads();
    }
  };

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setPageNumber(page);
    }
  };

  const getPaginationRange = () => {
    const totalNumbers = 5;
    const totalBlocks = totalNumbers + 2;

    if (totalPages > totalBlocks) {
      const startPage = Math.max(2, pageNumber - 1);
      const endPage = Math.min(totalPages - 1, pageNumber + 1);
      let pages = [1];

      if (startPage > 2) {
        pages.push("...");
      }

      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      if (endPage < totalPages - 1) {
        pages.push("...");
      }

      pages.push(totalPages);
      return pages;
    }

    return Array.from({ length: totalPages }, (_, i) => i + 1);
  };

  // ==================== VIEW DETAILS HANDLERS ====================

  const handleViewDetails = async (lead) => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      console.log("🔄 Starting handleViewDetails for lead:", lead.lead_id);
      setShowDetailsModal(true);
      setActiveTab("profile");
      setIsLoadingActivities(true);
      setError(""); // Clear any previous errors

      // Fetch lead details from the API
      console.log("📡 Fetching lead details for:", lead.lead_id);
      const response = await enquiryService.getLeadDetails(lead.lead_id);

      console.log("✅ API Response status:", response.status);
      console.log("✅ API Response data:", response.data);

      // FIX: Check for status 200 and data presence instead of response.data.success
      if (response.status === 200 && response.data && response.data.data) {
        const leadData = response.data.data.lead;
        console.log("✅ Lead details fetched successfully:", leadData);

        // Set the lead details in state
        setSelectedLeadDetails(leadData);

        // Also fetch activities for the lead
        console.log("📡 Fetching activities for lead:", lead.lead_id);
        await fetchLeadActivities(lead.lead_id);
      } else {
        console.error("❌ API response structure issue:", response.data);
        setError("Failed to load lead details - Invalid response format");
      }
    } catch (error) {
      console.error("❌ Error in handleViewDetails:", error);
      console.error("❌ Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        headers: error.response?.headers,
      });

      // More specific error messages
      if (error.response?.status === 401) {
        setError("Authentication failed. Please login again.");
        setTimeout(() => navigate("/login"), 2000);
      } else if (error.response?.status === 404) {
        setError("Lead details not found.");
      } else if (error.response?.status === 500) {
        setError("Server error. Please try again later.");
      } else if (error.message?.includes("Network Error")) {
        setError("Network error. Please check your connection.");
      } else {
        setError("Failed to load lead details. Please try again.");
      }

      handleApiError(error, "lead details");
    } finally {
      console.log("🏁 Finished handleViewDetails");
      setIsLoadingActivities(false);
    }
  };

  // Update the details modal to handle loading state
  const renderDetailsModal = () => {
    if (!showDetailsModal) return null;

    return (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white p-6 rounded-xl relative w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-lg text-xs">
          <button
            className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
            onClick={() => setShowDetailsModal(false)}
          >
            &times;
          </button>

          {/* Loading State */}
          {(!selectedLeadDetails || isLoadingActivities) && (
            <div className="flex justify-center items-center py-12 flex-col">
              <div className="w-8 h-8 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mr-3"></div>
              <span className="text-gray-600 mt-2">
                Loading lead details...
              </span>

              {/* Show detailed error information for debugging */}
              {error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-xs max-w-md">
                  <div className="flex items-center mb-2">
                    <svg
                      className="w-5 h-5 text-red-500 mr-2"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <span className="font-semibold text-red-700">
                      Error Loading Details
                    </span>
                  </div>
                  <p className="text-red-600 mb-3">{error}</p>
                  <div className="flex gap-2">
                    <button
                      className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs hover:bg-red-200 transition-colors"
                      onClick={() => setShowDetailsModal(false)}
                    >
                      Close
                    </button>
                    <button
                      className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs hover:bg-blue-200 transition-colors"
                      onClick={() =>
                        handleViewDetails(selectedLeadDetails || lead)
                      }
                    >
                      Retry
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Content when data is loaded */}
          {selectedLeadDetails && !isLoadingActivities && (
            <>
              <h2 className="text-2xl font-bold mb-6 text-gray-800 text-xs">
                Enquiry Details
              </h2>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6 text-xs">
                <nav className="flex space-x-8 text-xs">
                  {[
                    "profile",
                    "upcoming",
                    "completed",
                    "overdue",
                    "reassign",
                  ].map((tab) => (
                    <button
                      key={tab}
                      className={`py-2 px-1 border-b-2 font-medium text-xs capitalize ${
                        activeTab === tab
                          ? "border-[#222fb9] text-[#222fb9]"
                          : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                      }`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab === "reassign" ? "Reassign Enquiries" : tab}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="min-h-[400px] text-xs">
                {activeTab === "profile" && renderLeadProfile()}
                {activeTab === "upcoming" && renderUpcomingActivities()}
                {activeTab === "completed" && renderCompletedActivities()}
                {activeTab === "overdue" && renderOverdueActivities()}
                {activeTab === "reassign" && renderReassignTab()}
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // Render lead profile details
  const renderLeadProfile = () => (
    <div className="space-y-6 text-xs">
      {/* Name Row */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">Name:</div>
            <div className="text-gray-800 font-semibold text-xs">
              {selectedLeadDetails.lead_name ||
                selectedLeadDetails.fname ||
                "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Mobile:
            </div>
            <div className="text-gray-800 font-semibold text-xs">
              {selectedLeadDetails.mobile || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Status Row */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Status:
            </div>
            <div className="text-gray-800 text-xs">
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  selectedLeadDetails.status
                )}`}
              >
                {selectedLeadDetails.status || "N/A"}
              </span>
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">Email:</div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.email || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Dealer Information */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Dealer Name:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.dealer_name || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Dealer Code:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.dealer_code || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Information */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">Brand:</div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.brand || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">Model:</div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.PMI ||
                selectedLeadDetails.vehicle_name ||
                "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Lead Owner */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Lead Owner:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.lead_owner || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Owner Email:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.owner_email || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Source and Type */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Source:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.lead_source || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Enquiry Type:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.enquiry_type || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Purchase Information */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Purchase Type:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.purchase_type || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Fuel Type:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.fuel_type || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Dates */}
      <div className="flex border-b border-gray-200 pb-4">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Created Date:
            </div>
            <div className="text-gray-800 text-xs">
              {formatDateOnly(selectedLeadDetails.created_at) || "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-32">
              Last Updated:
            </div>
            <div className="text-gray-800 text-xs">
              {formatDateOnly(selectedLeadDetails.updated_at) || "N/A"}
            </div>
          </div>
        </div>
      </div>

      {/* Lead Age and Conversion */}
      <div className="flex">
        <div className="w-1/2 pr-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Lead Age:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.lead_age
                ? `${selectedLeadDetails.lead_age} day(s)`
                : "N/A"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">
              Converted:
            </div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.converted ? "Yes" : "No"}
            </div>
          </div>
        </div>
        <div className="w-1/2 pl-4">
          <div className="flex items-center gap-4">
            <div className="text-gray-600 font-medium text-xs w-20">PMI:</div>
            <div className="text-gray-800 text-xs">
              {selectedLeadDetails.PMI}
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      {selectedLeadDetails.description && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="text-gray-600 font-medium text-xs mb-2">
            Description:
          </div>
          <div className="text-gray-800 text-xs bg-gray-50 p-3 rounded">
            {selectedLeadDetails.description}
          </div>
        </div>
      )}
    </div>
  );

  const renderUpcomingActivities = () => (
    <div className="p-4">
      {/* Content */}
      {isLoadingActivities ? (
        <div className="text-center py-8">
          <div className="w-6 h-6 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      ) : leadActivities.upcoming.length > 0 ? (
        <div className="space-y-3">
          {leadActivities.upcoming.map((activity, index) => (
            <div
              key={activity.id || activity.activity_id || `upcoming-${index}`}
              className="bg-white p-3 border rounded"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">Date:</span>{" "}
                  {activity.date || "2025-11-07"}
                </div>
                <div>
                  <span className="font-medium">Subject:</span>{" "}
                  {activity.title || "Call"}
                </div>
                <div>
                  <span className="font-medium">Remarks:</span>{" "}
                  {activity.remarks || "cal client for defender decision"}
                </div>
                <div className="flex items-center">
                  <span className="font-medium mr-2">Status:</span>
                  <span
                    className={`px-2 py-1 text-xs rounded ${
                      activity.status === "Not Started" || !activity.status
                        ? "bg-red-100 text-red-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {activity.status || "Not Started"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-gray-500">
          No upcoming activities
        </div>
      )}
    </div>
  );

  const renderCompletedActivities = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">
          Completed Activities
        </h3>
      </div>
      {isLoadingActivities ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">
            Loading completed activities...
          </p>
        </div>
      ) : leadActivities.completed.length > 0 ? (
        <div className="space-y-4">
          {leadActivities.completed.map((activity, index) => (
            <ActivityCard
              key={activity.id || activity.activity_id || `completed-${index}`}
              activity={activity}
            />
          ))}
        </div>
      ) : (
        <EmptyState message="No completed activities found for this lead" />
      )}
    </div>
  );

  const renderOverdueActivities = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-800">
          Overdue Activities
        </h3>
      </div>
      {isLoadingActivities ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-3 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500 text-sm">Loading overdue activities...</p>
        </div>
      ) : leadActivities.overdue.length > 0 ? (
        <div className="space-y-4">
          {leadActivities.overdue.map((activity, index) => (
            <ActivityCard
              key={activity.id || activity.activity_id || `overdue-${index}`}
              activity={activity}
            />
          ))}
        </div>
      ) : (
        <EmptyState message="No overdue activities for this lead" />
      )}
    </div>
  );

  const renderReassignTab = () => (
    <div className="space-y-4 text-xs">
      <div className="mb-4">
        <h4 className="font-medium text-gray-600 mb-2 text-xs">User</h4>
        <div className="relative w-full" ref={popupDropdownRef}>
          <div
            className="border border-gray-300 rounded px-3 py-2 bg-white flex justify-between items-center hover:border-[#222fb9] cursor-pointer transition-colors text-xs"
            onClick={toggleDropdownPopup}
          >
            <span
              className={
                selectedUserPopup
                  ? "text-gray-900 text-xs"
                  : "text-gray-500 text-xs"
              }
            >
              {selectedUserPopup?.name || "Select User"}
            </span>
            <i className="fas fa-chevron-down text-gray-500 text-xs"></i>
          </div>

          {dropdownOpenPopup && (
            <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded mt-1 shadow-lg z-50 text-xs">
              <input
                type="text"
                className="w-full border-b border-gray-300 px-3 py-2 focus:outline-none text-xs"
                placeholder="Search user..."
                value={searchUserTermPopup}
                onChange={(e) => {
                  setSearchUserTermPopup(e.target.value);
                  filterUsersPopup();
                }}
                onClick={(e) => e.stopPropagation()}
              />
              <ul className="max-h-60 overflow-y-auto text-xs">
                {filteredUsersPopup.length > 0 ? (
                  filteredUsersPopup.map((user, index) => (
                    <li
                      key={index}
                      className="px-3 py-2 hover:bg-blue-50 cursor-pointer transition-colors text-xs"
                      onClick={() => selectUserPopup(user)}
                    >
                      {user.name}
                    </li>
                  ))
                ) : (
                  <li className="px-3 py-2 text-gray-500 text-center text-xs">
                    No user found
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          className="bg-[#222fb9] text-white px-6 py-2 rounded hover:bg-[#1b26a0] transition-colors text-xs"
          onClick={singleReassignSubmit}
        >
          Submit
        </button>
      </div>
    </div>
  );

  const handleSingleReassign = (lead) => {
    setSelectedLeadDetails(lead);
    setIsReassignCardOpen(true);
  };

  const handleLeadOpen = async (lead) => {
    if (!window.confirm("Are you sure you want to reopen this lead?")) {
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    try {
      const response = await enquiryService.updateLeadStatus(lead.lead_id, {
        status: "Follow Up",
      });
      if (response.data.success) {
        toast.success("Lead reopened successfully!");
        fetchLeads();
      } else {
        toast.error("Failed to reopen lead. Please try again.");
      }
    } catch (error) {
      console.error("❌ Error reopening lead:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error reopening lead. Please try again.");
      }
      handleApiError(error, "reopening lead");
    }
  };

  // ==================== REASSIGN FUNCTIONS ====================

  const openReassignCard = () => {
    setIsReassignCardOpen(true);
  };

  const closeReassignCard = () => {
    setIsReassignCardOpen(false);
    setSelectedUserPopup(null);
    setSelectedLeadDetails(null);
  };

  const toggleDropdownPopup = () => {
    setDropdownOpenPopup(!dropdownOpenPopup);
  };

  const filterUsersPopup = () => {
    const filtered = allUser.filter((user) =>
      user.name.toLowerCase().includes(searchUserTermPopup.toLowerCase())
    );
    setFilteredUsersPopup(filtered);
  };

  const selectUserPopup = (user) => {
    setSelectedUserPopup(user);
    setDropdownOpenPopup(false);
    setSearchUserTermPopup("");
  };

  const reassignSubmit = async () => {
    if (!selectedUserPopup) {
      toast.error("Please select a user to reassign");
      return;
    }

    const selectedLeads = allLead.leads.filter((lead) => lead.selected);
    if (selectedLeads.length === 0) {
      toast.error("Please select at least one lead to reassign");
      return;
    }

    const validLeads = selectedLeads.filter(
      (lead) => lead.lead_id && lead.lead_id !== "0"
    );
    if (validLeads.length === 0) {
      toast.error("No valid leads selected.");
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsReassigning(true);
    try {
      const leadIds = validLeads.map((lead) => lead.lead_id).join(",");
      const payload = {
        user_id: selectedUserPopup.user_id,
        lead_ids: leadIds,
      };

      const response = await enquiryService.reassignLeads(payload);

      // IMPROVED SUCCESS HANDLING
      const responseData = response.data;

      // Check multiple success indicators
      const isSuccess =
        responseData.success === true ||
        responseData.status === "success" ||
        (responseData.message &&
          responseData.message.toLowerCase().includes("success")) ||
        response.status === 200;

      if (isSuccess) {
        toast.success("Leads reassigned successfully!");
        closeReassignCard();
        fetchLeads();

        // Clear selections
        const updatedLeads = allLead.leads.map((lead) => ({
          ...lead,
          selected: false,
        }));
        setAllLead((prev) => ({ ...prev, leads: updatedLeads }));
      } else {
        // Only throw error for actual failures
        throw new Error(responseData.message || "Reassign failed");
      }
    } catch (error) {
      console.error("❌ Reassign error:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        // Check if this error is actually a success
        const errorMessage = error.message || "";
        if (errorMessage.toLowerCase().includes("success")) {
          // It's a success message in error form
          toast.success("Leads reassigned successfully!");
          closeReassignCard();
          fetchLeads();

          const updatedLeads = allLead.leads.map((lead) => ({
            ...lead,
            selected: false,
          }));
          setAllLead((prev) => ({ ...prev, leads: updatedLeads }));
        } else {
          // Real error
          toast.error(`Reassign failed: ${errorMessage}`);
        }
      }
    } finally {
      setIsReassigning(false);
    }
  };

  const singleReassignSubmit = async () => {
    if (!selectedUserPopup) {
      toast.error("Please select a user to reassign");
      return;
    }

    if (!selectedLeadDetails?.lead_id) {
      toast.error("No lead selected for reassignment");
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsReassigning(true);
    try {
      const payload = {
        user_id: selectedUserPopup.user_id,
        lead_ids: selectedLeadDetails.lead_id,
      };

      console.log("🔄 Single reassign payload:", payload);

      const response = await enquiryService.reassignLeads(payload);

      if (response.data.success) {
        toast.success("Lead reassigned successfully!");
        closeReassignCard();
        setShowDetailsModal(false);
        fetchLeads();
      } else {
        throw new Error(response.data.message || "Failed to reassign lead");
      }
    } catch (error) {
      console.error("❌ Error reassigning single lead:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        // More specific error messages
        if (error.response?.status === 400) {
          toast.error(
            "Invalid request. Please check the lead and user selection."
          );
        } else if (error.response?.status === 401) {
          toast.error("Session expired. Please login again.");
          setTimeout(() => navigate("/login"), 2000);
        } else if (error.response?.status === 403) {
          toast.error("You do not have permission to reassign this lead.");
        } else if (error.response?.status === 404) {
          toast.error("Lead or user not found. Please refresh and try again.");
        } else {
          toast.error(
            `Failed to reassign lead: ${
              error.response?.data?.message || error.message
            }`
          );
        }
      }
    } finally {
      setIsReassigning(false);
    }
  };

  // ==================== EXPORT FUNCTIONS ====================

  const exportToCSV = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    setExportStatus("Preparing export...");

    try {
      setExportProgress(20);
      setExportStatus("Fetching all lead data...");

      // Fetch all data without pagination
      const payload = {
        search: search || undefined,
        source: selectedLeadSource || undefined,
        user_id: selectedLeadOwner || undefined,
        status: selectedStatus || undefined,
        pmi: selectedVehicleName || undefined,
      };

      // Clean up payload
      Object.keys(payload).forEach((key) => {
        if (payload[key] === undefined || payload[key] === "") {
          delete payload[key];
        }
      });

      const response = await enquiryService.getAllLeadByDealer({
        ...payload,
        limit: 10000,
      });
      const allLeads = response.data.data?.leads || [];

      setExportProgress(60);
      setExportStatus("Formatting data...");

      // Prepare CSV data
      const headers = [
        "Name",
        "Mobile",
        "Email",
        "Lead Owner",
        "Source",
        "PMI",
        "Status",
        "Created Date",
        "Lead Age",
      ];
      const csvData = allLeads.map((lead) => [
        lead.lead_name || "",
        lead.mobile || "",
        lead.email || "",
        lead.lead_owner || "",
        lead.lead_source || "",
        lead.PMI || lead.vehicle_name || "",
        lead.status || "",
        formatDateOnly(lead.created_at),
        lead.lead_age ? `${lead.lead_age} day(s)` : "",
      ]);

      setExportProgress(80);
      setExportStatus("Generating CSV file...");

      // Create CSV content
      const csvContent = [
        headers.join(","),
        ...csvData.map((row) => row.map((field) => `"${field}"`).join(",")),
      ].join("\n");

      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `leads_export_${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportProgress(100);
      setExportStatus("Export completed!");
      toast.success("Export completed successfully!");

      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
        setExportStatus("");
      }, 2000);
    } catch (error) {
      console.error("❌ Error exporting to CSV:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error exporting data. Please try again.");
      }

      handleApiError(error, "exporting data");
      setIsExporting(false);
      setExportProgress(0);
      setExportStatus("");
    }
  };

  const exportCurrentPageToCSV = async () => {
    if (allLead.leads.length === 0) {
      toast.error("No data to export");
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsExporting(true);
    setExportProgress(0);
    setExportStatus("Preparing export...");

    try {
      setExportProgress(50);
      setExportStatus("Formatting current page data...");

      // Prepare CSV data from current page
      const headers = [
        "Name",
        "Mobile",
        "Email",
        "Lead Owner",
        "Source",
        "PMI",
        "Status",
        "Created Date",
        "Lead Age",
      ];
      const csvData = allLead.leads.map((lead) => [
        lead.lead_name || "",
        lead.mobile || "",
        lead.email || "",
        lead.lead_owner || "",
        lead.lead_source || "",
        lead.PMI || lead.vehicle_name || "",
        lead.status || "",
        formatDateOnly(lead.created_at),
        lead.lead_age ? `${lead.lead_age} day(s)` : "",
      ]);

      setExportProgress(80);
      setExportStatus("Generating CSV file...");

      // Create CSV content
      const csvContent = [
        headers.join(","),
        ...csvData.map((row) => row.map((field) => `"${field}"`).join(",")),
      ].join("\n");

      // Create and download file
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `leads_current_page_${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setExportProgress(100);
      setExportStatus("Export completed!");
      toast.success("Export completed successfully!");

      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
        setExportStatus("");
      }, 2000);
    } catch (error) {
      console.error("❌ Error exporting current page to CSV:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        toast.error("📡 Please check your internet connection!");
      } else {
        toast.error("Error exporting data. Please try again.");
      }

      handleApiError(error, "exporting current page data");
      setIsExporting(false);
      setExportProgress(0);
      setExportStatus("");
    }
  };

  // ==================== DATE FILTER FUNCTIONS ====================

  const applyDateFilter = async () => {
    if (!startDate || !endDate) {
      toast.error("Please select both start and end dates");
      return;
    }

    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsDateLoading(true);
    try {
      // Implement date filter logic here
      // This would typically involve calling your API with date filters
      console.log("Applying date filter:", { startDate, endDate });

      // For now, just close the popup and show a message
      setSelectedDateRangeMsg(`Date Range: ${startDate} to ${endDate}`);
      setShowDatePopup(false);

      // You would typically call fetchLeads() here with date parameters
      // fetchLeads();
    } catch (error) {
      console.error("❌ Error applying date filter:", error);
      handleApiError(error, "applying date filter");
    } finally {
      setIsDateLoading(false);
    }
  };

  // ==================== UTILITY FUNCTIONS ====================

  const formatDateOnly = (dateString) => {
    if (!dateString || dateString === "N/A") return "-";
    try {
      return new Date(dateString).toISOString().split("T")[0];
    } catch {
      return "-";
    }
  };

  const getStatusColor = (status) => {
    return STATUS_COLORS[status] || STATUS_COLORS.default;
  };

  // ==================== RESET FUNCTIONS ====================

  const resetDropdownData = () => {
    setLeadSourceList([]);
    setStatusList([]);
    setVehicleNameList([]);
    setLeadOwnerList([]);
  };

  const resetUserData = () => {
    setAllUser([]);
    setFilteredUsersPopup([]);
  };

  const resetLeadData = () => {
    setAllLead({ leads: [], pagination: {} });
    setTotalRecords(0);
    setTotalPages(1);
  };

  // const resetAllFilters = () => {
  //   setIsResetting(true);
  //   setError("");

  //   // Reset all filter states
  //   setSelectedLeadSource("");
  //   setSelectedLeadOwner("");
  //   setSelectedStatus("");
  //   setSelectedVehicleName("");
  //   setSearch("");
  //   setStartDate("");
  //   setEndDate("");
  //   setSelectedDateRangeMsg("");
  //   setShowDatePopup(false);
  //   setPageNumber(1);

  //   // Clear selections
  //   const updatedLeads = allLead.leads.map((lead) => ({
  //     ...lead,
  //     selected: false,
  //   }));
  //   setAllLead((prev) => ({ ...prev, leads: updatedLeads }));

  //   // Refetch data
  //   setTimeout(() => {
  //     setIsResetting(false);
  //     fetchLeads();
  //   }, 500);
  // };

  // ==================== ERROR HANDLING ====================
  const resetAllFilters = () => {
    setIsResetting(true);
    setError("");

    // Clear selections first
    const updatedLeads = allLead.leads.map((lead) => ({
      ...lead,
      selected: false,
    }));
    setAllLead((prev) => ({ ...prev, leads: updatedLeads }));

    // Reset all filter states in one batch
    setSelectedLeadSource("");
    setSelectedLeadOwner("");
    setSelectedStatus("");
    setSelectedVehicleName("");
    setSearch("");
    setStartDate("");
    setEndDate("");
    setSelectedDateRangeMsg("");
    setShowDatePopup(false);
    setPageNumber(1);

    // Use setTimeout to ensure state updates are processed before API call
    setTimeout(() => {
      // Force a clean API call with only page and limit
      fetchLeads(true); // Pass true to indicate it's a reset call
      setIsResetting(false);
    }, 100);
  };
  const handleApiError = (error, context = "") => {
    console.error(`❌ API Error for ${context}:`, error);

    const errorMessages = {
      401: "Your session has expired. Please login again.",
      403: "You do not have permission to access this resource.",
      500: "Server error. Please try again later.",
      network: "Network error. Please check your connection.",
      default: `Failed to load ${context}. Please try again.`,
    };

    let errorMessage = errorMessages.default;

    if (error.response?.status === 401) {
      errorMessage = errorMessages[401];
      setTimeout(() => authService.logout(), 3000);
    } else if (error.response?.status === 403) {
      errorMessage = errorMessages[403];
    } else if (error.response?.status >= 500) {
      errorMessage = errorMessages[500];
    } else if (error.message?.includes("Network Error")) {
      errorMessage = errorMessages.network;
    }

    setError(errorMessage);
  };

  // ==================== SELECTION HELPERS ====================

  const getAnyRowSelected = useCallback(() => {
    return allLead?.leads?.some((lead) => lead.selected) || false;
  }, [allLead.leads]);

  const getIsAllSelected = useCallback(() => {
    return (
      allLead?.leads?.length > 0 && allLead.leads.every((lead) => lead.selected)
    );
  }, [allLead.leads]);

  const getSelectedCount = useCallback(() => {
    return allLead?.leads?.filter((lead) => lead.selected).length || 0;
  }, [allLead.leads]);

  const selectAllRows = (event) => {
    const checked = event.target.checked;
    const updatedLeads = allLead.leads.map((lead) => ({
      ...lead,
      selected: checked,
    }));
    setAllLead((prev) => ({ ...prev, leads: updatedLeads }));
  };

  const toggleLeadSelection = (index) => {
    const updatedLeads = [...allLead.leads];
    updatedLeads[index] = {
      ...updatedLeads[index],
      selected: !updatedLeads[index].selected,
    };
    setAllLead((prev) => ({ ...prev, leads: updatedLeads }));
  };

  // ==================== CALCULATION HELPERS ====================

  const showingFrom = totalRecords === 0 ? 0 : (pageNumber - 1) * pageLimit + 1;
  const showingTo = Math.min(pageNumber * pageLimit, totalRecords);

  // ==================== COMPONENTS ====================
  const ActivityCard = ({ activity }) => {
    // Handle different activity data structures
    const activityType = activity.activity_type || activity.type || "Activity";
    const subject = activity.subject || activity.title || "No Subject";
    const remarks =
      activity.remarks || activity.description || "No remarks provided";
    const status = activity.status || "Not Started";
    const priority = activity.priority || "Medium";
    const activityDate =
      activity.activity_date ||
      activity.date ||
      activity.created_at ||
      activity.due_date;

    return (
      <div className="border border-gray-200 rounded-lg p-4 mb-4 hover:shadow-md transition-shadow bg-white">
        {/* Header Row */}
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-gray-800">
              {activityType}
            </span>
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                status === "Completed"
                  ? "bg-green-100 text-green-800"
                  : status === "Not Started"
                  ? "bg-gray-100 text-gray-800"
                  : status === "In Progress"
                  ? "bg-blue-100 text-blue-800"
                  : status === "Overdue"
                  ? "bg-red-100 text-red-800"
                  : "bg-yellow-100 text-yellow-800"
              }`}
            >
              {status}
            </span>
          </div>
          <span className="text-sm text-gray-600 bg-gray-50 px-2 py-1 rounded">
            {formatDateOnly(activityDate)}
          </span>
        </div>

        {/* Subject */}
        <h4 className="font-semibold text-gray-900 mb-2 text-sm">{subject}</h4>

        {/* Remarks */}
        <p className="text-gray-700 mb-3 text-sm leading-relaxed">{remarks}</p>

        {/* Priority and Actions */}
        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span
            className={`text-xs px-3 py-1 rounded-full font-medium ${
              priority === "High"
                ? "bg-red-100 text-red-800 border border-red-200"
                : priority === "Medium"
                ? "bg-yellow-100 text-yellow-800 border border-yellow-200"
                : "bg-green-100 text-green-800 border border-green-200"
            }`}
          >
            Priority: {priority}
          </span>
        </div>
      </div>
    );
  };

  const EmptyState = ({ message }) => (
    <div className="text-center py-16 border-2 border-dashed border-gray-300 rounded-lg">
      <div className="text-gray-400 mb-4">
        <svg
          className="w-16 h-16 mx-auto"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      </div>
      <p className="text-gray-500 text-sm font-medium">{message}</p>
    </div>
  );

  // ==================== RENDER ====================

  return (
    <div className="container-fluid pt-0 text-xs">
      {/* Toast Container */}
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <div className="content-section active">
        {/* Network Status Notice */}
        {!isOnline && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 rounded text-xs mx-4 mt-4">
            <p className="text-red-700">
              <strong>⚠️ Offline:</strong> Please check your internet
              connection.
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-xs">{error}</span>
              <button
                onClick={() => setError("")}
                className="text-red-500 hover:text-red-700 text-lg font-bold"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Breadcrumb */}
        <div className="page-titles px-4 flex justify-between items-center text-xs">
          <ol className="breadcrumb mb-0 flex flex-row items-center text-xs">
            <li className="breadcrumb-item">
              <a className="cursor-auto text-[#222fb9] text-xs">Dashboard</a>
            </li>
            <li className="breadcrumb-item active">
              <a className="cursor-auto font-normal text-[#6e7d8b] text-xs">
                Lead
              </a>
            </li>
          </ol>

          <div className="flex items-center gap-4 text-xs">
            <div className="text-[#222fb9] font-medium text-right text-xs">
              Total: {totalRecords}
              {selectedDateRangeMsg && (
                <div className="font-normal text-gray-600 mt-0.5 text-xs">
                  {selectedDateRangeMsg}
                </div>
              )}
            </div>

            {/* Reset Button */}
            <button
              className="border border-gray-300 bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-gray-300 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs"
              onClick={resetAllFilters}
              disabled={isResetting}
            >
              {isResetting ? "Resetting..." : "Reset"}
            </button>
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white p-6 mb-5 shadow-lg rounded-xl border border-gray-200 text-xs">
          {/* Filters Section */}
          <div className="row mb-4 text-xs">
            <div className="col-12">
              <div className="flex items-center w-full gap-3 mb-3 flex-wrap text-xs">
                {/* Items per page */}
                <div className="flex items-center gap-2 text-xs">
                  <select
                    className="border border-gray-300 rounded px-3 py-2 w-20 focus:outline-none focus:border-[#222fb9] text-xs"
                    value={pageLimit}
                    onChange={onLimitChange}
                  >
                    <option value={10} className="text-xs">
                      10
                    </option>
                    <option value={20} className="text-xs">
                      20
                    </option>
                    <option value={50} className="text-xs">
                      50
                    </option>
                  </select>
                  <label className="mb-0 whitespace-nowrap text-gray-700 text-xs">
                    records per page
                  </label>
                </div>

                <div className="w-5"></div>

                {/* Conditional Rendering: Show filters OR selection actions */}
                {!getAnyRowSelected() ? (
                  // Show filters when no rows are selected
                  <div className="flex items-center flex-wrap gap-3 flex-1 text-xs">
                    {/* Lead Source */}
                    <select
                      className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={selectedLeadSource}
                      onChange={(e) => setSelectedLeadSource(e.target.value)}
                    >
                      <option value="" className="text-xs">
                        All Lead Sources
                      </option>
                      {leadSourceList.map((source, index) => (
                        <option key={index} value={source} className="text-xs">
                          {source}
                        </option>
                      ))}
                      {leadSourceList.length === 0 && isLoadingDropdowns && (
                        <option disabled className="text-xs">
                          Loading sources...
                        </option>
                      )}
                    </select>

                    {/* Lead Owner */}
                    <select
                      className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={selectedLeadOwner}
                      onChange={(e) => setSelectedLeadOwner(e.target.value)}
                    >
                      <option value="" className="text-xs">
                        All Lead Owners
                      </option>
                      {leadOwnerList.map((owner, index) => (
                        <option
                          key={index}
                          value={owner.user_id}
                          className="text-xs"
                        >
                          {owner.name}
                        </option>
                      ))}
                      {leadOwnerList.length === 0 && isLoadingDropdowns && (
                        <option disabled className="text-xs">
                          Loading users...
                        </option>
                      )}
                    </select>

                    {/* Status */}
                    <select
                      className="border border-gray-300 rounded px-3 py-2 w-36 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                      <option value="" className="text-xs">
                        All Status
                      </option>
                      {statusList.map((status, index) => (
                        <option key={index} value={status} className="text-xs">
                          {status}
                        </option>
                      ))}
                      {statusList.length === 0 && isLoadingDropdowns && (
                        <option disabled className="text-xs">
                          Loading status...
                        </option>
                      )}
                    </select>

                    {/* Vehicle */}
                    <select
                      className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={selectedVehicleName}
                      onChange={(e) => setSelectedVehicleName(e.target.value)}
                    >
                      <option value="" className="text-xs">
                        All PMI's
                      </option>
                      {vehicleNameList.map((vehicle, index) => (
                        <option key={index} value={vehicle} className="text-xs">
                          {vehicle}
                        </option>
                      ))}
                      {vehicleNameList.length === 0 && isLoadingDropdowns && (
                        <option disabled className="text-xs">
                          Loading vehicles...
                        </option>
                      )}
                    </select>
                  </div>
                ) : (
                  // Show selection actions when rows are selected
                  <div className="flex items-center gap-4 flex-1 text-xs">
                    <div className="flex items-center gap-3 px-4 py-2 rounded-lg text-xs">
                      <label className="flex items-center gap-2 mb-0 font-medium text-xs">
                        <input
                          type="checkbox"
                          checked={getIsAllSelected()}
                          onChange={selectAllRows}
                          className="w-4 h-4 "
                        />
                        Select All
                      </label>
                      <span className="text-xs font-medium">
                        {getSelectedCount()} selected
                      </span>
                    </div>

                    <button
                      className="bg-[#222fb9] text-white px-5 py-2 rounded-lg hover:bg-[#1b26a0] transition-colors font-medium shadow-sm text-xs"
                      onClick={openReassignCard}
                    >
                      Reassign
                    </button>

                    <button
                      className="bg-[#222fb9] text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors font-medium text-xs"
                      onClick={() => {
                        const updatedLeads = allLead.leads.map((lead) => ({
                          ...lead,
                          selected: false,
                        }));
                        setAllLead((prev) => ({
                          ...prev,
                          leads: updatedLeads,
                        }));
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Search and Export CSV - Always visible */}
                <div className="flex gap-2 items-center ml-auto text-xs">
                  <input
                    type="text"
                    className="border border-gray-300 rounded px-3 py-2 w-48 focus:outline-none focus:border-[#222fb9] text-xs"
                    placeholder="Search..."
                    value={search}
                    onChange={handleSearchInput}
                    onKeyPress={handleSearchKeyPress}
                  />
                  {allLead.leads.length > 0 && (
                    <button
                      className="bg-[#222fb9] text-white px-3 cursor-pointer py-2 rounded hover:bg-[#222fb9] transition-colors text-xs flex items-center gap-2"
                      onClick={exportCurrentPageToCSV}
                      disabled={isExporting}
                    >
                      <i className="fas fa-file-export"></i>
                      Export CSV ({allLead.leads.length})
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Export Progress Modal */}
          {isExporting && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl relative w-96 shadow-lg text-xs">
                <h5 className="mb-4 font-bold text-xs">Exporting Data</h5>

                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-700 text-xs">Progress:</span>
                    <span className="text-[#222fb9] font-medium text-xs">
                      {exportProgress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${exportProgress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-center text-gray-600 mb-4 text-xs">
                  {exportStatus}
                </div>

                <div className="text-center text-gray-500 text-xs">
                  Please wait while we fetch and prepare your data...
                </div>

                {exportProgress === 100 && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-xs">
                    <p className="text-green-700 text-xs">
                      Export completed successfully!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Date Filter Popup */}
          {showDatePopup && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl relative w-96 shadow-lg text-xs">
                <button
                  className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
                  onClick={() => setShowDatePopup(false)}
                >
                  &times;
                </button>

                <h5 className="mb-4 font-bold text-xs">Select Date Range</h5>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-xs">
                    Start Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-xs">
                    End Date
                  </label>
                  <input
                    type="date"
                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                <div className="flex justify-end gap-3 text-xs">
                  <button
                    className="bg-white border border-[#222fb9] text-[#222fb9] px-4 py-2 rounded hover:bg-gray-50 transition-colors text-xs"
                    onClick={() => setShowDatePopup(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-[#1b26a0] transition-colors text-xs"
                    onClick={applyDateFilter}
                  >
                    Apply
                  </button>
                </div>
              </div>

              {isDateLoading && (
                <div className="absolute inset-0 bg-white bg-opacity-70 flex justify-center items-center rounded-xl">
                  <div className="w-8 h-8 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
                </div>
              )}
            </div>
          )}

          {/* Reassign Popup Card */}
          {isReassignCardOpen && (
            // <div className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center z-50">
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl relative w-96 shadow-lg text-xs">
                <h5 className="mb-4 font-bold text-xs">
                  {selectedLeadDetails
                    ? "Reassign Single Enquiry"
                    : "Reassign Selected Enquiries"}
                </h5>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2 text-xs">
                    User
                  </label>
                  <div className="relative w-full" ref={popupDropdownRef}>
                    <div
                      className="border border-gray-300 rounded px-3 py-2 bg-white flex justify-between items-center hover:border-[#222fb9] cursor-pointer transition-colors text-xs"
                      onClick={toggleDropdownPopup}
                    >
                      <span
                        className={
                          selectedUserPopup
                            ? "text-gray-900 text-xs"
                            : "text-gray-500 text-xs"
                        }
                      >
                        {selectedUserPopup?.name || "Select User"}
                      </span>
                      <i className="fas fa-chevron-down text-gray-500 text-xs"></i>
                    </div>

                    {dropdownOpenPopup && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 rounded mt-1 shadow-lg z-50 text-xs">
                        <input
                          type="text"
                          className="w-full border-b border-gray-300 px-3 py-2 focus:outline-none text-xs"
                          placeholder="Search user..."
                          value={searchUserTermPopup}
                          onChange={(e) => {
                            setSearchUserTermPopup(e.target.value);
                            filterUsersPopup();
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                        <ul className="max-h-60 overflow-y-auto text-xs">
                          {filteredUsersPopup.length > 0 ? (
                            filteredUsersPopup.map((user, index) => (
                              <li
                                key={index}
                                className="px-3 py-2 hover:bg-blue-50 cursor-pointer transition-colors text-xs"
                                onClick={() => selectUserPopup(user)}
                              >
                                {user.name}
                              </li>
                            ))
                          ) : (
                            <li className="px-3 py-2 text-gray-500 text-center text-xs">
                              No user found
                            </li>
                          )}
                        </ul>
                      </div>
                    )}
                  </div>
                  {!formData.user_name}
                </div>

                <div className="flex justify-end gap-3 text-xs">
                  <button
                    className="bg-white border-2 border-[#222fb9] text-[#222fb9] px-4 py-2 rounded hover:bg-[#222fb9] hover:text-white transition-colors text-xs"
                    onClick={closeReassignCard}
                  >
                    Cancel
                  </button>
                  <button
                    className="bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-[#1e28a0] transition-colors text-xs"
                    onClick={
                      selectedLeadDetails
                        ? singleReassignSubmit
                        : reassignSubmit
                    }
                  >
                    Submit
                  </button>
                </div>

                {/* Loader for Reassign */}
                {isReassigning && (
                  <div className="absolute inset-0 bg-white bg-opacity-70 flex justify-center items-center rounded-xl">
                    <div className="w-8 h-8 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* View Details Modal */}
          {renderDetailsModal()}

          {/* Add Activity Modal */}
          {showAddActivityModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-xl relative w-full max-w-md shadow-lg text-xs">
                <button
                  className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
                  onClick={() => {
                    setShowAddActivityModal(false);
                    setEditingActivity(null);
                    resetActivityForm();
                  }}
                >
                  &times;
                </button>

                <h3 className="text-lg font-bold mb-4 text-xs">
                  {editingActivity ? "Edit Activity" : "Add New Activity"}
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                      Activity Type
                    </label>
                    <select
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={newActivity.activity_type}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          activity_type: e.target.value,
                        }))
                      }
                    >
                      <option value="Call">Call</option>
                      <option value="Email">Email</option>
                      <option value="Meeting">Meeting</option>
                      <option value="Follow-up">Follow-up</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                      Subject
                    </label>
                    <input
                      type="text"
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={newActivity.subject}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      placeholder="Enter activity subject"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                      Remarks
                    </label>
                    <textarea
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={newActivity.remarks}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          remarks: e.target.value,
                        }))
                      }
                      placeholder="Enter activity remarks"
                      rows="3"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                      Activity Date
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                      value={newActivity.activity_date}
                      onChange={(e) =>
                        setNewActivity((prev) => ({
                          ...prev,
                          activity_date: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                        Status
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                        value={newActivity.status}
                        onChange={(e) =>
                          setNewActivity((prev) => ({
                            ...prev,
                            status: e.target.value,
                          }))
                        }
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">
                        Priority
                      </label>
                      <select
                        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                        value={newActivity.priority}
                        onChange={(e) =>
                          setNewActivity((prev) => ({
                            ...prev,
                            priority: e.target.value,
                          }))
                        }
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 mt-6 text-xs">
                    <button
                      className="bg-white border border-[#222fb9] text-[#222fb9] px-4 py-2 rounded hover:bg-gray-50 transition-colors text-xs"
                      onClick={() => {
                        setShowAddActivityModal(false);
                        setEditingActivity(null);
                        resetActivityForm();
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      className="bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-[#1b26a0] transition-colors text-xs"
                      onClick={
                        editingActivity
                          ? () => handleUpdateActivity(editingActivity.id)
                          : handleCreateActivity
                      }
                    >
                      {editingActivity ? "Update" : "Create"} Activity
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto border border-gray-200 rounded-lg text-xs">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 text-xs">
                <tr className="border-b border-gray-200 text-xs">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Sr No
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Enquiry Name
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Mobile No.
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Enquiry Owner
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Enquiry Source
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    PMI
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Created On
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Age
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {allLead.leads?.length === 0 ? (
                  <tr>
                    <td
                      colSpan="10"
                      className="text-center py-8 text-gray-500 text-xs"
                    >
                      {isLoading ? (
                        <div className="flex justify-center items-center text-xs">
                          <div className="w-6 h-6 border-2 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mr-2"></div>
                          Loading...
                        </div>
                      ) : (
                        "No Enquiry Found"
                      )}
                    </td>
                  </tr>
                ) : (
                  allLead.leads?.map((data, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors text-xs"
                    >
                      <td className="py-3 px-4 text-xs">
                        <div className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={data.selected || false}
                            onChange={() => toggleLeadSelection(i)}
                            className="w-4 h-4 text-[#222fb9] focus:ring-[#222fb9]"
                          />
                          {(pageNumber - 1) * pageLimit + i + 1}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.lead_name || "-"}
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.mobile || "-"}
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.lead_owner || "-"}
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.lead_source || "-"}
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.PMI || data.vehicle_name || "-"}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                            data.status
                          )}`}
                        >
                          {data.status || "-"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {formatDateOnly(data.created_at)}
                      </td>
                      <td className="py-3 px-4 text-gray-800 text-xs">
                        {data.lead_age ? `${data.lead_age} day(s)` : "-"}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="relative inline-block text-left group text-xs">
                          <button className="p-1 rounded hover:bg-gray-200 transition-colors text-xs">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                              className="text-gray-600"
                            >
                              <circle cx="5" cy="12" r="2"></circle>
                              <circle cx="12" cy="12" r="2"></circle>
                              <circle cx="19" cy="12" r="2"></circle>
                            </svg>
                          </button>
                          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 text-xs">
                            {data.status === "Lost" && (
                              <button
                                className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
                                onClick={() => handleLeadOpen(data)}
                              >
                                Lead Open
                              </button>
                            )}
                            <button
                              className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
                              onClick={() => handleViewDetails(data)}
                            >
                              View Details
                            </button>
                            <button
                              className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
                              onClick={() => handleSingleReassign(data)}
                            >
                              Reassign
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination and Export Current Page */}
          <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4 text-xs">
            <button
              className="bg-[#222fb9] text-white px-3 py-2 rounded cursor-pointer hover:bg-[#222fb9] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs flex items-center gap-2"
              onClick={exportToCSV}
              disabled={isExporting || totalRecords === 0}
            >
              {isExporting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <i className="fas fa-download"></i>
                  Export All ({totalRecords})
                </>
              )}
            </button>

            <div className="text-xs text-gray-600">
              Showing {showingFrom} to {showingTo} of {totalRecords} entries
            </div>

            <div className="flex gap-1 flex-wrap justify-center text-xs">
              <button
                className={`px-3 py-2 border rounded text-xs ${
                  pageNumber === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors"
                }`}
                onClick={() => goToPage(pageNumber - 1)}
                disabled={pageNumber === 1}
              >
                Previous
              </button>

              {getPaginationRange().map((page, index) => (
                <button
                  key={index}
                  className={`px-3 py-2 border rounded text-xs ${
                    pageNumber === page
                      ? "bg-[#222fb9] text-white border-[#222fb9]"
                      : page === "..."
                      ? "bg-gray-100 text-gray-400 cursor-default"
                      : "border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors"
                  }`}
                  onClick={() => typeof page === "number" && goToPage(page)}
                  disabled={page === "..."}
                >
                  {page}
                </button>
              ))}

              <button
                className={`px-3 py-2 border rounded text-xs ${
                  pageNumber === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "border-gray-300 text-gray-700 hover:bg-[#222fb9] hover:text-white hover:border-[#222fb9] transition-colors"
                }`}
                onClick={() => goToPage(pageNumber + 1)}
                disabled={pageNumber === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Full page loader for reset */}
        {isResetting && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center text-xs">
              <div className="w-12 h-12 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-700 text-xs">Resetting...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MainEnquiriesResign;
