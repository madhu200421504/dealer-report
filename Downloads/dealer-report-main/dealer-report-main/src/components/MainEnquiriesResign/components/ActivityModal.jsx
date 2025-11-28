const ActivityModal = ({
  editingActivity,
  newActivity,
  onNewActivityChange,
  onClose,
  onSubmit
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl relative w-full max-w-md shadow-lg text-xs">
        <button 
          className="absolute top-3 right-3 text-2xl bg-transparent border-none cursor-pointer text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          &times;
        </button>
        
        <h3 className="text-lg font-bold mb-4 text-xs">
          {editingActivity ? 'Edit Activity' : 'Add New Activity'}
        </h3>
        
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Activity Type</label>
            <select 
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
              value={newActivity.activity_type}
              onChange={(e) => onNewActivityChange(prev => ({ ...prev, activity_type: e.target.value }))}
            >
              <option value="Call">Call</option>
              <option value="Email">Email</option>
              <option value="Meeting">Meeting</option>
              <option value="Follow-up">Follow-up</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Subject</label>
            <input 
              type="text" 
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
              value={newActivity.subject}
              onChange={(e) => onNewActivityChange(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Enter activity subject"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Remarks</label>
            <textarea 
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
              value={newActivity.remarks}
              onChange={(e) => onNewActivityChange(prev => ({ ...prev, remarks: e.target.value }))}
              placeholder="Enter activity remarks"
              rows="3"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Activity Date</label>
            <input 
              type="date" 
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
              value={newActivity.activity_date}
              onChange={(e) => onNewActivityChange(prev => ({ ...prev, activity_date: e.target.value }))}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Status</label>
              <select 
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                value={newActivity.status}
                onChange={(e) => onNewActivityChange(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="Scheduled">Scheduled</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 text-xs">Priority</label>
              <select 
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-[#222fb9] text-xs"
                value={newActivity.priority}
                onChange={(e) => onNewActivityChange(prev => ({ ...prev, priority: e.target.value }))}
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
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              className="bg-[#222fb9] text-white px-4 py-2 rounded hover:bg-[#1b26a0] transition-colors text-xs"
              onClick={onSubmit}
            >
              {editingActivity ? 'Update' : 'Create'} Activity
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityModal;