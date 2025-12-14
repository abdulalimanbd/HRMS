import React from 'react';
import { Eye, Edit, Trash2, Printer } from 'lucide-react';

const ActionButtons = ({ onView, onEdit, onDelete, onPrint }) => {
  return (
    <div className="flex items-center gap-2">
      {onView && (
        <button onClick={onView} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100" title="View Details">
          <Eye size={16} />
        </button>
      )}
      {onEdit && (
        <button onClick={onEdit} className="p-2 bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100" title="Edit">
          <Edit size={16} />
        </button>
      )}
      {onPrint && (
        <button onClick={onPrint} className="p-2 bg-gray-50 text-gray-700 rounded hover:bg-gray-200" title="Print">
          <Printer size={16} />
        </button>
      )}
      {onDelete && (
        <button onClick={onDelete} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Delete">
          <Trash2 size={16} />
        </button>
      )}
    </div>
  );
};

export default ActionButtons;