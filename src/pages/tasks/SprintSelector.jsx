// src/pages/tasks/SprintSelector.jsx
import React from 'react';
import { 
  RocketLaunchIcon, 
  Cog6ToothIcon 
} from '@heroicons/react/24/outline';

export const SprintSelector = ({ sprints, currentSprint, onSprintChange, onShowSprintManager }) => {
  return (
    <div className="flex flex-wrap items-center gap-4 mb-6 p-4 bg-white rounded-lg shadow-sm">
      <div className="flex items-center gap-2">
        <RocketLaunchIcon className="h-5 w-5 text-blue-500" />
        <h3 className="font-medium text-gray-700">Current Sprint:</h3>
      </div>
      
      <select 
        value={currentSprint?.id || ''} 
        onChange={(e) => {
          const selected = sprints.find(s => s.id == e.target.value);
          if (selected) onSprintChange(selected);
        }}
        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        {sprints.map(sprint => (
          <option key={sprint.id} value={sprint.id}>
            {sprint.name} {sprint.status === 'ACTIVE' && '(Active)'}
          </option>
        ))}
      </select>
      
      <button
        onClick={onShowSprintManager}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
      >
        <Cog6ToothIcon className="h-5 w-5" />
        <span>Manage Sprints</span>
      </button>
    </div>
  );
};

export default SprintSelector;