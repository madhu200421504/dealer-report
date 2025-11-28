// import { useNavigate } from 'react-router-dom';
// import { enquiryService, authService } from '../../services/enquiryService';
// import { useState, useRef, useEffect, useCallback } from 'react';

// // Import components
// import ErrorMessage from './components/ErrorMassage';
// import Breadcrumb from './components/Breadcrumb';
// import FiltersSection from './components/FiltersSection';
// import ExportModal from './components/ExportModal';
// import DateFilterPopup from './components/DateFilterPopup';
// import ReassignPopup from './components/ReassignPopup';
// import LeadDetailsModal from './components/LeadDetailsModal';
// import ActivityModal from './components/ActivityModal';
// import LeadsTable from './components/LeadsTable';
// import Pagination from './components/Pagination';




// const MainEnquiriesResign = () => {
//   const navigate = useNavigate();
  
//   // State Management
//   const [allLead, setAllLead] = useState({ leads: [], pagination: {} });
//   const [allUser, setAllUser] = useState([]);
//   const [isReassignCardOpen, setIsReassignCardOpen] = useState(false);
//   const [showDatePopup, setShowDatePopup] = useState(false);
//   const [isDateLoading, setIsDateLoading] = useState(false);
//   const [isResetting, setIsResetting] = useState(false);
//   const [isExporting, setIsExporting] = useState(false);
//   const [exportProgress, setExportProgress] = useState(0);
//   const [exportStatus, setExportStatus] = useState('');
//   const [dropdownOpenPopup, setDropdownOpenPopup] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [isLoadingDropdowns, setIsLoadingDropdowns] = useState(false);
//   const [error, setError] = useState('');
  
//   // View Details Modal States
//   const [showDetailsModal, setShowDetailsModal] = useState(false);
//   const [selectedLeadDetails, setSelectedLeadDetails] = useState(null);
//   const [activeTab, setActiveTab] = useState('profile');
  
//   // Activity States
//   const [leadActivities, setLeadActivities] = useState({
//     upcoming: [],
//     completed: [],
//     overdue: []
//   });
//   const [isLoadingActivities, setIsLoadingActivities] = useState(false);
//   const [showAddActivityModal, setShowAddActivityModal] = useState(false);
//   const [editingActivity, setEditingActivity] = useState(null);
//   const [newActivity, setNewActivity] = useState({
//     activity_type: 'Call',
//     subject: '',
//     remarks: '',
//     activity_date: new Date().toISOString().split('T')[0],
//     status: 'Scheduled',
//     priority: 'Medium'
//   });

//   // Filter States
//   const [pageNumber, setPageNumber] = useState(1);
//   const [pageLimit, setPageLimit] = useState(10);
//   const [search, setSearch] = useState('');
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [totalPages, setTotalPages] = useState(1);
  
//   // Filter Dropdown Data
//   const [leadSourceList, setLeadSourceList] = useState([]);
//   const [leadOwnerList, setLeadOwnerList] = useState([]);
//   const [statusList, setStatusList] = useState([]);
//   const [vehicleNameList, setVehicleNameList] = useState([]);
  
//   // Selected Filters
//   const [selectedLeadSource, setSelectedLeadSource] = useState('');
//   const [selectedLeadOwner, setSelectedLeadOwner] = useState('');
//   const [selectedStatus, setSelectedStatus] = useState('');
//   const [selectedVehicleName, setSelectedVehicleName] = useState('');
  
//   // Date Filter
//   const [startDate, setStartDate] = useState('');
//   const [endDate, setEndDate] = useState('');
//   const [selectedDateRangeMsg, setSelectedDateRangeMsg] = useState('');
  
//   // User Selection
//   const [selectedUserPopup, setSelectedUserPopup] = useState(null);
//   const [searchUserTermPopup, setSearchUserTermPopup] = useState('');
//   const [filteredUsersPopup, setFilteredUsersPopup] = useState([]);

//   const popupDropdownRef = useRef(null);

//   // Authentication Check
//   useEffect(() => {
//     const checkAuthentication = () => {
//       if (!authService.isAuthenticated()) {
//         setError('Please login to access this page');
//         setTimeout(() => navigate('/login'), 2000);
//         return false;
//       }
//       return true;
//     };

//     if (checkAuthentication()) {
//       initializeData();
//     }
//   }, [navigate]);

//   // Fetch leads when filters change
//   useEffect(() => {
//     if (authService.isAuthenticated()) {
//       fetchLeads();
//     }
//   }, [pageNumber, pageLimit, selectedLeadSource, selectedLeadOwner, selectedStatus, selectedVehicleName, search]);

//   // Close dropdown when clicking outside
//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (dropdownOpenPopup && popupDropdownRef.current && !popupDropdownRef.current.contains(event.target)) {
//         setDropdownOpenPopup(false);
//       }
//     };
    
//     document.addEventListener('click', handleClickOutside);
//     return () => document.removeEventListener('click', handleClickOutside);
//   }, [dropdownOpenPopup]);

//   // Handle tab changes in details modal
//   useEffect(() => {
//     if (showDetailsModal && selectedLeadDetails && ['upcoming', 'completed', 'overdue'].includes(activeTab)) {
//       fetchLeadActivities(selectedLeadDetails.lead_id);
//     }
//   }, [activeTab, showDetailsModal, selectedLeadDetails]);

//   // Data initialization and API functions remain the same...
//   const initializeData = async () => {
//     try {
//       await Promise.all([fetchDropdownData(), getUser()]);
//       await fetchLeads();
//     } catch (error) {
//       console.error('❌ Error initializing data:', error);
//       setError('Failed to initialize data. Please refresh the page.');
//     }
//   };

//   const fetchDropdownData = async () => { /* ... same as original ... */ };
//   const getUser = async () => { /* ... same as original ... */ };
//   const fetchLeads = async () => { /* ... same as original ... */ };
//   const fetchLeadActivities = async (leadId) => { /* ... same as original ... */ };
//   const handleCreateActivity = async () => { /* ... same as original ... */ };
//   const handleUpdateActivity = async (activityId) => { /* ... same as original ... */ };
//   const handleDeleteActivity = async (activityId) => { /* ... same as original ... */ };
//   const resetActivityForm = () => { /* ... same as original ... */ };

//   // Filter & Pagination functions remain the same...
//   const onLimitChange = (e) => { /* ... same as original ... */ };
//   const handleSearchInput = (e) => { /* ... same as original ... */ };
//   const handleSearchKeyPress = (e) => { /* ... same as original ... */ };
//   const goToPage = (page) => { /* ... same as original ... */ };
//   const getPaginationRange = () => { /* ... same as original ... */ };

//   // View Details handlers remain the same...
//   const handleViewDetails = async (lead) => { /* ... same as original ... */ };
//   const handleSingleReassign = (lead) => { /* ... same as original ... */ };
//   const handleLeadOpen = async (lead) => { /* ... same as original ... */ };

//   // Reassign functions remain the same...
//   const openReassignCard = () => { /* ... same as original ... */ };
//   const closeReassignCard = () => { /* ... same as original ... */ };
//   const toggleDropdownPopup = () => { /* ... same as original ... */ };
//   const filterUsersPopup = () => { /* ... same as original ... */ };
//   const selectUserPopup = (user) => { /* ... same as original ... */ };
//   const reassignSubmit = async () => { /* ... same as original ... */ };
//   const singleReassignSubmit = async () => { /* ... same as original ... */ };

//   // Export functions remain the same...
//   const exportToCSV = async () => { /* ... same as original ... */ };
//   const exportCurrentPageToCSV = async () => { /* ... same as original ... */ };

//   // Date filter functions remain the same...
//   const applyDateFilter = async () => { /* ... same as original ... */ };

//   // Utility functions remain the same...
//   const formatDateOnly = (dateString) => { /* ... same as original ... */ };
//   const getStatusColor = (status) => { /* ... same as original ... */ };

//   // Reset functions remain the same...
//   const resetDropdownData = () => { /* ... same as original ... */ };
//   const resetUserData = () => { /* ... same as original ... */ };
//   const resetLeadData = () => { /* ... same as original ... */ };
//   const resetAllFilters = () => { /* ... same as original ... */ };

//   // Error handling remains the same...
//   const handleApiError = (error, context = '') => { /* ... same as original ... */ };

//   // Selection helpers remain the same...
//   const getAnyRowSelected = useCallback(() => { /* ... same as original ... */ });
//   const getIsAllSelected = useCallback(() => { /* ... same as original ... */ });
//   const getSelectedCount = useCallback(() => { /* ... same as original ... */ });
//   const selectAllRows = (event) => { /* ... same as original ... */ };
//   const toggleLeadSelection = (index) => { /* ... same as original ... */ };

//   // Calculation helpers remain the same...
//   const showingFrom = totalRecords === 0 ? 0 : (pageNumber - 1) * pageLimit + 1;
//   const showingTo = Math.min(pageNumber * pageLimit, totalRecords);

//   return (
//     <div className="container-fluid pt-0 text-xs">
//       <div className="content-section active">
//         {/* Error Message */}
//         <ErrorMessage error={error} onClose={() => setError('')} />

//         {/* Breadcrumb */}
//         <Breadcrumb 
//           totalRecords={totalRecords} 
//           selectedDateRangeMsg={selectedDateRangeMsg}
//           onReset={resetAllFilters}
//           isResetting={isResetting}
//         />

//         {/* Main Content Card */}
//         <div className="bg-white p-6 mb-5 shadow-lg rounded-xl border border-gray-200 text-xs">
//           {/* Filters Section */}
//           <FiltersSection
//             pageLimit={pageLimit}
//             onLimitChange={onLimitChange}
//             selectedLeadSource={selectedLeadSource}
//             setSelectedLeadSource={setSelectedLeadSource}
//             selectedLeadOwner={selectedLeadOwner}
//             setSelectedLeadOwner={setSelectedLeadOwner}
//             selectedStatus={selectedStatus}
//             setSelectedStatus={setSelectedStatus}
//             selectedVehicleName={selectedVehicleName}
//             setSelectedVehicleName={setSelectedVehicleName}
//             leadSourceList={leadSourceList}
//             leadOwnerList={leadOwnerList}
//             statusList={statusList}
//             vehicleNameList={vehicleNameList}
//             isLoadingDropdowns={isLoadingDropdowns}
//             search={search}
//             onSearchChange={handleSearchInput}
//             onSearchKeyPress={handleSearchKeyPress}
//             allLead={allLead}
//             getAnyRowSelected={getAnyRowSelected}
//             getIsAllSelected={getIsAllSelected}
//             getSelectedCount={getSelectedCount}
//             onSelectAllRows={selectAllRows}
//             onOpenReassignCard={openReassignCard}
//             onClearSelection={() => {
//               const updatedLeads = allLead.leads.map(lead => ({ ...lead, selected: false }));
//               setAllLead(prev => ({ ...prev, leads: updatedLeads }));
//             }}
//             onExportCurrentPage={exportCurrentPageToCSV}
//             isExporting={isExporting}
//           />

//           {/* Export Progress Modal */}
//           {isExporting && (
//             <ExportModal 
//               exportProgress={exportProgress}
//               exportStatus={exportStatus}
//             />
//           )}

//           {/* Date Filter Popup */}
//           {showDatePopup && (
//             <DateFilterPopup
//               startDate={startDate}
//               endDate={endDate}
//               onStartDateChange={setStartDate}
//               onEndDateChange={setEndDate}
//               onClose={() => setShowDatePopup(false)}
//               onApply={applyDateFilter}
//               isLoading={isDateLoading}
//             />
//           )}

//           {/* Reassign Popup Card */}
//           {isReassignCardOpen && (
//             <ReassignPopup
//               selectedLeadDetails={selectedLeadDetails}
//               selectedUserPopup={selectedUserPopup}
//               dropdownOpenPopup={dropdownOpenPopup}
//               searchUserTermPopup={searchUserTermPopup}
//               filteredUsersPopup={filteredUsersPopup}
//               popupDropdownRef={popupDropdownRef}
//               onToggleDropdown={toggleDropdownPopup}
//               onSearchUserChange={(e) => {
//                 setSearchUserTermPopup(e.target.value);
//                 filterUsersPopup();
//               }}
//               onSelectUser={selectUserPopup}
//               onClose={closeReassignCard}
//               onSubmit={selectedLeadDetails ? singleReassignSubmit : reassignSubmit}
//               isReassigning={isReassigning}
//             />
//           )}

//           {/* View Details Modal */}
//           {showDetailsModal && selectedLeadDetails && (
//             <LeadDetailsModal
//               selectedLeadDetails={selectedLeadDetails}
//               activeTab={activeTab}
//               onTabChange={setActiveTab}
//               onClose={() => setShowDetailsModal(false)}
//               leadActivities={leadActivities}
//               isLoadingActivities={isLoadingActivities}
//               onAddActivity={() => {
//                 resetActivityForm();
//                 setEditingActivity(null);
//                 setShowAddActivityModal(true);
//               }}
//               selectedUserPopup={selectedUserPopup}
//               dropdownOpenPopup={dropdownOpenPopup}
//               searchUserTermPopup={searchUserTermPopup}
//               filteredUsersPopup={filteredUsersPopup}
//               popupDropdownRef={popupDropdownRef}
//               onToggleDropdown={toggleDropdownPopup}
//               onSearchUserChange={(e) => {
//                 setSearchUserTermPopup(e.target.value);
//                 filterUsersPopup();
//               }}
//               onSelectUser={selectUserPopup}
//               onReassignSubmit={singleReassignSubmit}
//               getStatusColor={getStatusColor}
//               formatDateOnly={formatDateOnly}
//             />
//           )}

//           {/* Add Activity Modal */}
//           {showAddActivityModal && (
//             <ActivityModal
//               editingActivity={editingActivity}
//               newActivity={newActivity}
//               onNewActivityChange={setNewActivity}
//               onClose={() => {
//                 setShowAddActivityModal(false);
//                 setEditingActivity(null);
//                 resetActivityForm();
//               }}
//               onSubmit={editingActivity ? 
//                 () => handleUpdateActivity(editingActivity.id) : 
//                 handleCreateActivity
//               }
//             />
//           )}

//           {/* Table */}
//           <LeadsTable
//             allLead={allLead}
//             isLoading={isLoading}
//             pageNumber={pageNumber}
//             pageLimit={pageLimit}
//             onToggleLeadSelection={toggleLeadSelection}
//             onViewDetails={handleViewDetails}
//             onSingleReassign={handleSingleReassign}
//             onLeadOpen={handleLeadOpen}
//             getStatusColor={getStatusColor}
//             formatDateOnly={formatDateOnly}
//           />

//           {/* Pagination and Export All */}
//           <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4 text-xs">
//             <button 
//               className="bg-[#222fb9] text-white px-3 py-2 rounded cursor-pointer hover:bg-[#222fb9] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-xs flex items-center gap-2"
//               onClick={exportToCSV}
//               disabled={isExporting || totalRecords === 0}
//             >
//               {isExporting ? (
//                 <>
//                   <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
//                   Exporting...
//                 </>
//               ) : (
//                 <>
//                   <i className="fas fa-download"></i>
//                   Export All ({totalRecords})
//                 </>
//               )}
//             </button>
            
//             <div className="text-xs text-gray-600">
//               Showing {showingFrom} to {showingTo} of {totalRecords} entries
//             </div>
            
//             <Pagination
//               pageNumber={pageNumber}
//               totalPages={totalPages}
//               onPageChange={goToPage}
//               getPaginationRange={getPaginationRange}
//             />
//           </div>
//         </div>

//         {/* Full page loader for reset */}
//         {isResetting && (
//           <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
//             <div className="bg-white p-6 rounded-lg shadow-lg text-center text-xs">
//               <div className="w-12 h-12 border-4 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mx-auto mb-4"></div>
//               <p className="text-gray-700 text-xs">Resetting...</p>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default MainEnquiriesResign;