import React, { useState, useEffect, useMemo, useRef } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const MainSetTarget = ({ onLogout }) => {
  // Network Status State
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Add a ref to track the last toast time to prevent duplicates
  const lastToastTimeRef = useRef(0);

  // State Management
  const [isLoading, setIsLoading] = useState(true);
  const [targetList, setTargetList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRange, setSelectedRange] = useState("MTD");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    enquiries: "",
    testDrives: "",
    orders: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [formTouched, setFormTouched] = useState({});

  // Get token from localStorage
  const getAuthToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("access_token")
    );
  };

  const navigate = useNavigate();

  // ==================== NETWORK STATUS MONITORING ====================

  useEffect(() => {
    const handleOnline = () => {
      console.log("✅ Internet connection restored");
      setIsOnline(true);
      toast.success("🌐 Internet connection restored!");
    };

    const handleOffline = () => {
      console.log("❌ Internet connection lost");
      setIsOnline(false);
      // Only show toast if we were previously online
      if (isOnline) {
        const now = Date.now();
        if (now - lastToastTimeRef.current > 3000) {
          toast.error("📡 Please check your internet connection!");
          lastToastTimeRef.current = now;
        }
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

  // Check internet connection before API calls - UPDATED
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
    const token = getAuthToken();

    // If no token, redirect to login
    if (!token) {
      toast.warning("Please login first!");
      navigate("/login");
    }
  }, [navigate]);

  // Fetch data on component mount and when range changes
  useEffect(() => {
    fetchTargetData();
  }, [selectedRange]);

  const fetchTargetData = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const token = getAuthToken();

      if (!token) {
        console.error("No token found");
        toast.warning("Please login first!");
        setIsLoading(false);
        return;
      }

      const apiUrl =
        selectedRange && selectedRange !== "ALL"
          ? `https://dev.smartassistapp.in/api/dealer/targets/all?range=${selectedRange}`
          : `https://dev.smartassistapp.in/api/dealer/targets/all`;

      const response = await fetch(apiUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const res = await response.json();
      console.log("API Response:", res);

      if (Array.isArray(res.data)) {
        // Map data same as Angular
        const mappedData = res.data.map((entry) => {
          let targetInstance = {};

          if (Array.isArray(entry.targets) && entry.targets.length > 0) {
            const lastTarget = entry.targets[entry.targets.length - 1];
            targetInstance = {
              enquiries: lastTarget.enquiries || 0,
              testDrives: lastTarget.testDrives || 0,
              orders: lastTarget.orders || 0,
              original: {
                enquiries: lastTarget.enquiries || 0,
                testDrives: lastTarget.testDrives || 0,
                orders: lastTarget.orders || 0,
              },
            };
          } else {
            targetInstance = {
              enquiries: 0,
              testDrives: 0,
              orders: 0,
              original: { enquiries: 0, testDrives: 0, orders: 0 },
            };
          }

          return {
            user: entry.user,
            target: targetInstance,
          };
        });

        console.table(
          mappedData.map((item) => ({
            name: item.user?.name || item.user?.fname || "N/A",
            email: item.user?.email || "N/A",
            enquiries: item.target?.enquiries,
            testDrives: item.target?.testDrives,
            orders: item.target?.orders,
          }))
        );

        setTargetList(mappedData);
      } else {
        setTargetList([]);
        console.warn("No target data found");
      }
    } catch (error) {
      console.error("Error fetching target data:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        // Don't show duplicate toast - already shown in checkInternetConnection
        console.log("Network error - toast already shown");
      } else {
        // Only show toast for non-network errors
        toast.error(error.message || "Failed to fetch targets");
      }

      setTargetList([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtered data based on search
  const filteredTeam = useMemo(() => {
    if (!searchTerm) return targetList;

    const term = searchTerm.toLowerCase().trim();
    return targetList.filter((entry) => {
      const name = entry.user?.name?.toLowerCase() || "";
      const fname = entry.user?.fname?.toLowerCase() || "";
      const lname = entry.user?.lname?.toLowerCase() || "";
      const email = entry.user?.email?.toLowerCase() || "";

      return (
        (entry.target?.enquiries?.toString() || "").includes(term) ||
        (entry.target?.testDrives?.toString() || "").includes(term) ||
        (entry.target?.orders?.toString() || "").includes(term) ||
        name.includes(term) ||
        fname.includes(term) ||
        lname.includes(term) ||
        email.includes(term)
      );
    });
  }, [targetList, searchTerm]);

  // Paginated data
  const paginatedTarget = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTeam.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTeam, currentPage, itemsPerPage]);

  // Total pages
  const totalPages = Math.ceil(filteredTeam.length / itemsPerPage);

  // Visible page numbers
  const visiblePages = useMemo(() => {
    const pages = [];
    const groupSize = 3;
    const startGroup =
      Math.floor((currentPage - 1) / groupSize) * groupSize + 1;
    const endGroup = Math.min(startGroup + groupSize - 1, totalPages);

    for (let i = startGroup; i <= endGroup; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage, totalPages]);

  // Check if any changes were made
  const hasAnyChanges = () => {
    return targetList.some(
      (entry) =>
        entry.target.enquiries !== entry.target.original?.enquiries ||
        entry.target.testDrives !== entry.target.original?.testDrives ||
        entry.target.orders !== entry.target.original?.orders
    );
  };

  // Handlers
  const handleInputChange = (index, field, value) => {
    const newTargetList = [...targetList];
    const globalIndex = (currentPage - 1) * itemsPerPage + index;

    // Limit to 6 digits and convert to number
    let numValue = value.toString().slice(0, 6);
    numValue = numValue === "" ? 0 : parseInt(numValue, 10);

    newTargetList[globalIndex].target[field] = numValue;
    setTargetList(newTargetList);
  };

  const limitDigits = (e) => {
    const value = e.target.value;
    if (value.length > 6) {
      e.target.value = value.slice(0, 6);
    }
  };

  const onItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const onSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const onSelectRange = (range) => {
    setSelectedRange(range);
    setCurrentPage(1);
  };

  const goToPage = (page) => {
    setCurrentPage(page);
  };

  const previousPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  // Update all targets
  const onEditAll = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    const updatedTargets = targetList
      .filter(
        (item) =>
          item.target.enquiries !== item.target.original?.enquiries ||
          item.target.testDrives !== item.target.original?.testDrives ||
          item.target.orders !== item.target.original?.orders
      )
      .map((item) => ({
        user_id: item.user.user_id,
        enquiries: item.target.enquiries,
        testDrives: item.target.testDrives,
        orders: item.target.orders,
      }));

    if (updatedTargets.length === 0) {
      toast.info("No changes to update");
      return;
    }

    try {
      const token = getAuthToken();
      const apiUrl = `https://dev.smartassistapp.in/api/dealer/targets/new?range=${selectedRange}`;

      const response = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedTargets),
      });

      if (!response.ok) {
        throw new Error("Failed to update targets");
      }

      const result = await response.json();
      toast.success("Targets updated successfully!");

      // Update original values
      targetList.forEach((item) => {
        item.target.original = {
          enquiries: item.target.enquiries,
          testDrives: item.target.testDrives,
          orders: item.target.orders,
        };
      });
      setTargetList([...targetList]);
    } catch (error) {
      console.error("Error updating targets:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        // Don't show duplicate toast - already shown in checkInternetConnection
        console.log("Network error - toast already shown");
      } else {
        toast.error(error.message || "Failed to update targets");
      }
    }
  };

  // Modal handlers
  const openModal = () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    setIsModalOpen(true);
    setIsEditMode(false);
    setFormData({ enquiries: "", testDrives: "", orders: "" });
    setFormTouched({});
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setFormData({ enquiries: "", testDrives: "", orders: "" });
    setFormTouched({});
    setFormErrors({});
  };

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormTouched((prev) => ({ ...prev, [field]: true }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.enquiries) errors.enquiries = "Enquiries is required";
    if (!formData.testDrives) errors.testDrives = "Test drives is required";
    if (!formData.orders) errors.orders = "Order is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSave = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    if (!validateForm()) return;

    try {
      const token = getAuthToken();
      const response = await fetch(
        "https://dev.smartassistapp.in/api/dealer/targets",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create target");
      }

      toast.success("Target created successfully!");
      closeModal();
      fetchTargetData();
    } catch (error) {
      console.error("Error saving target:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        // Don't show duplicate toast - already shown in checkInternetConnection
        console.log("Network error - toast already shown");
      } else {
        toast.error(error.message || "Failed to create target");
      }
    }
  };

  const onUpdate = async () => {
    // Check internet connection first
    if (!checkInternetConnection()) {
      return;
    }

    if (!validateForm()) return;

    try {
      const token = getAuthToken();
      const response = await fetch(
        "https://dev.smartassistapp.in/api/dealer/targets",
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update target");
      }

      toast.success("Target updated successfully!");
      closeModal();
      fetchTargetData();
    } catch (error) {
      console.error("Error updating target:", error);

      // Check if error is due to network failure
      if (
        error.message?.includes("Network Error") ||
        error.message?.includes("Failed to fetch")
      ) {
        // Don't show duplicate toast - already shown in checkInternetConnection
        console.log("Network error - toast already shown");
      } else {
        toast.error(error.message || "Failed to update target");
      }
    }
  };

  return (
    <div className="container-fluid min-h-screen bg-gray-50">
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

        {/* Main Card */}
        <div className="bg-white rounded-xl shadow-sm p-2 mb-2">
          <div className="mb-2">
            {/* Controls Row */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-2">
              {/* Left: Records per page */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-gray-700">
                  Records per page:
                </label>
                <select
                  className="w-20 h-8 rounded-lg border border-gray-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent"
                  value={itemsPerPage}
                  onChange={onItemsPerPageChange}
                >
                  <option value="10">10</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>

              {/* Right: Filters + Search + Update */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                {/* Filter buttons */}
                <div className="bg-white p-0.5 rounded-lg border border-gray-300 inline-flex gap-1">
                  <button
                    type="button"
                    className={`px-5 py-2 rounded-md text-xs font-medium transition-colors duration-200 ${
                      selectedRange === "MTD"
                        ? "bg-[#222fb9] text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    onClick={() => onSelectRange("MTD")}
                  >
                    MTD
                  </button>
                  <button
                    type="button"
                    className={`px-5 py-2 rounded-md text-xs font-medium transition-colors duration-200 ${
                      selectedRange === "QTD"
                        ? "bg-[#222fb9] text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    onClick={() => onSelectRange("QTD")}
                  >
                    QTD
                  </button>
                  <button
                    type="button"
                    className={`px-5 py-2 rounded-md text-xs font-medium transition-colors duration-200 ${
                      selectedRange === "YTD"
                        ? "bg-[#222fb9] text-white"
                        : "text-gray-600 hover:bg-gray-100"
                    }`}
                    onClick={() => onSelectRange("YTD")}
                  >
                    YTD
                  </button>
                </div>

                {/* Search */}
                <input
                  type="text"
                  className=" sm:max-w-xs h-8 rounded-full border border-gray-300 px-4 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={onSearchChange}
                />

                {/* Update button */}
                <button
                  className="h-8 px-5 rounded-lg text-xs font-medium text-white bg-[#222fb9] hover:bg-[#1a2580] disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                  disabled={!hasAnyChanges() || targetList.length === 0}
                  onClick={onEditAll}
                >
                  Update
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Sr No
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Email
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Enquiries
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Unique Test Drives
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">
                      Orders
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {/* Loading State */}
                  {isLoading && (
                    <tr>
                      <td colSpan="6" className="py-5 px-4 text-center text-xs">
                        Loading...
                      </td>
                    </tr>
                  )}

                  {/* No Data State */}
                  {!isLoading && paginatedTarget.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-5 px-4 text-center text-gray-500 text-xs"
                      >
                        No target found
                      </td>
                    </tr>
                  )}

                  {/* Data Rows */}
                  {!isLoading &&
                    paginatedTarget.map((target, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-100 hover:bg-gray-50"
                      >
                        <td className="py-2 px-4 text-xs">
                          {(currentPage - 1) * itemsPerPage + i + 1}
                        </td>
                        <td className="py-2 px-4 text-xs">
                          {target.user?.name ||
                            `${target.user?.fname || ""} ${
                              target.user?.lname || ""
                            }`.trim() ||
                            "N/A"}
                        </td>
                        <td className="py-2 px-4 text-xs">
                          {target.user?.email || "N/A"}
                        </td>
                        <td className="py-2 px-4">
                          <input
                            type="number"
                            className="w-full h-8 rounded-xl border border-gray-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent"
                            value={
                              target.target.enquiries === 0
                                ? ""
                                : target.target.enquiries
                            }
                            onChange={(e) =>
                              handleInputChange(i, "enquiries", e.target.value)
                            }
                            onInput={limitDigits}
                            max="999999"
                            min="0"
                            placeholder="0"
                          />
                        </td>
                        <td className="py-2 px-4">
                          <input
                            type="number"
                            className="w-full h-8 rounded-xl border border-gray-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent"
                            value={
                              target.target.testDrives === 0
                                ? ""
                                : target.target.testDrives
                            }
                            onChange={(e) =>
                              handleInputChange(i, "testDrives", e.target.value)
                            }
                            onInput={limitDigits}
                            max="999999"
                            min="0"
                            placeholder="0"
                          />
                        </td>
                        <td className="py-2 px-4">
                          <input
                            type="number"
                            className="w-full h-8 rounded-xl border border-gray-300 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent"
                            value={
                              target.target.orders === 0
                                ? ""
                                : target.target.orders
                            }
                            onChange={(e) =>
                              handleInputChange(i, "orders", e.target.value)
                            }
                            onInput={limitDigits}
                            max="999999"
                            min="0"
                            placeholder="0"
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-4">
              {/* Left: Info */}
              <div className="text-xs text-gray-600">
                {filteredTeam.length > 0 ? (
                  <>
                    Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                    {Math.min(currentPage * itemsPerPage, filteredTeam.length)}{" "}
                    of {filteredTeam.length} entries
                  </>
                ) : (
                  "Showing 0 entries"
                )}
              </div>

              {/* Right: Pagination */}
              <div className="flex items-center gap-2">
                <nav>
                  <ul className="flex items-center gap-1">
                    <li>
                      <button
                        className={`px-3 py-2 rounded text-xs font-medium ${
                          currentPage === 1
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-700 hover:bg-gray-100 cursor-pointer"
                        }`}
                        onClick={previousPage}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </button>
                    </li>

                    {visiblePages.map((page) => (
                      <li key={page}>
                        <button
                          className={`px-3 py-2 rounded text-xs font-medium ${
                            page === currentPage
                              ? "bg-[#222fb9] text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          }`}
                          onClick={() => goToPage(page)}
                        >
                          {page}
                        </button>
                      </li>
                    ))}

                    <li>
                      <button
                        className={`px-3 py-2 rounded text-xs font-medium ${
                          currentPage === totalPages
                            ? "text-gray-400 cursor-not-allowed"
                            : "text-gray-700 hover:bg-gray-100 cursor-pointer"
                        }`}
                        onClick={nextPage}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h5 className="text-lg font-semibold text-center w-full">
                Add New Target
              </h5>
              <button
                type="button"
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                onClick={closeModal}
              >
                &times;
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Enquiries */}
                <div className="space-y-2">
                  <label
                    htmlFor="enquiries"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Enquiries <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="enquiries"
                    className={`w-full h-12 rounded-lg border px-4 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent ${
                      formTouched.enquiries && formErrors.enquiries
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    type="number"
                    value={formData.enquiries}
                    onChange={(e) =>
                      handleFormChange("enquiries", e.target.value)
                    }
                    placeholder="Enquiries"
                  />
                  {formTouched.enquiries && formErrors.enquiries && (
                    <div className="text-red-500 text-xs">
                      {formErrors.enquiries}
                    </div>
                  )}
                </div>

                {/* Test Drives */}
                <div className="space-y-2">
                  <label
                    htmlFor="testDrives"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Test Drives <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="testDrives"
                    className={`w-full h-12 rounded-lg border px-4 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent ${
                      formTouched.testDrives && formErrors.testDrives
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    type="number"
                    value={formData.testDrives}
                    onChange={(e) =>
                      handleFormChange("testDrives", e.target.value)
                    }
                    placeholder="Test Drives"
                  />
                  {formTouched.testDrives && formErrors.testDrives && (
                    <div className="text-red-500 text-xs">
                      {formErrors.testDrives}
                    </div>
                  )}
                </div>

                {/* Orders */}
                <div className="space-y-2">
                  <label
                    htmlFor="orders"
                    className="block text-xs font-medium text-gray-700"
                  >
                    Orders <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="orders"
                    className={`w-full h-12 rounded-lg border px-4 text-xs focus:outline-none focus:ring-2 focus:ring-[#222fb9] focus:border-transparent ${
                      formTouched.orders && formErrors.orders
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                    type="number"
                    value={formData.orders}
                    onChange={(e) => handleFormChange("orders", e.target.value)}
                    placeholder="Orders"
                  />
                  {formTouched.orders && formErrors.orders && (
                    <div className="text-red-500 text-xs">
                      {formErrors.orders}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              {isEditMode ? (
                <button
                  type="button"
                  className="px-4 py-2 text-[#222fb9] border border-[#222fb9] rounded-lg hover:bg-[#222fb9] hover:text-white transition-colors duration-200 text-xs"
                  onClick={onUpdate}
                >
                  Edit
                </button>
              ) : (
                <button
                  type="button"
                  className="px-4 py-2 text-[#222fb9] border border-[#222fb9] rounded-lg hover:bg-[#222fb9] hover:text-white transition-colors duration-200 text-xs"
                  onClick={onSave}
                >
                  Save
                </button>
              )}
              <button
                type="button"
                className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition-colors duration-200 text-xs"
                onClick={closeModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MainSetTarget;
