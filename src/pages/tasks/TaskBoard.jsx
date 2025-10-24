import React, { useState, useEffect } from 'react';
import { getTasks, updateTaskStatus } from '../../api/taskApi';
import { getSprints, createSprint, updateSprintStatus } from '../../api/sprintApi';
import TaskCard from './TaskCard';
import TaskDetails from './TaskDetails';
import BoardHeader from './BoardHeader';
import StatusColumn from './StatusColumn';
import CreateTask from './CreateTask';
import SprintSelector from './SprintSelector';
import SprintProgress from './SprintProgress';
import SprintManager from './SprintManager';
import ErrorBoundary from './ErrorBoundary';

// Import professional icons
import {
  ClipboardDocumentIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
  XMarkIcon,
  ArrowsRightLeftIcon
} from '@heroicons/react/24/outline';

const TaskBoard = () => {
  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState('board');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [draggedTask, setDraggedTask] = useState(null);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [sprints, setSprints] = useState([]);
  const [currentSprint, setCurrentSprint] = useState(null);
  const [showSprintManager, setShowSprintManager] = useState(false);

  // Enhanced status columns configuration with professional icons
  const statusColumns = [
    {
      key: 'PENDING',
      title: 'To Do',
      color: 'bg-gray-50',
      accent: 'border-l-4 border-l-gray-400',
      icon: <ClipboardDocumentIcon className="h-5 w-5 text-gray-500" />,
      textColor: 'text-gray-700'
    },
    {
      key: 'IN_PROGRESS',
      title: 'In Progress',
      color: 'bg-blue-50',
      accent: 'border-l-4 border-l-blue-500',
      icon: <ClockIcon className="h-5 w-5 text-blue-500" />,
      textColor: 'text-blue-700'
    },
    {
      key: 'BLOCKED',
      title: 'Blocked',
      color: 'bg-amber-50',
      accent: 'border-l-4 border-l-amber-500',
      icon: <ExclamationTriangleIcon className="h-5 w-5 text-amber-500" />,
      textColor: 'text-amber-700'
    },
    {
      key: 'CLOSED',
      title: 'Done',
      color: 'bg-green-50',
      accent: 'border-l-4 border-l-green-500',
      icon: <CheckCircleIcon className="h-5 w-5 text-green-500" />,
      textColor: 'text-green-700'
    }
  ];

  // Fetch tasks and sprints on component mount
  useEffect(() => {
    fetchTasks();
    fetchSprints();
  }, []);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await getTasks();
      setTasks(response.data.content || response.data);
      setFilteredTasks(response.data.content || response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSprints = async () => {
    try {
      const response = await getSprints();
      setSprints(response.data.content || response.data);

      // Find active sprint or set the first one as current
      const activeSprint = (response.data.content || response.data).find(sprint => sprint.status === 'ACTIVE');
      if (activeSprint) {
        setCurrentSprint(activeSprint);
      } else if (response.data.content && response.data.content.length > 0) {
        setCurrentSprint(response.data.content[0]);
      }
    } catch (error) {
      console.error('Error fetching sprints:', error);
    }
  };

  // Filter tasks based on status, search term, and current sprint
  useEffect(() => {
    let result = Array.isArray(tasks) ? tasks : [];

    // Filter by sprint if one is selected
    if (currentSprint && currentSprint.id) {
      result = result.filter(task => task.sprintId === currentSprint.id);
    }

    if (statusFilter !== 'all') {
      result = result.filter(task => task.status === statusFilter);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(task =>
        task.title.toLowerCase().includes(term) ||
        task.description.toLowerCase().includes(term) ||
        (task.assignedToName && task.assignedToName.toLowerCase().includes(term)) ||
        (task.sprintName && task.sprintName.toLowerCase().includes(term))
      );
    }

    setFilteredTasks(result);
  }, [tasks, statusFilter, searchTerm, currentSprint]);

  // Drag and drop handlers
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';

    // Visual feedback for dragging
    e.target.classList.add('opacity-50', 'rotate-2');
  };

  const handleDragEnd = (e) => {
    // Remove visual feedback
    e.target.classList.remove('opacity-50', 'rotate-2');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();

    if (!draggedTask || draggedTask.status === targetStatus) return;

    try {
      await updateTaskStatus(draggedTask.id, {
        status: targetStatus,
        remarks: `Status changed via drag and drop from ${draggedTask.status} to ${targetStatus}`
      });

      // Optimistic UI update
      const updatedTasks = tasks.map(task =>
        task.id === draggedTask.id ? { ...task, status: targetStatus } : task
      );

      setTasks(updatedTasks);
      setDraggedTask(null);
    } catch (error) {
      console.error('Error updating task status via drag and drop:', error);
      fetchTasks(); // Revert to server state on error
    }
  };

  const handleTaskSelect = (task) => {
    setSelectedTask(task);
    setView('detail');
  };

  const handleTaskUpdate = () => {
    if (view === 'detail') {
      // Refresh task details
      setSelectedTask(null);
      setTimeout(() => {
        const updatedTask = tasks.find(t => t.id === selectedTask.id);
        setSelectedTask(updatedTask);
      }, 100);
    } else {
      fetchTasks();
    }
  };

  const handleSprintChange = (sprint) => {
    setCurrentSprint(sprint);
    setView('board');
  };

  const handleExportExcel = () => {
  // Simple implementation - you might want to use a library like xlsx or csv-writer
  const headers = ['Title', 'Description', 'Status', 'Priority', 'Assigned To', 'Due Date', 'Sprint'];
  const csvContent = [
    headers.join(','),
    ...filteredTasks.map(task => [
      `"${task.title?.replace(/"/g, '""')}"`,
      `"${task.description?.replace(/"/g, '""')}"`,
      task.status,
      task.priority,
      `"${task.assignedToName}"`,
      task.dueDate,
      `"${task.sprintName}"`
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `tasks-export-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

  const handleCompleteSprint = async () => {
    if (!currentSprint) {
      console.error('No current sprint selected');
      return;
    }

    try {
      await updateSprintStatus(currentSprint.id, 'COMPLETED');
      fetchSprints();
      fetchTasks();
    } catch (error) {
      console.error('Error completing sprint:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-gray-600">Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header Component */}
        <BoardHeader
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          view={view}
          setView={setView}
          onCreateTask={() => {
            setEditingTask(null);
            setShowTaskForm(true);
          }}
          onExportExcel={handleExportExcel}
          taskCount={filteredTasks.length}
        />

        {/* Sprint Selector */}
        <SprintSelector
          sprints={sprints}
          currentSprint={currentSprint}
          onSprintChange={handleSprintChange}
          onShowSprintManager={() => setShowSprintManager(true)}
        />

        {/* Sprint Progress */}
        {currentSprint && (
          <ErrorBoundary>
            <SprintProgress
              sprint={currentSprint}
              tasks={tasks.filter(task => task.sprintId === currentSprint.id)}
              onCompleteSprint={handleCompleteSprint}
            />
          </ErrorBoundary>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statusColumns.map(column => {
            const columnTasks = filteredTasks.filter(task => task.status === column.key);
            return (
              <div key={column.key} className={`bg-white rounded-lg shadow-sm p-4 ${column.accent} transition-all hover:shadow-md`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{column.title}</p>
                    <p className="text-2xl font-bold text-gray-900">{columnTasks.length}</p>
                    {currentSprint && (
                      <p className="text-xs text-gray-500">
                        {Math.round((columnTasks.length / filteredTasks.length) * 100) || 0}% of sprint
                      </p>
                    )}
                  </div>
                  <div className="p-2 rounded-full bg-gray-100">
                    {column.icon}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Board View */}
        {view === 'board' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {statusColumns.map(column => (
              <StatusColumn
                key={column.key}
                column={column}
                tasks={filteredTasks.filter(task => task.status === column.key)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.key)}
                onTaskSelect={handleTaskSelect}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              />
            ))}
          </div>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Due Date</th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      view="list"
                      onSelect={handleTaskSelect}
                      onDelete={() => handleTaskUpdate()}
                    />
                  ))}
                </tbody>
              </table>
              {filteredTasks.length === 0 && (
                <div className="text-center py-16">
                  <div className="text-gray-300 mb-4 mx-auto" style={{ width: '64px', height: '64px' }}>
                    <ClipboardDocumentIcon />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
                  <p className="text-gray-500 mb-4">Try adjusting your search or create a new task</p>
                  <button
                    onClick={() => setShowTaskForm(true)}
                    className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <PlusIcon className="h-5 w-5" />
                    Create Task
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Task Detail View */}
        {view === 'detail' && selectedTask && (
          <TaskDetails
            task={selectedTask}
            onBack={() => setView('board')}
            onUpdate={handleTaskUpdate}
            onEdit={() => {
              setEditingTask(selectedTask);
              setShowTaskForm(true);
            }}
          />
        )}

        {/* Task Form Modal */}
        {showTaskForm && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop with blur effect */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm transition-opacity"
              onClick={() => setShowTaskForm(false)}
            ></div>

            {/* Modal container */}
            <div className="flex min-h-full items-center justify-center p-4">
              {/* Modal content */}
              <div
                className="relative w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white shadow-xl transition-all"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Content only - header removed from parent */}
                <div className="max-h-[80vh] overflow-y-auto">
                  <CreateTask
                    task={editingTask}
                    sprints={sprints}
                    currentSprint={currentSprint}
                    onSuccess={() => {
                      setShowTaskForm(false);
                      fetchTasks();
                      if (view === 'detail') {
                        setView('board');
                      }
                    }}
                    onCancel={() => setShowTaskForm(false)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sprint Manager Modal */}
        {showSprintManager && (
          <div className="modal-overlay">
            <div className="modal-content max-w-4xl">
              <SprintManager
                sprints={sprints}
                onClose={() => setShowSprintManager(false)}
                onSprintCreated={fetchSprints}
                onSprintUpdated={fetchSprints}
              />
            </div>
          </div>
        )}

        {/* Drag and Drop Hint */}
        {view === 'board' && filteredTasks.length > 0 && (
          <div className="drag-hint">
            <ArrowsRightLeftIcon className="h-5 w-5" />
            <span className="text-sm">Drag and drop to change status</span>
          </div>
        )}
      </div>

      {/* Add global styles for animations */}
      <style>{`
  .modal-overlay {
    position: fixed;
    inset: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    z-index: 50;
    animation: fadeIn 0.2s ease-out;
  }
  
  .modal-content {
    background-color: white;
    border-radius: 1rem;
    width: 100%;
    max-width: 48rem;
    max-height: 90vh;
    overflow-y: auto;
    animation: slideIn 0.3s ease-out;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  }
  
  .drag-hint {
    position: fixed;
    bottom: 1.5rem;
    right: 1.5rem;
    background: linear-gradient(135deg, #3b82f6, #6366f1);
    color: white;
    padding: 0.75rem 1.25rem;
    border-radius: 0.75rem;
    box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.4);
    display: flex;
    align-items: center;
    gap: 0.5rem;
    animation: bounce 2s infinite;
    z-index: 40;
    font-weight: 500;
  }
  
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes slideIn {
    from { 
      transform: translateY(-20px) scale(0.95);
      opacity: 0;
    }
    to { 
      transform: translateY(0) scale(1);
      opacity: 1;
    }
  }
  
  @keyframes bounce {
    0%, 20%, 50%, 80%, 100% {
      transform: translateY(0);
    }
    40% {
      transform: translateY(-10px);
    }
    60% {
      transform: translateY(-5px);
    }
  }

  /* Smooth scrolling for modal content */
  .modal-content::-webkit-scrollbar {
    width: 6px;
  }
  
  .modal-content::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  
  .modal-content::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
  
  .modal-content::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`}</style>
    </div>
  );
};

export default TaskBoard;