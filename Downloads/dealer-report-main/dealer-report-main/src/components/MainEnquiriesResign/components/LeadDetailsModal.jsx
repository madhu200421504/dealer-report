import ActivityCard from './ActivityCard';
import EmptyState from './EmptyState';

const LeadDetailsModal = ({
  selectedLeadDetails,
  activeTab,
  onTabChange,
  onClose,
  leadActivities,
  isLoadingActivities,
  onAddActivity,
  selectedUserPopup,
  dropdownOpenPopup,
  searchUserTermPopup,
  filteredUsersPopup,
  popupDropdownRef,
  onToggleDropdown,
  onSearchUserChange,
  onSelectUser,
  onReassignSubmit,
  getStatusColor,
  formatDateOnly
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl relative w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-lg text-xs">
        <button 
          className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          &times;
        </button>
        
        <h2 className="text-2xl font-bold mb-6 text-gray-800 text-xs">Enquiry Details</h2>
        
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6 text-xs">
          <nav className="flex space-x-8 text-xs">
            {['profile', 'upcoming', 'completed', 'overdue', 'reassign'].map((tab) => (
              <button
                key={tab}
                className={`py-2 px-1 border-b-2 font-medium text-xs capitalize ${
                  activeTab === tab
                    ? 'border-[#222fb9] text-[#222fb9]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => onTabChange(tab)}
              >
                {tab === 'reassign' ? 'Reassign Enquiries' : tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px] text-xs">
          {activeTab === 'profile' && (
            <ProfileTab 
              selectedLeadDetails={selectedLeadDetails}
              getStatusColor={getStatusColor}
              formatDateOnly={formatDateOnly}
            />
          )}

          {activeTab === 'upcoming' && (
            <ActivitiesTab
              title="Upcoming Activities"
              activities={leadActivities.upcoming}
              isLoading={isLoadingActivities}
              onAddActivity={onAddActivity}
              emptyMessage="No upcoming activities scheduled for this lead"
            />
          )}

          {activeTab === 'completed' && (
            <ActivitiesTab
              title="Completed Activities"
              activities={leadActivities.completed}
              isLoading={isLoadingActivities}
              emptyMessage="No completed activities found for this lead"
            />
          )}

          {activeTab === 'overdue' && (
            <ActivitiesTab
              title="Overdue Activities"
              activities={leadActivities.overdue}
              isLoading={isLoadingActivities}
              emptyMessage="No overdue activities for this lead"
            />
          )}

          {activeTab === 'reassign' && (
            <ReassignTab
              selectedUserPopup={selectedUserPopup}
              dropdownOpenPopup={dropdownOpenPopup}
              searchUserTermPopup={searchUserTermPopup}
              filteredUsersPopup={filteredUsersPopup}
              popupDropdownRef={popupDropdownRef}
              onToggleDropdown={onToggleDropdown}
              onSearchUserChange={onSearchUserChange}
              onSelectUser={onSelectUser}
              onReassignSubmit={onReassignSubmit}
            />
          )}
        </div>
      </div>
    </div>
  );
};

// Sub-components for LeadDetailsModal
const ProfileTab = ({ selectedLeadDetails, getStatusColor, formatDateOnly }) => (
  <div className="space-y-6 text-xs">
    {/* Name Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Name:</div>
          <div className="text-gray-800 font-semibold text-xs">
            {selectedLeadDetails.lead_name || 'N/A'}
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Mobile:</div>
          <div className="text-gray-800 font-semibold text-xs">
            {selectedLeadDetails.mobile || 'N/A'}
          </div>
        </div>
      </div>
    </div>

    {/* Status Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Status:</div>
          <div className="text-gray-800 text-xs">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedLeadDetails.status)}`}>
              {selectedLeadDetails.status || 'N/A'}
            </span>
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Email:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.email || 'N/A'}
          </div>
        </div>
      </div>
    </div>

    {/* Exp. Purchase Date Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-32">Exp. Purchase Date:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.expected_date_purchase ? 
              formatDateOnly(selectedLeadDetails.expected_date_purchase) : 'Not specified'
            }
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-32">Last Activity date:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.updated_at ? 
              formatDateOnly(selectedLeadDetails.updated_at) : 'N/A'
            }
          </div>
        </div>
      </div>
    </div>

    {/* Lead Owner Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Lead Owner:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.lead_owner || 'N/A'}
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Location:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.location || 'N/A'}
          </div>
        </div>
      </div>
    </div>

    {/* Source Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Source:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.lead_source || 'N/A'}
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Brand:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.brand || 'N/A'}
          </div>
        </div>
      </div>
    </div>

    {/* Model Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Model:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.PMI || selectedLeadDetails.vehicle_name || 'N/A'}
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Budget:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.budget ? 
              `₹${parseInt(selectedLeadDetails.budget).toLocaleString('en-IN')}` : 'Not specified'
            }
          </div>
        </div>
      </div>
    </div>

    {/* Enquire Type Row */}
    <div className="flex border-b border-gray-200 pb-4">
      <div className="w-full">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Enquire Type:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.enquiry_type || 'N/A'}
          </div>
        </div>
      </div>
    </div>

    {/* Lead Created Row */}
    <div className="flex">
      <div className="w-1/2 pr-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Lead Created:</div>
          <div className="text-gray-800 text-xs">
            {formatDateOnly(selectedLeadDetails.created_at) || 'N/A'}
          </div>
        </div>
      </div>
      <div className="w-1/2 pl-4">
        <div className="flex items-center gap-4">
          <div className="text-gray-600 font-medium text-xs w-20">Lead Age:</div>
          <div className="text-gray-800 text-xs">
            {selectedLeadDetails.lead_age ? 
              `${selectedLeadDetails.lead_age} day(s)` : 'N/A'
            }
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ActivitiesTab = ({ title, activities, isLoading, onAddActivity, emptyMessage }) => (
  <div className="text-xs">
    <div className="flex justify-between items-center mb-4">
      <h3 className="font-semibold text-gray-800 text-xs">{title}</h3>
      {onAddActivity && (
        <button 
          className="bg-[#222fb9] text-white px-3 py-1 rounded text-xs hover:bg-[#1b26a0] transition-colors"
          onClick={onAddActivity}
        >
          + Add Activity
        </button>
      )}
    </div>
    {isLoading ? (
      <div className="text-center py-8 text-xs">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-[#222fb9] rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-gray-500 text-xs">Loading activities...</p>
      </div>
    ) : activities.length > 0 ? (
      <div className="space-y-3">
        {activities.map(activity => (
          <ActivityCard key={activity.id || activity.activity_id} activity={activity} />
        ))}
      </div>
    ) : (
      <EmptyState message={emptyMessage} />
    )}
  </div>
);

const ReassignTab = ({
  selectedUserPopup,
  dropdownOpenPopup,
  searchUserTermPopup,
  filteredUsersPopup,
  popupDropdownRef,
  onToggleDropdown,
  onSearchUserChange,
  onSelectUser,
  onReassignSubmit
}) => (
  <div className="space-y-4 text-xs">
    <div className="mb-4">
      <h4 className="font-medium text-gray-600 mb-2 text-xs">User</h4>
      <div className="relative w-full" ref={popupDropdownRef}>
        <div 
          className="border border-gray-300 rounded px-3 py-2 bg-white flex justify-between items-center hover:border-[#222fb9] cursor-pointer transition-colors text-xs"
          onClick={onToggleDropdown}
        >
          <span className={selectedUserPopup ? 'text-gray-900 text-xs' : 'text-gray-500 text-xs'}>
            {selectedUserPopup?.name || 'Select User'}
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
              onChange={onSearchUserChange}
              onClick={(e) => e.stopPropagation()}
            />
            <ul className="max-h-60 overflow-y-auto text-xs">
              {filteredUsersPopup.length > 0 ? (
                filteredUsersPopup.map((user, index) => (
                  <li 
                    key={index} 
                    className="px-3 py-2 hover:bg-blue-50 cursor-pointer transition-colors text-xs"
                    onClick={() => onSelectUser(user)}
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
        onClick={onReassignSubmit}
      >
        Submit
      </button>
    </div>
  </div>
);

export default LeadDetailsModal;