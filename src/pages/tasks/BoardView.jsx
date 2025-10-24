import React from 'react';
import TaskCard from './TaskCard';

const BoardView = ({ tasksByStatus, statusColumns, onTaskSelect, setView }) => {
  return (
    <div className="board-view">
      {statusColumns.map(column => (
        <div key={column.key} className="status-column">
          <div className="column-header" style={{ borderTop: `3px solid ${column.color}` }}>
            <h3>{column.title}</h3>
            <span className="task-count">{(tasksByStatus[column.key] || []).length}</span>
          </div>
          <div className="task-cards">
            {(tasksByStatus[column.key] || []).map(task => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onClick={() => {
                  onTaskSelect(task);
                  setView('detail');
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BoardView;