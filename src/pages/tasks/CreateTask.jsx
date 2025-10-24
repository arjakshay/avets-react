import React, { useState, useEffect } from 'react';
import { createTask } from '../../api/taskApi';
import { getEmployees } from '../../api/employeeApi';
import { getSprints } from '../../api/sprintApi';

// SVG Icons (directly embedded)
const PriorityLowIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
  </svg>
);

const PriorityMediumIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
  </svg>
);

const PriorityHighIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
  </svg>
);

const PriorityUrgentIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

const StatusPendingIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const StatusInProgressIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const StatusBlockedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const StatusClosedIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const SprintIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

const CreateTask = ({
  formData: externalFormData,
  setFormData: externalSetFormData,
  loading: externalLoading,
  errors: externalErrors,
  setErrors: externalSetErrors,
  handleSubmit: externalHandleSubmit,
  handleChange: externalHandleChange,
  isEdit = false,
  onSuccess,
  onCancel,
  sprints: externalSprints,
  currentSprint: externalCurrentSprint,
  hideHeader = false, // Add this prop
  readOnly = false // Add this prop
}) => {
  // Use internal state if not provided via props (for create mode)
  const [internalFormData, setInternalFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    dueDate: '',
    priority: 'MEDIUM',
    status: 'PENDING',
    sprintId: externalCurrentSprint?.id || ''
  });
  
  const [internalLoading, setInternalLoading] = useState(false);
  const [internalErrors, setInternalErrors] = useState({});
  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [internalSprints, setInternalSprints] = useState([]);
  const [sprintsLoading, setSprintsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details'); // For tabbed interface

  // Define internal handlers first to avoid reference errors
  const internalHandleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setInternalLoading(true);
    try {
      const payload = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        sprintId: formData.sprintId === 'no-sprint' ? null : formData.sprintId
      };

      await createTask(payload);
      onSuccess();
    } catch (error) {
      console.error('Error creating task:', error);
      setErrors({ submit: 'Failed to create task. Please try again.' });
    } finally {
      setInternalLoading(false);
    }
  };

  const internalHandleChange = (e) => {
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

  // Use external props if provided (for edit mode), otherwise use internal state
  const formData = externalFormData || internalFormData;
  const setFormData = externalSetFormData || setInternalFormData;
  const loading = externalLoading || internalLoading;
  const errors = externalErrors || internalErrors;
  const setErrors = externalSetErrors || setInternalErrors;
  const handleSubmit = externalHandleSubmit || internalHandleSubmit;
  const handleChange = externalHandleChange || internalHandleChange;
  const sprints = externalSprints || internalSprints;

  const priorityOptions = [
    { value: 'LOW', label: 'Low', color: 'text-green-600', bgColor: 'bg-green-100', borderColor: 'border-green-200', icon: <PriorityLowIcon /> },
    { value: 'MEDIUM', label: 'Medium', color: 'text-blue-600', bgColor: 'bg-blue-100', borderColor: 'border-blue-200', icon: <PriorityMediumIcon /> },
    { value: 'HIGH', label: 'High', color: 'text-amber-600', bgColor: 'bg-amber-100', borderColor: 'border-amber-200', icon: <PriorityHighIcon /> },
    { value: 'URGENT', label: 'Urgent', color: 'text-red-600', bgColor: 'bg-red-100', borderColor: 'border-red-200', icon: <PriorityUrgentIcon /> }
  ];

  const statusOptions = [
    { value: 'PENDING', label: 'To Do', color: 'text-gray-600', bgColor: 'bg-gray-100', borderColor: 'border-gray-200', icon: <StatusPendingIcon /> },
    { value: 'IN_PROGRESS', label: 'In Progress', color: 'text-blue-600', bgColor: 'bg-blue-100', borderColor: 'border-blue-200', icon: <StatusInProgressIcon /> },
    { value: 'BLOCKED', label: 'Blocked', color: 'text-amber-600', bgColor: 'bg-amber-100', borderColor: 'border-amber-200', icon: <StatusBlockedIcon /> },
    { value: 'CLOSED', label: 'Done', color: 'text-green-600', bgColor: 'bg-green-100', borderColor: 'border-green-200', icon: <StatusClosedIcon /> }
  ];

  useEffect(() => {
    fetchEmployees();
    if (!externalSprints) {
      fetchSprints();
    }
  }, []);

  const fetchEmployees = async () => {
    try {
      setEmployeesLoading(true);
      const response = await getEmployees();
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      setErrors(prev => ({ ...prev, employees: 'Failed to load employees' }));
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchSprints = async () => {
    try {
      setSprintsLoading(true);
      const response = await getSprints();
      setInternalSprints(response.data.content || response.data || []);
    } catch (error) {
      console.error('Error fetching sprints:', error);
      setErrors(prev => ({ ...prev, sprints: 'Failed to load sprints' }));
    } finally {
      setSprintsLoading(false);
    }
  };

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

  const getEmployeeDisplayName = (employee) => {
    if (employee.firstName && employee.lastName) {
      return `${employee.firstName} ${employee.lastName}`;
    }
    return employee.employeeCode || employee.username || employee.email || 'Unknown Employee';
  };

  const getSprintDisplayName = (sprint) => {
    if (!sprint) return 'No Sprint';
    return `${sprint.name}${sprint.status === 'ACTIVE' ? ' (Active)' : ''}`;
  };

  const getSprintStatusBadge = (sprint) => {
    if (!sprint) return null;
    
    const statusConfig = {
      'PLANNED': { color: 'bg-gray-100 text-gray-800', label: 'Planned' },
      'ACTIVE': { color: 'bg-blue-100 text-blue-800', label: 'Active' },
      'COMPLETED': { color: 'bg-green-100 text-green-800', label: 'Completed' }
    };
    
    const config = statusConfig[sprint.status] || { color: 'bg-gray-100 text-gray-800', label: sprint.status };
    
    return (
      <span className={`ml-2 px-2 py-1 text-xs rounded-full ${config.color}`}>
        {config.label}
      </span>
    );
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-5 text-white">
        <h2 className="text-2xl font-bold">
          {isEdit ? 'Edit Task' : 'Create New Task'}
        </h2>
        <p className="text-blue-100 mt-1">
          {isEdit ? 'Update the task details' : 'Fill in the details to create a new task for your team'}
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex px-6 -mb-px">
          <button
            type="button"
            onClick={() => setActiveTab('details')}
            className={`py-4 px-4 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'details'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Task Details
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`py-4 px-4 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'preview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Preview
          </button>
        </nav>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        {/* Details Tab */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            {/* Title Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter a clear and concise task title..."
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.title ? 'border-red-300 ring-1 ring-red-300' : 'border-gray-300'
                }`}
                disabled={loading}
              />
              {errors.title && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {errors.title}
                </p>
              )}
            </div>

            {/* Description Field */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Describe the task requirements, acceptance criteria, and any other relevant details..."
                className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                  errors.description ? 'border-red-300 ring-1 ring-red-300' : 'border-gray-300'
                }`}
                disabled={loading}
              />
              {errors.description && (
                <p className="mt-2 text-sm text-red-600 flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {errors.description}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sprint Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sprint
                </label>
                <div className="relative">
                  <select
                    name="sprintId"
                    value={formData.sprintId}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors appearance-none"
                    disabled={loading || sprintsLoading}
                  >
                    <option value="">Select a sprint...</option>
                    <option value="no-sprint">No Sprint (Backlog)</option>
                    {sprints.map(sprint => (
                      <option key={sprint.id} value={sprint.id}>
                        {getSprintDisplayName(sprint)}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <SprintIcon />
                  </div>
                </div>
                {sprintsLoading && (
                  <p className="mt-2 text-sm text-gray-500 flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading sprints...
                  </p>
                )}
              </div>

              {/* Assigned To Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Assign To
                </label>
                <div className="relative">
                  <select
                    name="assignedTo"
                    value={formData.assignedTo}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors appearance-none"
                    disabled={loading || employeesLoading}
                  >
                    <option value="">Select an employee...</option>
                    {employees.map(employee => (
                      <option key={employee.id} value={employee.employeeCode}>
                        {getEmployeeDisplayName(employee)}
                        {employee.department && ` - ${employee.department}`}
                        {employee.designation && ` (${employee.designation})`}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <UserIcon />
                  </div>
                </div>
                {employeesLoading && (
                  <p className="mt-2 text-sm text-gray-500 flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Loading employees...
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Due Date Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Due Date
                </label>
                <div className="relative">
                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                      errors.dueDate ? 'border-red-300 ring-1 ring-red-300' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <CalendarIcon />
                  </div>
                </div>
                {errors.dueDate && (
                  <p className="mt-2 text-sm text-red-600 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {errors.dueDate}
                  </p>
                )}
              </div>

              {/* Empty div to maintain grid layout */}
              <div></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Priority Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Priority
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {priorityOptions.map(option => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, priority: option.value }))}
                      className={`p-3 rounded-lg border-2 transition-all duration-200 flex items-center justify-center ${
                        formData.priority === option.value
                          ? `${option.borderColor} ${option.bgColor} ring-2 ring-offset-1 ring-blue-300 shadow-sm`
                          : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
                      }`}
                      disabled={loading}
                    >
                      <span className={`mr-2 ${option.color}`}>
                        {option.icon}
                      </span>
                      <span className={`text-sm font-medium ${option.color}`}>
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Status
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {statusOptions.map(option => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, status: option.value }))}
                      className={`p-3 rounded-lg border-2 transition-all duration-200 flex items-center justify-center ${
                        formData.status === option.value
                          ? `${option.borderColor} ${option.bgColor} ring-2 ring-offset-1 ring-blue-300 shadow-sm`
                          : 'border-gray-200 hover:border-gray-300 bg-white hover:shadow-sm'
                      }`}
                      disabled={loading}
                    >
                      <span className={`mr-2 ${option.color}`}>
                        {option.icon}
                      </span>
                      <span className={`text-sm font-medium ${option.color}`}>
                        {option.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Preview Tab */}
        {activeTab === 'preview' && (
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Task Preview</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{formData.title || "Untitled Task"}</h4>
                  {formData.sprintId && (
                    <div className="mt-1 flex items-center">
                      <SprintIcon className="h-4 w-4 text-gray-500 mr-1" />
                      <span className="text-sm text-gray-600">
                        {formData.sprintId === 'no-sprint' 
                          ? 'Backlog' 
                          : getSprintDisplayName(sprints.find(s => s.id === formData.sprintId))
                        }
                      </span>
                      {formData.sprintId !== 'no-sprint' && 
                        getSprintStatusBadge(sprints.find(s => s.id === formData.sprintId))
                      }
                    </div>
                  )}
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  formData.priority === 'URGENT' ? 'bg-red-100 text-red-800' :
                  formData.priority === 'HIGH' ? 'bg-amber-100 text-amber-800' :
                  formData.priority === 'MEDIUM' ? 'bg-blue-100 text-blue-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {formData.priority}
                </div>
              </div>

              {formData.description && (
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Description</h5>
                  <p className="text-gray-600 whitespace-pre-wrap">{formData.description}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center">
                  <span className="text-gray-500 w-24">Status:</span>
                  <span className="font-medium text-gray-900 flex items-center">
                    {statusOptions.find(s => s.value === formData.status)?.icon}
                    <span className="ml-2">{statusOptions.find(s => s.value === formData.status)?.label}</span>
                  </span>
                </div>
                
                <div className="flex items-center">
                  <span className="text-gray-500 w-24">Assigned To:</span>
                  <span className="font-medium text-gray-900 flex items-center">
                    <UserIcon className="h-4 w-4 mr-2" />
                    {formData.assignedTo ? (
                      employees.find(e => e.employeeCode === formData.assignedTo) 
                        ? getEmployeeDisplayName(employees.find(e => e.employeeCode === formData.assignedTo))
                        : formData.assignedTo
                    ) : 'Unassigned'}
                  </span>
                </div>
                
                <div className="flex items-center">
                  <span className="text-gray-500 w-24">Due Date:</span>
                  <span className="font-medium text-gray-900 flex items-center">
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    {formData.dueDate ? new Date(formData.dueDate).toLocaleDateString() : 'Not set'}
                  </span>
                </div>
                
                <div className="flex items-center">
                  <span className="text-gray-500 w-24">Created:</span>
                  <span className="font-medium text-gray-900">
                    {new Date().toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {errors.submit && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center mt-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-red-600 text-sm">{errors.submit}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex justify-between items-center pt-6 mt-6 border-t border-gray-200">
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'details' ? 'preview' : 'details')}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium text-sm"
            >
              {activeTab === 'details' ? 'Preview Task' : 'Edit Details'}
            </button>
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 font-medium disabled:opacity-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-200 font-medium disabled:opacity-70 disabled:cursor-not-allowed flex items-center shadow-md hover:shadow-lg"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEdit ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {isEdit ? 'Update Task' : 'Create Task'}
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateTask;