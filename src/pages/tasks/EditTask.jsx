import React, { useState, useEffect } from 'react';
import { updateTask } from '../../api/taskApi';
import CreateTask from './CreateTask';
import { useAuth } from '../../context/AuthContext';

const EditTask = ({ task, onSuccess, onCancel, sprints, hideHeader = true }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    priority: 'MEDIUM',
    status: 'PENDING',
    sprintId: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isCreator, setIsCreator] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (task) {
      console.log('Task data:', task); // Debug log to see the actual structure

      // Use assignedToEmployeeCode directly from the response
      const assignedToCode = task.assignedToEmployeeCode || '';

      // Handle sprintId - could be null, undefined, or a number
      let sprintIdValue = '';
      if (task.sprintId) {
        sprintIdValue = task.sprintId.toString(); // Convert to string for the select input
      } else if (task.sprintId === null || task.sprintId === undefined) {
        sprintIdValue = 'no-sprint';
      }

      // Format dueDate for datetime-local input
      let formattedDueDate = '';
      if (task.dueDate) {
        const date = new Date(task.dueDate);
        formattedDueDate = date.toISOString().slice(0, 16);
      }

      setFormData({
        title: task.title || '',
        description: task.description || '',
        assignedTo: assignedToCode,
        dueDate: formattedDueDate,
        priority: task.priority || 'MEDIUM',
        status: task.status || 'PENDING',
        sprintId: sprintIdValue
      });

      // Check if current user is the task creator
      const currentUserIsCreator = user?.userId === task.createdByUserId;
      setIsCreator(currentUserIsCreator);

      console.log('Form data set:', { // Debug log
        assignedTo: assignedToCode,
        sprintId: sprintIdValue,
        dueDate: formattedDueDate,
        isCreator: currentUserIsCreator
      });
    }
  }, [task, user]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.dueDate && new Date(formData.dueDate) < new Date()) {
      newErrors.dueDate = 'Due date cannot be in the past';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (!isCreator) {
      setErrors({ submit: 'Only the task creator can update task details.' });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        assignedTo: formData.assignedTo || null,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        priority: formData.priority,
        status: formData.status,
        sprintId: formData.sprintId === 'no-sprint' ? null : (formData.sprintId ? parseInt(formData.sprintId) : null)
      };

      console.log('Update payload:', payload); // Debug log

      await updateTask(task.id, payload);
      onSuccess();
    } catch (error) {
      console.error('Error updating task:', error);
      if (error.response?.status === 400) {
        setErrors({ submit: 'Only the task creator can update task details.' });
      } else {
        setErrors({ submit: 'Failed to update task. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  return (
    <div>
      {!isCreator && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-yellow-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="text-yellow-800 font-medium">View Only Mode</span>
          </div>
          <p className="text-yellow-700 text-sm mt-1">
            You are not the creator of this task. You can view the details but cannot make changes.
          </p>
        </div>
      )}
      
      <CreateTask
        formData={formData}
        setFormData={setFormData}
        loading={loading}
        errors={errors}
        setErrors={setErrors}
        handleSubmit={handleSubmit}
        handleChange={handleChange}
        isEdit={true}
        onSuccess={onSuccess}
        onCancel={onCancel}
        readOnly={!isCreator}
        sprints={sprints}
        hideHeader={hideHeader}
        assignedToName={task?.assignedToName} // Pass the assigned name for display
      />
    </div>
  );
};

export default EditTask;