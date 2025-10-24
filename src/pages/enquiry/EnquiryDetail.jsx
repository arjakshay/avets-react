import { useEffect, useState } from "react";
import { getEnquiryById } from "../../api/enquiryApi";
import { useParams, useNavigate } from "react-router-dom";
import { 
  FiX, 
  FiEdit, 
  FiChevronRight, 
  FiFileText, 
  FiUser, 
  FiMapPin, 
  FiPhone, 
  FiMail, 
  FiDollarSign,
  FiTrendingUp,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiTag
} from "react-icons/fi";

export default function EnquiryDetail() {
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEnquiry = async () => {
      try {
        const response = await getEnquiryById(id);
        setEnquiry(response.data);
      } catch (error) {
        console.error("Error fetching enquiry:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEnquiry();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600">Enquiry not found</p>
          <button
            onClick={() => navigate("/app/enquiries")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Enquiries
          </button>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      "NEW": { color: "bg-blue-100 text-blue-800", icon: FiTag },
      "IN_PROGRESS": { color: "bg-yellow-100 text-yellow-800", icon: FiTrendingUp },
      "QUOTATION_SENT": { color: "bg-purple-100 text-purple-800", icon: FiFileText },
      "FOLLOW_UP": { color: "bg-orange-100 text-orange-800", icon: FiCalendar },
      "CONVERTED": { color: "bg-green-100 text-green-800", icon: FiCheckCircle },
      "LOST": { color: "bg-red-100 text-red-800", icon: FiAlertCircle },
      "ON_HOLD": { color: "bg-gray-100 text-gray-800", icon: FiAlertCircle }
    };

    const { color, icon: Icon } = statusConfig[status] || statusConfig.NEW;
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${color}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.replace("_", " ")}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    if (!amount) return "-";
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/enquiries")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Enquiries
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <FiChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {enquiry.projectName || "Enquiry Details"}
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
                {enquiry.projectName || "Unnamed Project"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {enquiry.offerReference ? `Reference: ${enquiry.offerReference}` : "No reference available"}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(`/app/enquiries/edit/${id}`)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
              >
                <FiEdit className="w-4 h-4 mr-2" />
                Edit Enquiry
              </button>
              <button
                onClick={() => navigate("/app/enquiries")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <FiX className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Project Information Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <FiFileText className="mr-2" />
                  Project Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {enquiry.projectName || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project Type
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {enquiry.projectType || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </p>
                      <div className="mt-1">
                        {getStatusBadge(enquiry.status)}
                      </div>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Project Location
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900 flex items-center">
                      <FiMapPin className="w-4 h-4 mr-1 text-gray-400" />
                      {enquiry.projectLocation || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Offer Reference
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {enquiry.offerReference || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Customer Information Card */}
              <div className="bg-white p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <FiUser className="mr-2" />
                  Customer Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {enquiry.customerName || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Customer ID
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {enquiry.customerId || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Project Value
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900 flex items-center">
                        <span className="w-4 h-4 mr-1 text-gray-400">₹</span>
                        {formatCurrency(enquiry.valueInINR)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Person Card */}
              <div className="bg-white p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <FiUser className="mr-2" />
                  Contact Person Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact Person Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {enquiry.concernPersonName || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900 flex items-center">
                        <FiMail className="w-4 h-4 mr-1 text-gray-400" />
                        {enquiry.concernPersonEmail || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mobile
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900 flex items-center">
                        <FiPhone className="w-4 h-4 mr-1 text-gray-400" />
                        {enquiry.concernPersonMobile || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Information Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <FiTrendingUp className="mr-2" />
                  Additional Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Consultant Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {enquiry.consultantName || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Remarks
                    </p>
                    <p className="mt-1 text-sm text-gray-900 bg-white p-3 rounded-md border border-gray-200 min-h-[80px]">
                      {enquiry.remarks || "No remarks provided"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline or Activity Section can be added here */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Activity Timeline
              </h3>
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <p className="text-sm text-gray-500 text-center py-4">
                  No activity recorded yet.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}