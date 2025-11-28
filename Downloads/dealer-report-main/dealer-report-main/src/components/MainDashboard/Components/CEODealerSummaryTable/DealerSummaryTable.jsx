import React from 'react';
import DealerUserDetails from './DealerUserDetails';

const DealerSummaryTable = ({
  dealers,
  selectedDealers,
  tableLength,
  setTableLength,
  expandedSummaryRows,
  dealerUsers,
  loadingUsers,
  sortColumn,
  sortDirection,
  onToggleSummaryRow,
  onSortData,
  onGetSortedUsers,
  onExportCSV,
  onExpandAllSummaryRows,
  onCollapseAllSummaryRows,
  areAllSummaryRowsExpanded
}) => {
  console.log('📋 DealerSummaryTable received dealers:', dealers);
  console.log('👥 Selected dealers:', selectedDealers);
  console.log('🔢 Table length:', tableLength);
  console.log('🎯 Expanded rows:', expandedSummaryRows);

  const toggleSummaryRow = async (event, dealer) => {
    event.stopPropagation();
    console.log('🎯 Toggling row for dealer:', dealer.dealerName, dealer.saLeads);
    onToggleSummaryRow(event, dealer);
  };

  const getSortedDealersForSummary = () => {
    const list = selectedDealers.length > 0 ? [...selectedDealers] : [...dealers];
    
    console.log('🔄 Sorting dealers for summary:', {
      totalDealers: dealers.length,
      selectedDealers: selectedDealers.length,
      sortColumn,
      sortDirection
    });

    if (!sortColumn || sortDirection === 'default') return list;

    return [...list].sort((a, b) => {
      const valA = a[sortColumn] ?? 0;
      const valB = b[sortColumn] ?? 0;
      return sortDirection === 'asc' ? valA - valB : valB - valA;
    });
  };

  const SortIcon = ({ column }) => (
    <span className="sort-arrows inline-flex flex-col ml-1">
      <span className={`arrow-up text-[10px] ${sortColumn === column && sortDirection === 'asc' ? 'text-[#222fb9]' : 'text-gray-400'}`}>▲</span>
      <span className={`arrow-down text-[10px] ${sortColumn === column && sortDirection === 'desc' ? 'text-[#222fb9]' : 'text-gray-400'}`}>▼</span>
    </span>
  );

  const getDealerValue = (dealer, fieldName) => {
    if (!dealer) return 0;
    
    if (fieldName.includes('.')) {
      const fields = fieldName.split('.');
      let value = dealer;
      for (const field of fields) {
        value = value?.[field];
        if (value === undefined || value === null) return 0;
      }
      return value || 0;
    }
    
    return dealer[fieldName] || 0;
  };

  const handleExportCSV = () => {
    const dataToExport = getSortedDealersForSummary();
    const headers = [
      'Dealer Name',
      'Total Users',
      'Registered Users', 
      'Active Users',
      'SA Leads',
      'Digital Leads',
      'SA Follow-ups',
      'Completed Follow-ups',
      'Upcoming Follow-ups',
      'Overdue Follow-ups',
      'SA Test Drives',
      'Completed Test Drives',
      'Unique Test Drives',
      'Upcoming Test Drives',
      'Overdue Test Drives',
      'New Orders',
      'Net Orders',
      'Retail',
      'Cancellations',
      'Opportunities Converted'
    ];

    const csvContent = [
      headers.join(','),
      ...dataToExport.map(dealer => [
        `"${(dealer.dealerName || dealer.name || '').replace(/"/g, '""')}"`,
        getDealerValue(dealer, 'totalUsers'),
        getDealerValue(dealer, 'registerUsers'),
        getDealerValue(dealer, 'activeUsers'),
        getDealerValue(dealer, 'saLeads'),
        getDealerValue(dealer, 'manuallyEnteredLeads'),
        getDealerValue(dealer, 'saFollowUps'),
        getDealerValue(dealer, 'completedFollowUps'),
        getDealerValue(dealer, 'openFollowUps'),
        getDealerValue(dealer, 'closedFollowUps'),
        getDealerValue(dealer, 'totalTestDrives'),
        getDealerValue(dealer, 'completedTestDrives'),
        getDealerValue(dealer, 'uniqueTestDrives'),
        getDealerValue(dealer, 'upcomingTestDrives'),
        getDealerValue(dealer, 'closedTestDrives'),
        getDealerValue(dealer, 'newOrders'),
        getDealerValue(dealer, 'netOrders'),
        getDealerValue(dealer, 'retail'),
        getDealerValue(dealer, 'cancellations'),
        getDealerValue(dealer, 'opportunitiesConverted')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `dealer-summary-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sortedDealers = getSortedDealersForSummary();
  const displayedDealers = sortedDealers.slice(0, tableLength);

  console.log('📊 Displaying dealers:', displayedDealers.length);
  if (displayedDealers.length > 0) {
    console.log('🏪 First displayed dealer:', {
      name: displayedDealers[0].dealerName,
      saLeads: displayedDealers[0].saLeads
    });
  }

  return (
    <div className="table-section bg-white rounded-lg border text-xs border-gray-200 mb-4 relative">
      {/* Table Header */}
      <div className="table-header px-4 py-3 border-b border-gray-200 flex flex-col sm:flex-row items-start justify-between gap-2 sm:gap-0 bg-gray-50">
        <div>
          <h2 className="table-title text-sm font-bold text-gray-900">
            Dealer Summary — Engagement
          </h2>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 self-end sm:self-auto">
          <button
            className="btn-export px-3 py-1 cursor-pointer bg-[#222fb9] border border-[#222fb9] rounded text-xs font-medium text-white hover:bg-[#1a259c] hover:border-[#1a259c] flex items-center gap-1 transition-colors shadow-sm"
            onClick={handleExportCSV}
          >
            <i className="fas fa-download text-xs"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="table-container p-0 relative">
        <div className="table-scroll overflow-x-auto relative" style={{ maxHeight: '600px', overflowY: 'auto' }}>
          <table className="data-table w-full border-collapse text-xs min-w-[1800px] relative">
            {/* Table Header */}
            <thead className="table-thead bg-gray-50 sticky top-0 z-30">
              {/* First Header Row - Group Headers */}
              <tr className="text-xs">
                <th 
                  rowSpan={2} 
                  className="sticky left-0 bg-gray-50 z-40 border-r border-gray-300 px-3 py-1 font-semibold text-gray-900 min-w-[180px] text-center"
                  style={{ 
                    position: 'sticky', 
                    left: 0,
                    zIndex: 40
                  }}
                >
                  Dealer
                </th>
                <th colSpan={3} className="border-r border-gray-300 px-2 py-1 text-center font-semibold text-gray-700 bg-blue-50">
                  Users
                </th>
                <th colSpan={2} className="border-r border-gray-300 px-2 py-1 text-center font-semibold text-gray-700 bg-green-50">
                  Leads
                </th>
                <th colSpan={4} className="border-r border-gray-300 px-2 py-1 text-center font-semibold text-gray-700 bg-purple-50">
                  Follow-ups
                </th>
                <th colSpan={5} className="border-r border-gray-300 px-2 py-1 text-center font-semibold text-gray-700 bg-orange-50">
                  Test Drives
                </th>
                <th colSpan={4} className="border-r border-gray-300 px-2 py-1 text-center font-semibold text-gray-700 bg-red-50">
                  Analytics
                </th>
                <th rowSpan={2} className="px-2 py-1 text-center font-semibold text-gray-700 bg-teal-50">
                  Opportunities Converted
                </th>
              </tr>

              {/* Second Header Row - Column Headers */}
              <tr className="text-xs">
                {/* Users Sub-headers */}
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('totalUsers')}
                >
                  <span className="inline-flex items-center justify-center gap-1">
                    Total
                    <SortIcon column="totalUsers" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('registerUsers')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Registered
                    <SortIcon column="registerUsers" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData('activeUsers')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>   
                    Active
                    <SortIcon column="activeUsers" />
                  </span>
                </th>

                {/* Leads Sub-headers */}
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('saLeads')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>SA
                    <SortIcon column="saLeads" />
                  </span>
                </th>
                <th
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData('manuallyEnteredLeads')}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>Digital Leads</span>
                    <SortIcon column="manuallyEnteredLeads" />
                  </div>
                </th>
                
                {/* Followups Sub-headers */}
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('saFollowUps')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    SA
                    <SortIcon column="saFollowUps" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('completedFollowUps')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Completed
                    <SortIcon column="completedFollowUps" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('openFollowUps')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Upcoming
                    <SortIcon column="openFollowUps" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData('closedFollowUps')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Overdue
                    <SortIcon column="closedFollowUps" />
                  </span>
                </th>

                {/* Test Drives Sub-headers */}
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('totalTestDrives')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    SA
                    <SortIcon column="totalTestDrives" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('completedTestDrives')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Completed
                    <SortIcon column="completedTestDrives" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('uniqueTestDrives')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Unique
                    <SortIcon column="uniqueTestDrives" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('upcomingTestDrives')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Upcoming
                    <SortIcon column="upcomingTestDrives" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData('closedTestDrives')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Overdue
                    <SortIcon column="closedTestDrives" />
                  </span>
                </th>

                {/* Analytics Sub-headers */}
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('newOrders')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    New Orders
                    <SortIcon column="newOrders" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('netOrders')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Net Orders
                    <SortIcon column="netOrders" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-200"
                  onClick={() => onSortData('retail')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Retail
                    <SortIcon column="retail" />
                  </span>
                </th>
                <th 
                  className="sortable-header px-2 py-1 text-center font-medium text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors border-r border-gray-300"
                  onClick={() => onSortData('cancellations')}
                >
                  <span className='inline-flex items-center justify-center gap-1'>
                    Cancellations
                    <SortIcon column="cancellations" />
                  </span>
                </th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="bg-white text-xs relative">
              {displayedDealers.length === 0 ? (
                <tr>
                  <td colSpan={21} className="text-center py-4 text-gray-500">
                    <i className="fas fa-info-circle mr-2"></i>
                    No dealers found. Try changing your filter or search criteria.
                  </td>
                </tr>
              ) : (
                displayedDealers.map((dealer, index) => {
                  const dealerId = dealer.dealerId || dealer.id;
                  const isExpanded = expandedSummaryRows.has(dealerId);
                  const isEven = index % 2 === 0;
                  const rowBgColor = isEven ? 'bg-white' : 'bg-gray-50';
                  
                  return (
                    <React.Fragment key={dealerId}>
                      {/* Main Data Row */}
                      <tr className={`group transition-colors relative ${rowBgColor} hover:bg-gray-100`}>
                        {/* Dealer Name - Sticky First Column */}
                        <td 
                          className={`sticky left-0 border-r border-gray-300 text-left text-xs text-gray-900 min-w-[180px] px-3 py-2 ${rowBgColor} group-hover:bg-gray-100`}
                          style={{ 
                            position: 'sticky', 
                            left: 0, 
                            zIndex: 20
                          }}
                        >
                         <button 
                            className="expand-btn flex items-center cursor-pointer text-[#222fb9] hover:text-[#1a259c] transition-colors w-full text-left"
                            onClick={(e) => toggleSummaryRow(e, dealer)}
                          >
                            <svg 
                              className={`w-3 h-3 transform transition-transform duration-200 ${
                                isExpanded ? 'rotate-90' : 'rotate-0'
                              }`}
                              fill="none" 
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                            <span className="font-semibold truncate ml-1">{dealer.dealerName || dealer.name}</span>
                          </button>
                        </td>
                        
                        {/* Users Data */}
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-medium group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'totalUsers')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'registerUsers')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'activeUsers')}
                        </td>
                        
                        {/* Leads Data */}
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'saLeads')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-300 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'manuallyEnteredLeads')}
                        </td>
                        
                        {/* Follow-ups Data */}
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'saFollowUps')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'completedFollowUps')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 text-blue-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'openFollowUps')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'closedFollowUps')}
                        </td>
                        
                        {/* Test Drives Data */}
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'totalTestDrives')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'completedTestDrives')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-[#222fb9] group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'uniqueTestDrives')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 text-blue-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'upcomingTestDrives')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'closedTestDrives')}
                        </td>

                        {/* Analytics Data */}
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-green-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'newOrders')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-blue-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'netOrders')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-200 font-semibold text-purple-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'retail')}
                        </td>
                        <td className="px-2 py-2 text-center border-r border-gray-300 font-semibold text-red-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'cancellations')}
                        </td>

                        {/* Opportunities Data */}
                        <td className="px-2 py-2 text-center font-semibold text-teal-600 group-hover:bg-[#222fb9]/3">
                          {getDealerValue(dealer, 'opportunitiesConverted')}
                        </td>
                      </tr>

                      {/* Expanded User Details */}
                      {isExpanded && (
                        <DealerUserDetails 
                          dealer={dealer}
                          loadingUsers={loadingUsers}
                          onGetSortedUsers={onGetSortedUsers}
                          parentRowIndex={index}
                        />
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Show More/Less Buttons */}
        {(selectedDealers.length > 0 ? selectedDealers.length : dealers.length) > 10 && (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mt-3 px-4 gap-2 sm:gap-0">
            <div className="text-xs text-gray-500">
              Showing {Math.min(tableLength, selectedDealers.length > 0 ? selectedDealers.length : dealers.length)} of{' '}
              {selectedDealers.length > 0 ? selectedDealers.length : dealers.length} dealers
            </div>
            <div className="flex gap-2 self-end sm:self-auto">
              {tableLength < (selectedDealers.length > 0 ? selectedDealers.length : dealers.length) && (
                <button
                  className="px-3 py-2 bg-[#222fb9] cursor-pointer text-white rounded text-xs hover:bg-[#1a259c] transition-colors font-medium flex items-center gap-1"
                  onClick={() => setTableLength(prev => prev + 10)}
                >
                  <i className="fas fa-chevron-down text-[10px]"></i>
                  Show More
                </button>
              )}
              {tableLength > 10 && (
                <button
                  className="px-3 py-2 bg-gray-600 cursor-pointer text-white rounded text-xs hover:bg-gray-700 transition-colors font-medium flex items-center gap-1"
                  onClick={() => setTableLength(10)}
                >
                  <i className="fas fa-chevron-up text-[10px]"></i>
                  Show Less
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DealerSummaryTable;