import { FiCheckCircle, FiXCircle, FiClock, FiTrendingUp, FiMail, FiPause, FiAlertCircle } from "react-icons/fi";

const StatusBadge = ({ status }) => {
  const getStatusConfig = (status) => {
    const config = {
      NEW: {
        color: "bg-amber-100 text-amber-800",
        icon: <FiClock className="mr-1" size={12} />,
        label: "New"
      },
      IN_PROGRESS: {
        color: "bg-purple-100 text-purple-800",
        icon: <FiTrendingUp className="mr-1" size={12} />,
        label: "In Progress"
      },
      QUOTATION_SENT: {
        color: "bg-blue-100 text-blue-800",
        icon: <FiMail className="mr-1" size={12} />,
        label: "Quotation Sent"
      },
      FOLLOW_UP: {
        color: "bg-indigo-100 text-indigo-800",
        icon: <FiAlertCircle className="mr-1" size={12} />,
        label: "Follow Up"
      },
      CONVERTED: {
        color: "bg-green-100 text-green-800",
        icon: <FiCheckCircle className="mr-1" size={12} />,
        label: "Converted"
      },
      LOST: {
        color: "bg-red-100 text-red-800",
        icon: <FiXCircle className="mr-1" size={12} />,
        label: "Lost"
      },
      ON_HOLD: {
        color: "bg-gray-100 text-gray-800",
        icon: <FiPause className="mr-1" size={12} />,
        label: "On Hold"
      }
    };

    return config[status] || {
      color: "bg-gray-100 text-gray-800",
      icon: <FiAlertCircle className="mr-1" size={12} />,
      label: status
    };
  };

  const { color, icon, label } = getStatusConfig(status);

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {icon}
      {label}
    </span>
  );
};

export default StatusBadge;