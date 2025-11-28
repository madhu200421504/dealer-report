const ActivityCard = ({ activity }) => {
  const formatDateOnly = (dateString) => {
    if (!dateString || dateString === 'N/A') return '-';
    try {
      return new Date(dateString).toISOString().split('T')[0];
    } catch {
      return '-';
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 mb-3 hover:shadow-md transition-shadow text-xs">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded text-xs font-medium ${
            activity.activity_type === 'Call' ? 'bg-blue-100 text-blue-800' :
            activity.activity_type === 'Email' ? 'bg-green-100 text-green-800' :
            activity.activity_type === 'Meeting' ? 'bg-purple-100 text-purple-800' :
            'bg-gray-100 text-gray-800'
          }`}>
            {activity.activity_type || 'Activity'}
          </span>
          <span className={`px-2 py-1 rounded text-xs ${
            activity.status === 'Completed' ? 'bg-green-100 text-green-800' :
            activity.status === 'Overdue' ? 'bg-red-100 text-red-800' :
            activity.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
            'bg-yellow-100 text-yellow-800'
          }`}>
            {activity.status || 'Scheduled'}
          </span>
        </div>
        <span className="text-gray-500 text-xs">
          {formatDateOnly(activity.activity_date || activity.created_at)}
        </span>
      </div>
      <h4 className="font-semibold text-gray-800 mb-1 text-xs">
        {activity.subject || 'No Subject'}
      </h4>
      <p className="text-gray-600 text-xs">
        {activity.remarks || 'No remarks provided'}
      </p>
      {activity.priority && (
        <div className="mt-2">
          <span className={`text-xs px-2 py-1 rounded ${
            activity.priority === 'High' ? 'bg-red-100 text-red-800' :
            activity.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-green-100 text-green-800'
          }`}>
            Priority: {activity.priority}
          </span>
        </div>
      )}
    </div>
  );
};

export default ActivityCard;