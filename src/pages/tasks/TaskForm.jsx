import React from 'react';
import CreateTask from './CreateTask';
import { createTask, updateTask } from '../../api/taskApi';

const TaskForm = ({ task, sprints, currentSprint, onSuccess, onCancel }) => {
  const isEdit = Boolean(task?.id);

  const handleSubmit = async (formData) => {
    try {
      if (isEdit) {
        await updateTask(task.id, formData);
      } else {
        await createTask(formData);
      }
      onSuccess();
    } catch (error) {
      console.error('Error saving task:', error);
      throw new Error(`Failed to ${isEdit ? 'update' : 'create'} task`);
    }
  };

  return (
    <CreateTask
      initialData={task}
      sprints={sprints}
      currentSprint={currentSprint}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isEdit={isEdit}
    />
  );
};

export default TaskForm;