import React from 'react';

const HistoryTimeline = ({ history }) => {
  const getStatusIcon = (status) => {
    switch (status) {
      case 'PENDING': return '📋';
      case 'IN_PROGRESS': return '⚡';
      case 'BLOCKED': return '🚧';
      case 'CLOSED': return '✅';
      default: return '📝';
    }
  };

  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
        <span className="mr-2">📋</span>
        History ({history.length})
      </h3>

      <div className="space-y-4">
        {history.length > 0 ? (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
            
            {history.map((historyItem, index) => (
              <div key={historyItem.id} className="relative pl-12 pb-4">
                {/* Timeline dot */}
                <div className="absolute left-3.5 top-1 w-3 h-3 bg-blue-500 rounded-full border-4 border-white"></div>
                
                <div className="bg-white p-4 rounded-lg shadow-xs border border-gray-200">
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">
                      {getStatusIcon(historyItem.status)}
                    </span>
                    <p className="text-sm text-gray-800 font-medium">{historyItem.remarks}</p>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>By {historyItem.changedByUserId}</span>
                    <span>{new Date(historyItem.changedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-3">📋</div>
            <p className="text-gray-500">No history yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryTimeline;