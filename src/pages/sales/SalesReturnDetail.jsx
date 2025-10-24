import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSalesReturnById } from "../../api/salesReturnApi";
import { ChevronRight, X, Printer } from "lucide-react";

export default function SalesReturnDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [salesReturn, setSalesReturn] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      setLoading(true);
      getSalesReturnById(id)
        .then((res) => {
          setSalesReturn(res.data);
        })
        .catch((error) => {
          console.error("Error fetching sales return:", error);
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!salesReturn) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Sales Return Not Found</h2>
          <button
            onClick={() => navigate("/app/sales-returns")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Sales Returns
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/sales-returns")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Sales Returns
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  Return #{salesReturn.returnNumber}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Sales Return #{salesReturn.returnNumber}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Created on {new Date(salesReturn.createdAt).toLocaleDateString()} by {salesReturn.createdBy}
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => window.print()}
                className="flex items-center text-gray-600 hover:text-gray-800 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print
              </button>
              <button
                onClick={() => navigate("/app/sales-returns")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Return Number</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2 bg-gray-50">
                    {salesReturn.returnNumber}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Return Date</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2">
                    {new Date(salesReturn.returnDate).toLocaleDateString()}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sales Invoice</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2">
                    {salesReturn.invoiceNumber}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2">
                    {salesReturn.customerName}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2">
                    {salesReturn.status || "Processed"}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Return Reason</label>
                  <div className="w-full border border-gray-200 rounded-md px-3 py-2 min-h-[40px]">
                    {salesReturn.returnReason || "N/A"}
                  </div>
                </div>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Return Items</h3>
                <span className="text-sm text-gray-500">
                  {salesReturn.items?.length || 0} item{(salesReturn.items?.length || 0) !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-gray-100 rounded-md text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-5">Product</div>
                  <div className="text-center col-span-2">Quantity</div>
                  <div className="text-center col-span-2">Unit Price</div>
                  <div className="text-center col-span-3">Total Amount</div>
                </div>

                {salesReturn.items?.map((item, index) => (
                  <div key={index} className="grid grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                    <div className="col-span-5">
                      <div className="font-medium">
                        {item.productName} {item.productCode && `(${item.productCode})`}
                      </div>
                    </div>
                    
                    <div className="text-center col-span-2">
                      {item.returnQuantity}
                    </div>
                    
                    <div className="text-center col-span-2">
                      ₹{item.unitPrice?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                    
                    <div className="text-center col-span-3 font-medium">
                      ₹{(item.returnQuantity * item.unitPrice)?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center border-t border-gray-200 pt-6 gap-4">
              <div className="text-lg font-semibold order-2 md:order-1">
                Total Return Amount: <span className="text-green-600">₹{salesReturn.totalReturnValue?.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              <button
                onClick={() => navigate(`/app/sales-returns/edit/${id}`)}
                className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-w-32 order-1 md:order-2"
              >
                Edit Return
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}