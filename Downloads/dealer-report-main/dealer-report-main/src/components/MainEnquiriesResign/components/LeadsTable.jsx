const LeadsTable = ({
  allLead,
  isLoading,
  pageNumber,
  pageLimit,
  onToggleLeadSelection,
  onViewDetails,
  onSingleReassign,
  onLeadOpen,
  getStatusColor,
  formatDateOnly
}) => {
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-lg text-xs">
      <table className="w-full text-xs">
        <thead className="bg-gray-50 text-xs">
          <tr className="border-b border-gray-200 text-xs">
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Sr No</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Enquiry Name</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Mobile No.</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Enquiry Owner</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Enquiry Source</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">PMI</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Status</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Created On</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Age</th>
            <th className="text-left py-3 px-4 font-semibold text-gray-700 text-xs">Action</th>
          </tr>
        </thead>
        <tbody className="text-xs">
          {allLead.leads?.length === 0 ? (
            <tr>
              <td colSpan="10" className="text-center py-8 text-gray-500 text-xs">
                {isLoading ? (
                  <div className="flex justify-center items-center text-xs">
                    <div className="w-6 h-6 border-2 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mr-2"></div>
                    Loading...
                  </div>
                ) : (
                  'No Enquiry Found'
                )}
              </td>
            </tr>
          ) : (
            allLead.leads?.map((data, i) => (
              <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition-colors text-xs">
                <td className="py-3 px-4 text-xs">
                  <div className="flex items-center gap-2 text-xs">
                    <input 
                      type="checkbox" 
                      checked={data.selected || false} 
                      onChange={() => onToggleLeadSelection(i)} 
                      className="w-4 h-4 text-[#222fb9] focus:ring-[#222fb9]"
                    />
                    {(pageNumber - 1) * pageLimit + i + 1}
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-800 text-xs">{data.lead_name || '-'}</td>
                <td className="py-3 px-4 text-gray-800 text-xs">{data.mobile || '-'}</td>
                <td className="py-3 px-4 text-gray-800 text-xs">{data.lead_owner || '-'}</td>
                <td className="py-3 px-4 text-gray-800 text-xs">{data.lead_source || '-'}</td>
                <td className="py-3 px-4 text-gray-800 text-xs">{data.PMI || data.vehicle_name || '-'}</td>
                <td className="py-3 px-4 text-xs">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(data.status)}`}>
                    {data.status || '-'}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-800 text-xs">{formatDateOnly(data.created_at)}</td>
                <td className="py-3 px-4 text-gray-800 text-xs">
                  {data.lead_age ? `${data.lead_age} day(s)` : '-'}
                </td>
                <td className="py-3 px-4 text-xs">
                  <ActionDropdown 
                    data={data}
                    onViewDetails={onViewDetails}
                    onSingleReassign={onSingleReassign}
                    onLeadOpen={onLeadOpen}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const ActionDropdown = ({ data, onViewDetails, onSingleReassign, onLeadOpen }) => (
  <div className="relative inline-block text-left group text-xs">
    <button className="p-1 rounded hover:bg-gray-200 transition-colors text-xs">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" className="text-gray-600">
        <circle cx="5" cy="12" r="2"></circle>
        <circle cx="12" cy="12" r="2"></circle>
        <circle cx="19" cy="12" r="2"></circle>
      </svg>
    </button>
    <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 text-xs">
      {data.status === 'Lost' && (
        <button 
          className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
          onClick={() => onLeadOpen(data)}
        >
          Lead Open
        </button>
      )}
      <button 
        className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
        onClick={() => onViewDetails(data)}
      >
        View Details
      </button>
      <button 
        className="block w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 transition-colors"
        onClick={() => onSingleReassign(data)}
      >
        Reassign
      </button>
    </div>
  </div>
);

export default LeadsTable;