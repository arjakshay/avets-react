import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSalesOrderById } from "../../api/salesApi";
import { getEnquiryByReference } from "../../api/enquiryApi"; // You'll need to create this API function
import { X, Edit, ChevronRight, User, Hash, Mail, Phone, MapPin, FileText, Building, Calendar, DollarSign } from "lucide-react";

export default function SalesOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [so, setSo] = useState(null);
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enquiryLoading, setEnquiryLoading] = useState(false);

  useEffect(() => {
    const fetchSalesOrder = async () => {
      try {
        const response = await getSalesOrderById(id);
        setSo(response.data);
        
        // If there's an enquiry reference, fetch enquiry details
        if (response.data.enquiryReference) {
          setEnquiryLoading(true);
          try {
            const enquiryResponse = await getEnquiryByReference(response.data.enquiryReference);
            setEnquiry(enquiryResponse.data);
          } catch (error) {
            console.error("Error fetching enquiry:", error);
          } finally {
            setEnquiryLoading(false);
          }
        }
      } catch (error) {
        console.error("Error fetching sales order:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalesOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!so) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600">Sales Order not found</p>
          <button
            onClick={() => navigate("/app/sales-orders")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Sales Orders
          </button>
        </div>
      </div>
    );
  }

  const isEditable = so.status === "Open";

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/sales-orders")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Sales Orders
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {so.soNumber}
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
                Sales Order #{so.soNumber}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {so.customer?.customerName || "No customer specified"}
                {so.enquiryReference && ` • Converted from Enquiry: ${so.enquiryReference}`}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => isEditable && navigate(`/app/sales-orders/edit/${id}`)}
                disabled={!isEditable}
                className={`flex items-center px-4 py-2 rounded-md shadow-sm text-sm ${
                  isEditable
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit SO
              </button>
              <button
                onClick={() => navigate("/app/sales-orders")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            {/* Enquiry Reference Section - Only show if enquiry reference exists */}
            {so.enquiryReference && (
              <div className="mb-8 bg-blue-50 p-5 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-800 mb-4 pb-2 border-b border-blue-200 flex items-center">
                  <FileText className="w-5 h-5 mr-2 text-blue-600" />
                  Linked Enquiry Reference
                </h3>
                
                {enquiryLoading ? (
                  <div className="flex justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                          Offer Reference
                        </p>
                        <p className="mt-1 text-lg font-bold text-blue-800">
                          {so.enquiryReference}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                            <Building className="w-3 h-3 mr-1" /> Project
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {enquiry?.projectName || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                            <MapPin className="w-3 h-3 mr-1" /> Location
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {enquiry?.projectLocation || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Project Type
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {enquiry?.projectType || "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Consultant
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {enquiry?.consultantName || "N/A"}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                            <DollarSign className="w-3 h-3 mr-1" /> Enquiry Value
                          </p>
                          <p className="mt-1 text-sm font-bold text-gray-900">
                            {enquiry?.valueInINR ? `₹${enquiry.valueInINR.toLocaleString()}` : "N/A"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                            <Calendar className="w-3 h-3 mr-1" /> Created
                          </p>
                          <p className="mt-1 text-sm font-medium text-gray-900">
                            {enquiry?.createdAt ? new Date(enquiry.createdAt).toLocaleDateString() : "N/A"}
                          </p>
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Concern Person
                        </p>
                        <div className="mt-1 grid grid-cols-1 gap-1">
                          <p className="text-sm font-medium text-gray-900">
                            {enquiry?.concernPersonName || "N/A"}
                          </p>
                          {enquiry?.concernPersonEmail && (
                            <p className="text-xs text-gray-600">
                              {enquiry.concernPersonEmail}
                            </p>
                          )}
                          {enquiry?.concernPersonMobile && (
                            <p className="text-xs text-gray-600">
                              {enquiry.concernPersonMobile}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Remarks
                        </p>
                        <p className="mt-1 text-sm text-gray-700 bg-white p-2 rounded border border-gray-200">
                          {enquiry?.remarks || "No remarks provided"}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="mt-4 p-3 bg-blue-100 rounded-md">
                  <p className="text-xs text-blue-700">
                    <strong>Note:</strong> This sales order was converted from enquiry reference {so.enquiryReference}.
                    {enquiry?.projectName && ` Project: ${enquiry.projectName}`}
                  </p>
                </div>
              </div>
            )}

            {/* Rest of the component remains the same */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Order Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                  Order Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        SO Number
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.soNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </p>
                      <p className="mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            so.status === "Completed"
                              ? "bg-green-100 text-green-800"
                              : so.status === "Pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : so.status === "Open"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {so.status}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.orderDate}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reference
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.orderReference || "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Value
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      ₹{so.totalValue?.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              {/* Customer Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  Customer Information
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer Name
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {so.customer?.customerName || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Hash className="w-3 h-3 mr-1" /> Customer ID
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.customer?.customerId || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Hash className="w-3 h-3 mr-1" /> GST Number
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.customer?.gstId || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Mail className="w-3 h-3 mr-1" /> Email
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.customer?.email || "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Phone className="w-3 h-3 mr-1" /> Phone
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {so.customer?.contactNo || "-"}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                      <MapPin className="w-3 h-3 mr-1" /> Address
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {so.customer?.address ? (
                        <>
                          {so.customer.address}
                          {so.customer.city && `, ${so.customer.city}`}
                          {so.customer.state && `, ${so.customer.state}`}
                          {so.customer.pinCode && ` - ${so.customer.pinCode}`}
                        </>
                      ) : "-"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Line Items Section */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">
                  Line Items
                </h3>
                <span className="text-sm text-gray-500">
                  {so.items?.length || 0} items
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Product
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Ordered Qty
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Shipped Qty
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        UOM
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Rate
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Total
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        GST %
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Remarks
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {so.items?.map((item, idx) => {
                      const total = (item.orderedQuantity || 0) * (item.costPerUnit || 0);
                      return (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">
                              {item.product?.productName || "-"}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.orderedQuantity}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.shippedQuantity || 0}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.product?.uom || "-"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            ₹{item.costPerUnit?.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ₹{total.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.gstPercent}%
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.remarks || "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary Section */}
            <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                Order Summary
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Items
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {so.items?.length || 0}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ordered Qty
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {so.items
                      ?.reduce((sum, item) => sum + (item.orderedQuantity || 0), 0)
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Shipped Qty
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {so.items
                      ?.reduce((sum, item) => sum + (item.shippedQuantity || 0), 0)
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subtotal
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₹
                    {so.items
                      ?.reduce(
                        (sum, item) => sum + item.orderedQuantity * item.costPerUnit,
                        0
                      )
                      ?.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-md shadow-sm border border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total with GST
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    ₹{so.totalValue?.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}