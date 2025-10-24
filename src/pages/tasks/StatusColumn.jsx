import React from 'react';
import TaskCard from './TaskCard';

const StatusColumn = ({ column, tasks, onDragOver, onDrop, onTaskSelect, onDragStart }) => {
  return (
    <div
      className={`p-5 rounded-xl shadow-xs ${column.color} min-h-[600px]`}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-gray-700 text-lg flex items-center">
          <span className="mr-2">{column.icon}</span>
          {column.title}
        </h2>
        <span className="bg-white text-sm font-medium px-3 py-1 rounded-full shadow-xs">
          {tasks.length}
        </span>
      </div>
      
      <div className="space-y-3">
        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            view="board"
            onSelect={onTaskSelect}
            onDragStart={onDragStart}
          />
        ))}
      </div>
      
      {tasks.length === 0 && (
        <div className="flex items-center justify-center h-40 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 mt-3">
          Drop tasks here
        </div>
      )}
    </div>
  );
};

export default StatusColumn;