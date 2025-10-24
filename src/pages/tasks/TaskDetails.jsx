import React, { useState, useEffect } from 'react';
import {
  getTaskById,
  updateTaskStatus,
  deleteTask,
  getTaskComments,
  addTaskComment,
  getTaskHistory
} from '../../api/taskApi';
import CommentSection from './CommentSection';
import HistoryTimeline from './HistoryTimeline';
import StatusUpdateModal from './StatusUpdateModal';
import CommentModal from './CommentModal';
import EditTask from './EditTask';
import { ChevronRight, X, Edit, Calendar, User, Hash, Clock, AlertCircle, CheckCircle, FileText } from 'lucide-react';

const TaskDetails = ({ task: initialTask, onBack, onUpdate, onEdit }) => {
  const [task, setTask] = useState(initialTask);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    fetchTaskDetails();
  }, [initialTask.id]);

  const fetchTaskDetails = async () => {
    setLoading(true);
    try {
      const [taskResponse, commentsResponse, historyResponse] = await Promise.all([
        getTaskById(initialTask.id),
        getTaskComments(initialTask.id),
        getTaskHistory(initialTask.id)
      ]);

      setTask(taskResponse.data);
      setComments(commentsResponse.data);
      setHistory(historyResponse.data);
    } catch (error) {
      console.error('Error fetching task details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus, remarks) => {
    try {
      await updateTaskStatus(task.id, { status: newStatus, remarks });
      setShowStatusModal(false);
      fetchTaskDetails();
      onUpdate();
    } catch (error) {
      console.error('Error updating task status:', error);
    }
  };

  const handleAddComment = async (comment) => {
    try {
      await addTaskComment(task.id, { comment });
      setShowCommentModal(false);
      fetchTaskDetails();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await deleteTask(task.id);
      onBack();
      onUpdate();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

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

  const statusIcons = {
    PENDING: <FileText className="w-4 h-4 mr-1" />,
    IN_PROGRESS: <Clock className="w-4 h-4 mr-1" />,
    BLOCKED: <AlertCircle className="w-4 h-4 mr-1" />,
    CLOSED: <CheckCircle className="w-4 h-4 mr-1" />
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-lg text-gray-600">Task not found</p>
          <button
            onClick={onBack}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Task Board
          </button>
        </div>
      </div>
    );
  }

  const isEditable = task.status !== 'CLOSED';

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={onBack}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Task Board
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  TASK-{task.id}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {task.title}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Created by {task.createdByUserId} • {new Date(task.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => isEditable && setShowEditModal(true)}
                disabled={!isEditable}
                className={`flex items-center px-4 py-2 rounded-md shadow-sm text-sm ${
                  isEditable
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Task
              </button>
              <button
                onClick={onBack}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Task Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-600" />
                  Task Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Task ID
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        TASK-{task.id}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </p>
                      <p className="mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]} border`}
                        >
                          {statusIcons[task.status]}
                          {task.status.replace('_', ' ')}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </p>
                      <p className="mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[task.priority]} border`}
                        >
                          {task.priority}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Calendar className="w-3 h-3 mr-1" /> Due Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {task.dueDate ? (
                          <span className={new Date(task.dueDate) < new Date() ? 'text-red-600' : 'text-gray-900'}>
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-gray-500">No due date</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {task.description && (
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </p>
                      <p className="mt-1 text-sm text-gray-900 bg-white p-3 rounded-md border border-gray-200">
                        {task.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Assignment Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  Assignment Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned To
                    </p>
                    <div className="mt-1 flex items-center">
                      {task.assignedToName ? (
                        <>
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-medium mr-3 border border-blue-200">
                            <User className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {task.assignedToName}
                          </span>
                        </>
                      ) : (
                        <span className="text-sm text-gray-500">Unassigned</span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created By
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {task.createdByUserId}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created On
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Updated
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {new Date(task.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Sprint
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {task.sprintName || 'No sprint'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comments and History Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">
                    Comments
                  </h3>
                  <span className="text-sm text-gray-500">
                    {comments.length} comments
                  </span>
                </div>
                <CommentSection
                  comments={comments}
                  onAddComment={() => setShowCommentModal(true)}
                />
              </div>

              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">
                    History
                  </h3>
                  <span className="text-sm text-gray-500">
                    {history.length} items
                  </span>
                </div>
                <HistoryTimeline history={history} />
              </div>
            </div>

            {/* Summary Section */}
            {/* <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                Task Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[task.status]}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[task.priority]}`}>
                      {task.priority}
                    </span>
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comments
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {comments.length}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    History Items
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {history.length}
                  </p>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </div>

      {/* Modals */}
      <StatusUpdateModal
        isOpen={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        currentStatus={task.status}
        onUpdate={handleStatusUpdate}
      />

      <CommentModal
        isOpen={showCommentModal}
        onClose={() => setShowCommentModal(false)}
        onAddComment={handleAddComment}
      />

      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 flex justify-between items-center px-6 py-4">
            </div>
            <div className="p-6">
              <EditTask
                task={task}
                onSuccess={() => {
                  setShowEditModal(false);
                  fetchTaskDetails();
                  onUpdate();
                }}
                onCancel={() => setShowEditModal(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetails;