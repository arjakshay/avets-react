import React from 'react';

// SVG Icons (directly embedded)
const PriorityLowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
  </svg>
);

const PriorityMediumIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const PriorityHighIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
  </svg>
);

const PriorityUrgentIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const ViewIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const TaskCard = ({ task, view, onSelect, onDelete, onDragStart, onDragEnd }) => {
  const priorityColors = {
    LOW: 'bg-green-100 text-green-800 border-green-200',
    MEDIUM: 'bg-blue-100 text-blue-800 border-blue-200',
    HIGH: 'bg-amber-100 text-amber-800 border-amber-200',
    URGENT: 'bg-red-100 text-red-800 border-red-200'
  };

  const statusColors = {
    PENDING: 'bg-gray-100 text-gray-800 border-gray-200',
    IN_PROGRESS: 'bg-blue-100 text-blue-800 border-blue-200',
    BLOCKED: 'bg-amber-100 text-amber-800 border-amber-200',
    CLOSED: 'bg-green-100 text-green-800 border-green-200'
  };

  const priorityIcons = {
    LOW: <PriorityLowIcon />,
    MEDIUM: <PriorityMediumIcon />,
    HIGH: <PriorityHighIcon />,
    URGENT: <PriorityUrgentIcon />
  };

  const handleDragStart = (e) => {
    e.target.classList.add('opacity-50', 'rotate-2', 'shadow-lg');
    onDragStart(e, task);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('opacity-50', 'rotate-2', 'shadow-lg');
    if (onDragEnd) onDragEnd(e);
  };

  if (view === 'list') {
    return (
      <tr className="hover:bg-gray-50 transition-colors duration-150 border-b border-gray-100">
        <td className="px-6 py-4">
          <button
            onClick={() => onSelect(task)}
            className="text-gray-900 hover:text-blue-600 font-medium text-left transition-colors flex items-start"
          >
            <span className="truncate max-w-xs">{task.title}</span>
          </button>
          <p className="text-sm text-gray-500 mt-1 line-clamp-1">{task.description}</p>
        </td>
        <td className="px-6 py-4">
          <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${statusColors[task.status]} border flex items-center justify-center w-28`}>
            {task.status.replace('_', ' ')}
          </span>
        </td>
        <td className="px-6 py-4">
          <span className={`px-3 py-1.5 rounded-full text-xs font-medium ${priorityColors[task.priority]} border flex items-center space-x-1 w-28`}>
            {priorityIcons[task.priority]}
            <span>{task.priority}</span>
          </span>
        </td>
        <td className="px-6 py-4">
          {task.assignedToName ? (
            <div className="flex items-center">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-medium mr-2 border border-blue-200">
                <UserIcon />
              </div>
              <span className="text-sm">{task.assignedToName}</span>
            </div>
          ) : (
            <span className="text-gray-400 text-sm flex items-center">
              <UserIcon className="mr-1" />
              Unassigned
            </span>
          )}
        </td>
        <td className="px-6 py-4">
          {task.dueDate ? (
            <div className={`flex items-center ${new Date(task.dueDate) < new Date() ? 'text-red-600' : 'text-gray-600'}`}>
              <CalendarIcon className="mr-1" />
              <span className="text-sm">{new Date(task.dueDate).toLocaleDateString()}</span>
            </div>
          ) : (
            <span className="text-gray-400 text-sm flex items-center">
              <CalendarIcon className="mr-1" />
              No due date
            </span>
          )}
        </td>
        <td className="px-6 py-4">
          <div className="flex space-x-2">
            <button
              onClick={() => onSelect(task)}
              className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors flex items-center"
              title="View details"
            >
              <ViewIcon />
            </button>
            <button
              onClick={onDelete}
              className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors flex items-center"
              title="Delete task"
            >
              <DeleteIcon />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  // Board view
  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => onSelect(task)}
      className="bg-white p-4 rounded-lg shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer border-l-4 border-l-blue-400 group hover:border-l-blue-600 border border-gray-200 hover:border-gray-300"
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
          {task.title}
        </h3>
        <span className={`px-2 py-1 rounded-md text-xs font-medium ${priorityColors[task.priority]} border flex items-center`}>
          {priorityIcons[task.priority]}
        </span>
      </div>
      
      {task.description && (
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{task.description}</p>
      )}
      
      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center">
          {task.assignedToName ? (
            <>
              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-medium mr-2 border border-blue-200">
                <UserIcon />
              </div>
              <span className="text-xs">{task.assignedToName}</span>
            </>
          ) : (
            <span className="text-gray-400 text-xs flex items-center">
              <UserIcon className="mr-1" />
              Unassigned
            </span>
          )}
        </div>
        
        {task.dueDate && (
          <div className={`flex items-center ${new Date(task.dueDate) < new Date() ? 'text-red-600' : 'text-gray-600'}`}>
            <CalendarIcon className="mr-1" />
            <span className="text-xs">{new Date(task.dueDate).toLocaleDateString()}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;