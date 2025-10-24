import React from 'react';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline'; // Add this import

const BoardHeader = ({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, view, setView, onCreateTask, taskCount, onExportExcel }) => {
  return (
    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Task Board</h1>
        <p className="text-gray-600 mt-2">{taskCount} tasks</p>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
        {/* View Toggle Buttons */}
        <div className="flex bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setView('board')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              view === 'board' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Board
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              view === 'list' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            List
          </button>
        </div>
        
        {/* Search Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search tasks..."
            className="pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {/* Export Excel Button */}
        <button
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center shadow-md hover:shadow-lg"
          onClick={onExportExcel}
          title="Export to Excel"
        >
          <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
          Export Excel
        </button>
        
        {/* Create Task Button */}
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center shadow-md hover:shadow-lg"
          onClick={onCreateTask}
        >
          <span className="mr-2">+</span>
          Create Task
        </button>
      </div>
    </div>
  );
};

export default BoardHeader;