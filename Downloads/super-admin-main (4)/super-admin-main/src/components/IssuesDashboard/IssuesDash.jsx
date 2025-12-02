// components/IssuesDashboard.js
import React, { useState, useEffect, useCallback } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import KPISection from "./KPISection";
import FiltersSection from "./FiltersSection";
import TableSection from "./TableSection";
import PaginationSection from "./PaginationSection";
import EditModal from "./EditModal";

const IssuesDash = () => {
  // ✅ ADDED: Network status state
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // State management
  const [rawData, setRawData] = useState([]);
  const [currentView, setCurrentView] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    q: "",
    category: "",
    dealer: "",
    status: "",
    priority: "",
    type: "",
    assignee: "",
    from: "",
    to: "",
  });
  const [pagination, setPagination] = useState({
    pageSize: 10,
    currentPage: 1,
    sortKey: "date_reported",
    sortDir: "desc",
  });
  const [editModal, setEditModal] = useState({
    isOpen: false,
    currentTicketId: null,
    formData: {
      status: "",
      assigned_to: "",
      priority: "",
      type: "",
      resolution: "",
    },
  });

  // ✅ ADDED: Network detection effect
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("🌐 Internet connection restored!");
      console.log("🌐 Internet connection restored");
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error("📡 Please check your internet connection!");
      console.log("❌ No internet connection");
    };

    // ✅ ADD THIS: Check initial network status when component loads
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

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const res = await fetch(
          "https://dev.smartassistapp.in/api/global/issues/all",
          {
            signal: controller.signal,
          }
        );

        clearTimeout(timeoutId);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }

        const json = await res.json();
        let data = json.data || [];

        // Add missing fields with defaults
        const processedData = data.map((item) => ({
          ...item,
          assigned_to: item.assigned_to || "",
          priority: item.priority || "Medium",
          type: item.type || "Bug",
          resolution:
            item.resolution ||
            (item.status === "closed"
              ? "Resolved (no details provided)"
              : "Pending resolution"),
          dealer_name: item.dealer_name || "Unknown Dealer",
          dealer_code: item.dealer_code || "",
        }));

        setRawData(processedData);
        setCurrentView(processedData);
      } catch (error) {
        console.error("Error fetching data:", error);
        if (error.name === "AbortError") {
          setError("Request timeout. Please try again.");
        } else {
          setError(`Failed to load data: ${error.message}`);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    if (rawData.length === 0) return;

    let filtered = rawData.filter((item) => {
      const searchText = [
        item.subject || "",
        item.description || "",
        item.dealer_name || "",
        item.resolution || "",
      ]
        .join(" ")
        .toLowerCase();

      if (filters.q && !searchText.includes(filters.q.toLowerCase()))
        return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.dealer && item.dealer_name !== filters.dealer) return false;
      if (filters.status && item.status !== filters.status) return false;
      if (filters.priority && item.priority !== filters.priority) return false;
      if (filters.type && item.type !== filters.type) return false;
      if (filters.assignee && item.assigned_to !== filters.assignee)
        return false;
      if (filters.from && item.date_reported < filters.from) return false;
      if (filters.to && item.date_reported > filters.to) return false;

      return true;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      const aVal = a[pagination.sortKey] || "";
      const bVal = b[pagination.sortKey] || "";
      const direction = pagination.sortDir === "asc" ? 1 : -1;

      if (pagination.sortKey === "date_reported") {
        return (new Date(aVal) - new Date(bVal)) * direction;
      }

      return aVal.toString().localeCompare(bVal.toString()) * direction;
    });

    setCurrentView(filtered);
  }, [rawData, filters, pagination.sortKey, pagination.sortDir]);

  // Handle filter changes
  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  // Reset all filters
  const resetFilters = useCallback(() => {
    setFilters({
      q: "",
      category: "",
      dealer: "",
      status: "",
      priority: "",
      type: "",
      assignee: "",
      from: "",
      to: "",
    });
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, []);

  // Handle sort
  const handleSort = useCallback((key) => {
    setPagination((prev) => ({
      ...prev,
      sortKey: key,
      sortDir:
        prev.sortKey === key
          ? prev.sortDir === "asc"
            ? "desc"
            : "asc"
          : "asc",
    }));
  }, []);

  // Pagination functions
  const getPaginatedData = useCallback(() => {
    const start = (pagination.currentPage - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return currentView.slice(start, end);
  }, [currentView, pagination.currentPage, pagination.pageSize]);

  const totalPages = Math.ceil(currentView.length / pagination.pageSize);

  const goToPage = useCallback((page) => {
    setPagination((prev) => ({ ...prev, currentPage: page }));
  }, []);

  // Edit modal functions
  const openEditModal = useCallback(
    (ticketId) => {
      const item = rawData.find((x) => x.ticket_id === ticketId);
      if (item) {
        setEditModal({
          isOpen: true,
          currentTicketId: ticketId,
          formData: {
            status: item.status || "",
            assigned_to: item.assigned_to || "",
            priority: item.priority || "Medium",
            type: item.type || "Bug",
            resolution: item.resolution || "",
          },
        });
      }
    },
    [rawData]
  );

  const closeEditModal = useCallback(() => {
    setEditModal({
      isOpen: false,
      currentTicketId: null,
      formData: {
        status: "",
        assigned_to: "",
        priority: "",
        type: "",
        resolution: "",
      },
    });
  }, []);

  const handleEditFormChange = useCallback((field, value) => {
    setEditModal((prev) => ({
      ...prev,
      formData: { ...prev.formData, [field]: value },
    }));
  }, []);

  const handleEditSubmit = async (e) => {
    e.preventDefault();

    if (!editModal.currentTicketId) return;

    const payload = {
      status: editModal.formData.status,
      assigned_to: editModal.formData.assigned_to || null,
      priority: editModal.formData.priority,
      type: editModal.formData.type,
      resolution: editModal.formData.resolution || "",
    };

    try {
      const response = await fetch(
        `https://dev.smartassistapp.in/api/global/update-issue/${editModal.currentTicketId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Failed to update issue");

      // Update local data
      setRawData((prev) =>
        prev.map((item) =>
          item.ticket_id === editModal.currentTicketId
            ? { ...item, ...payload }
            : item
        )
      );

      closeEditModal();
    } catch (error) {
      console.error("Error updating issue:", error);
      alert("Error updating issue. Please try again.");
    }
  };

  // Export CSV
  const exportCSV = useCallback(() => {
    if (!currentView.length) {
      alert("No data to export");
      return;
    }

    const header = [
      "Issue #",
      "Date",
      "Time",
      "Dealer",
      "Dealer Code",
      "Category",
      "Priority",
      "Type",
      "Status",
      "Assigned To",
      "Subject",
      "Description",
      "Resolution",
      "Reporter",
    ];

    const csv = [
      header.join(","),
      ...currentView.map((r) =>
        [
          r.issue_no,
          r.date_reported,
          r.time_reported || "",
          r.dealer_name,
          r.dealer_code || "",
          r.category,
          r.priority || "Medium",
          r.type || "Bug",
          r.status,
          r.assigned_to || "",
          `"${(r.subject || "").replace(/"/g, '""')}"`,
          `"${(r.description || "").replace(/"/g, '""')}"`,
          `"${(r.resolution || "").replace(/"/g, '""')}"`,
          r.reported_by,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart_assist_issues_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [currentView]);

  // ✅ REMOVED: Full-page offline UI - Now only shows toast notification

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        {/* <ToastContainer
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
        /> */}
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin mr-4"></div>
          <span className="text-gray-600">Loading data... Please wait</span>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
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
        <div className="text-center max-w-md">
          <div className="text-red-600 text-lg mb-4">Error loading data</div>
          <div className="text-gray-600 mb-4 text-sm">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-white-900 text-white-900 dark:white-white p-0 m-0">
      {/* ✅ ADDED: ToastContainer for notifications */}
      {/* <ToastContainer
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
      /> */}

      <KPISection currentView={currentView} className="m-0 p-0" />

      <FiltersSection
        filters={filters}
        handleFilterChange={handleFilterChange}
        resetFilters={resetFilters}
        exportCSV={exportCSV}
        rawData={rawData}
        pagination={pagination}
        setPagination={setPagination}
        className="m-0 p-0"
      />

      <TableSection
        currentView={currentView}
        pagination={pagination}
        getPaginatedData={getPaginatedData}
        handleSort={handleSort}
        openEditModal={openEditModal}
        className="m-0 p-0"
      />

      <PaginationSection
        currentView={currentView}
        pagination={pagination}
        totalPages={totalPages}
        goToPage={goToPage}
        className="m-0 p-0"
      />

      <EditModal
        editModal={editModal}
        closeEditModal={closeEditModal}
        handleEditFormChange={handleEditFormChange}
        handleEditSubmit={handleEditSubmit}
        rawData={rawData}
      />
    </div>
  );
};

export default IssuesDash;
