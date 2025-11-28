const FiltersSection = ({
  pageLimit,
  onLimitChange,
  selectedLeadSource,
  setSelectedLeadSource,
  selectedLeadOwner,
  setSelectedLeadOwner,
  selectedStatus,
  setSelectedStatus,
  selectedVehicleName,
  setSelectedVehicleName,
  leadSourceList,
  leadOwnerList,
  statusList,
  vehicleNameList,
  isLoadingDropdowns,
  search,
  onSearchChange,
  onSearchKeyPress,
  allLead,
  getAnyRowSelected,
  getIsAllSelected,
  getSelectedCount,
  onSelectAllRows,
  onOpenReassignCard,
  onClearSelection,
  onExportCurrentPage,
  isExporting
}) => {
  return (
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
              <option value={10} className="text-xs">10</option>
              <option value={20} className="text-xs">20</option>
              <option value={50} className="text-xs">50</option>
            </select>
            <label className="mb-0 whitespace-nowrap text-gray-700 text-xs">records per page</label>
          </div>

          <div className="w-5"></div>

          {!getAnyRowSelected() ? (
            <div className="flex items-center flex-wrap gap-3 flex-1 text-xs">
              <select 
                className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs" 
                value={selectedLeadSource} 
                onChange={(e) => setSelectedLeadSource(e.target.value)}
              >
                <option value="" className="text-xs">All Lead Sources</option>
                {leadSourceList.map((source, index) => (
                  <option key={index} value={source} className="text-xs">
                    {source}
                  </option>
                ))}
                {leadSourceList.length === 0 && isLoadingDropdowns && (
                  <option disabled className="text-xs">Loading sources...</option>
                )}
              </select>

              <select 
                className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs" 
                value={selectedLeadOwner} 
                onChange={(e) => setSelectedLeadOwner(e.target.value)}
              >
                <option value="" className="text-xs">All Lead Owners</option>
                {leadOwnerList.map((owner, index) => (
                  <option key={index} value={owner.user_id} className="text-xs">
                    {owner.name}
                  </option>
                ))}
                {leadOwnerList.length === 0 && isLoadingDropdowns && (
                  <option disabled className="text-xs">Loading users...</option>
                )}
              </select>

              <select 
                className="border border-gray-300 rounded px-3 py-2 w-36 focus:outline-none focus:border-[#222fb9] text-xs" 
                value={selectedStatus} 
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="" className="text-xs">All Status</option>
                {statusList.map((status, index) => (
                  <option key={index} value={status} className="text-xs">
                    {status}
                  </option>
                ))}
                {statusList.length === 0 && isLoadingDropdowns && (
                  <option disabled className="text-xs">Loading status...</option>
                )}
              </select>

              <select 
                className="border border-gray-300 rounded px-3 py-2 w-44 focus:outline-none focus:border-[#222fb9] text-xs" 
                value={selectedVehicleName} 
                onChange={(e) => setSelectedVehicleName(e.target.value)}
              >
                <option value="" className="text-xs">All PMI's</option>
                {vehicleNameList.map((vehicle, index) => (
                  <option key={index} value={vehicle} className="text-xs">
                    {vehicle}
                  </option>
                ))}
                {vehicleNameList.length === 0 && isLoadingDropdowns && (
                  <option disabled className="text-xs">Loading vehicles...</option>
                )}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-4 flex-1 text-xs">
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg text-xs">
                <label className="flex items-center gap-2 mb-0 font-medium text-xs">
                  <input 
                    type="checkbox" 
                    checked={getIsAllSelected()} 
                    onChange={onSelectAllRows}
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
                onClick={onOpenReassignCard}
              >
                Reassign 
              </button>
              
              <button 
                className="bg-[#222fb9] text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors font-medium text-xs"
                onClick={onClearSelection}
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex gap-2 items-center ml-auto text-xs">
            <input 
              type="text" 
              className="border border-gray-300 rounded px-3 py-2 w-48 focus:outline-none focus:border-[#222fb9] text-xs" 
              placeholder="Search..." 
              value={search} 
              onChange={onSearchChange}
              onKeyPress={onSearchKeyPress}
            />
            {allLead.leads.length > 0 && (
              <button 
                className="bg-[#222fb9] text-white px-3 cursor-pointer py-2 rounded hover:bg-[#222fb9] transition-colors text-xs flex items-center gap-2"
                onClick={onExportCurrentPage}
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
  );
};

export default FiltersSection;