// SprintProgress.jsx
import React from 'react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const SprintProgress = ({ sprint, tasks, onCompleteSprint }) => {
  // Validate props
  if (!sprint) {
    throw new Error('SprintProgress: sprint prop is required');
  }

  if (!tasks) {
    throw new Error('SprintProgress: tasks prop is required');
  }

  // Calculate progress safely
  const calculateProgress = () => {
    try {
      const totalTasks = tasks.length;
      if (totalTasks === 0) return 0;

      const completedTasks = tasks.filter(task => task.status === 'CLOSED').length;
      return Math.round((completedTasks / totalTasks) * 100);
    } catch (error) {
      console.error('Error calculating progress:', error);
      return 0;
    }
  };

  const progress = calculateProgress();

  // Format dates safely
  const formatDate = (dateString) => {
    try {
      if (!dateString) return 'No date set';
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  // Check if sprint can be completed
  const canCompleteSprint = progress === 100 && sprint.status === 'ACTIVE';

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{sprint.name}</h3>
          <p className="text-sm text-gray-600">{sprint.goal || 'No goal specified'}</p>
          <p className="text-xs text-gray-500 mt-1">
            {formatDate(sprint.startDate)} - {formatDate(sprint.endDate)}
          </p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
          sprint.status === 'ACTIVE' 
            ? 'bg-green-100 text-green-800' 
            : sprint.status === 'COMPLETED'
            ? 'bg-blue-100 text-blue-800'
            : 'bg-gray-100 text-gray-800'
        }`}>
          {sprint.status}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-600">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-gray-900">{tasks.length}</div>
          <div className="text-xs text-gray-600">Total Tasks</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {tasks.filter(task => task.status === 'CLOSED').length}
          </div>
          <div className="text-xs text-gray-600">Completed</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{progress}%</div>
          <div className="text-xs text-gray-600">Progress</div>
        </div>
      </div>

      {/* Complete Sprint Button */}
      {sprint.status === 'ACTIVE' && (
        <div className="flex items-center justify-between">
          {!canCompleteSprint && (
            <div className="flex items-center text-amber-600 text-sm">
              <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
              Complete all tasks to finish sprint
            </div>
          )}
          <button
            onClick={onCompleteSprint}
            disabled={!canCompleteSprint}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              canCompleteSprint
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Complete Sprint
          </button>
        </div>
      )}
    </div>
  );
};

export default SprintProgress;