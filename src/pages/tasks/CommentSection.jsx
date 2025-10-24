import React from 'react';

const CommentSection = ({ comments, onAddComment }) => {
  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <span className="mr-2">💬</span>
          Comments ({comments.length})
        </h3>
        <button
          onClick={onAddComment}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + Add Comment
        </button>
      </div>

      <div className="space-y-4">
        {comments.length > 0 ? (
          comments.map(comment => (
            <div key={comment.id} className="bg-white p-4 rounded-lg shadow-xs border border-gray-200">
              <p className="text-gray-800 mb-3">{comment.comment}</p>
              <div className="flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center">
                  <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-800 font-medium mr-2">
                    {comment.createdByUserId?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span>By {comment.createdByUserId || 'Unknown'}</span>
                </div>
                <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-3">💬</div>
            <p className="text-gray-500 mb-4">No comments yet</p>
            <button
              onClick={onAddComment}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add first comment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommentSection;