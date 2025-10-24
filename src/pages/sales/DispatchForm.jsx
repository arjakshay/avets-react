import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getDispatchById,
  createDispatch,
  updateDispatch,
} from "../../api/dispatchApi";
import { getCustomers } from "../../api/customerApi";
import { getSalesOrdersByCustomer } from "../../api/salesApi";
import { X, ChevronRight } from "lucide-react";
import Select from "react-select";
import makeAnimated from "react-select/animated";

export default function DispatchForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const animatedComponents = makeAnimated();

  const [dispatch, setDispatch] = useState({
    customerId: "",
    salesOrderId: "",
    dispatchDate: new Date().toISOString().split("T")[0],
    customerName: "",
    soNumber: "",
    transport: "",
    loadingPackagingForwarding: "",
    unloadingStorage: "",
    shippingAddress: {
      address: "",
      city: "",
      state: "",
      pinCode: "",
      contactNo: ""
    },
    items: [],
  });

  const [customerList, setCustomerList] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [soLoading, setSoLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      loadDispatch();
    } else {
      loadCustomers();
    }
  }, [id]);

  const loadDispatch = async () => {
    setLoading(true);
    try {
      const res = await getDispatchById(id);
      const data = res.data;

      setDispatch({
        customerId: data.customer?.id || "",
        customerName: data.customer?.customerName || "",
        salesOrderId: data.salesOrder?.id || "",
        soNumber: data.salesOrder?.soNumber || "",
        dispatchDate: data.dispatchDate?.split("T")[0] || "",
        transport: data.transport || "",
        loadingPackagingForwarding: data.loadingPackagingForwarding || "",
        unloadingStorage: data.unloadingStorage || "",
        shippingAddress: data.shippingAddress || {
          address: data.customer?.address || "",
          city: data.customer?.city || "",
          state: data.customer?.state || "",
          pinCode: data.customer?.pinCode || "",
          contactNo: data.customer?.contactNo || ""
        },
        items: data.items?.map((item) => ({
          productId: item.product?.id || "",
          productName: item.product?.productName || "",
          location: item.locationName || "",
          quantity: item.quantity || 0,
          remainingQty: item.remainingQty || item.quantity || 0,
        })) || [],
      });
    } catch (err) {
      console.error("Failed to load dispatch", err);
    } finally {
      setLoading(false);
    }
  };

  const loadCustomers = async () => {
    try {
      const res = await getCustomers();
      const formatted = res.data.map((c) => ({
        value: c.id,
        label: c.customerName,
        ...c
      }));
      setCustomerList(formatted);
    } catch (err) {
      console.error("Failed to load customers", err);
    }
  };

  const loadSalesOrders = async (customerId) => {
    setSoLoading(true);
    try {
      const res = await getSalesOrdersByCustomer(customerId);
      if (Array.isArray(res.data)) {
        const formatted = res.data.map((so) => ({
          value: so.id,
          label: `${so.soNumber} - ${so.orderReference}`,
          ...so,
        }));
        setSalesOrders(formatted);
      } else {
        setSalesOrders([]);
      }
    } catch (err) {
      console.error("Failed to load sales orders", err);
      setSalesOrders([]);
    } finally {
      setSoLoading(false);
    }
  };

  const handleCustomerChange = async (selectedOption) => {
    const customerId = selectedOption?.value || "";
    const customerData = selectedOption || {};
    
    setDispatch((prev) => ({
      ...prev,
      customerId,
      salesOrderId: "",
      soNumber: "",
      customerName: selectedOption?.label || "",
      shippingAddress: {
        address: customerData.address || "",
        city: customerData.city || "",
        state: customerData.state || "",
        pinCode: customerData.pinCode || "",
        contactNo: customerData.contactNo || ""
      },
      items: [],
    }));
    setSalesOrders([]);
    if (customerId) await loadSalesOrders(customerId);
  };

  const handleSalesOrderChange = (selectedOption) => {
    const order = selectedOption
      ? salesOrders.find((so) => so.value === selectedOption.value)
      : null;
    if (order) {
      const items = (order.items || [])
        .filter((item) => (item.orderedQuantity ?? 0) > (item.shippedQuantity ?? 0))
        .map((item) => {
          const ordered = item.orderedQuantity ?? 0;
          const shipped = item.shippedQuantity ?? 0;
          const remaining = ordered - shipped;

          return {
            productId: item.product?.id,
            productName: item.product?.productName,
            location: item.product?.locationWiseQty?.[0]?.locationName || "",
            quantity: 0,
            remainingQty: remaining > 0 ? remaining : 0,
          };
        });

      setDispatch((prev) => ({
        ...prev,
        salesOrderId: order.id,
        soNumber: order.soNumber,
        items,
      }));
    }
  };

  const handleShippingAddressChange = (field, value) => {
    setDispatch((prev) => ({
      ...prev,
      shippingAddress: {
        ...prev.shippingAddress,
        [field]: value
      }
    }));
  };

  const handleItemChange = (index, field, value) => {
    setDispatch((prev) => {
      const items = [...prev.items];
      if (field === "quantity") {
        const qty = parseInt(value || 0);
        const maxQty = items[index].remainingQty ?? Infinity;

        items[index].quantity = qty;

        setErrors((prevErrors) => ({
          ...prevErrors,
          [index]: qty > maxQty ? `Cannot dispatch more than ${maxQty}` : "",
        }));
      } else {
        items[index][field] = value;
      }
      return { ...prev, items };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Object.values(errors).some((err) => err)) {
      alert("Please fix validation errors before submitting.");
      return;
    }

    const filteredItems = dispatch.items
      .filter((i) => i.quantity > 0)
      .map((i) => ({
        productId: i.productId,
        quantity: parseInt(i.quantity, 10),
        location: i.location,
      }));

    if (filteredItems.length === 0) {
      alert("Please enter quantity for at least one product.");
      return;
    }

    const payload = {
      salesOrderId: dispatch.salesOrderId,
      dispatchDate: dispatch.dispatchDate,
      transport: dispatch.transport,
      loadingPackagingForwarding: dispatch.loadingPackagingForwarding,
      unloadingStorage: dispatch.unloadingStorage,
      shippingAddress: dispatch.shippingAddress,
      items: filteredItems,
    };

    try {
      setLoading(true);
      if (isEdit) {
        await updateDispatch(id, payload);
      } else {
        await createDispatch(payload);
      }
      navigate("/app/dispatches");
    } catch (err) {
      console.error("Failed to save dispatch", err);
      alert("Failed to save dispatch.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !dispatch.customerId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/dispatches")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-indigo-600"
              >
                Dispatches
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {isEdit ? `Edit Dispatch #${id}` : "Create New Dispatch"}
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
                {isEdit ? `Edit Dispatch #${id}` : "Create New Dispatch"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isEdit
                  ? "Update the dispatch details"
                  : "Fill in the details to create a new dispatch"}
              </p>
            </div>
            <button
              onClick={() => navigate("/app/dispatches")}
              className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
            >
              <X className="w-4 h-4 mr-2" />
              Close
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                {/* Dispatch Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dispatch Date</label>
                  <input
                    type="date"
                    value={dispatch.dispatchDate}
                    onChange={(e) =>
                      setDispatch((prev) => ({ ...prev, dispatchDate: e.target.value }))
                    }
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {/* Customer */}
                {isEdit ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                      <p className="font-medium">{dispatch.customerName}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <Select
                      options={customerList}
                      value={customerList.find((c) => c.value === dispatch.customerId) || null}
                      onChange={handleCustomerChange}
                      placeholder="Select customer..."
                      isClearable
                      components={animatedComponents}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      styles={{
                        control: (base) => ({
                          ...base,
                          minHeight: '42px',
                          borderColor: '#d1d5db',
                          '&:hover': {
                            borderColor: '#d1d5db'
                          }
                        })
                      }}
                    />
                  </div>
                )}

                {/* Sales Order */}
                {isEdit ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Sales Order</label>
                    <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                      <p className="font-medium">{dispatch.soNumber}</p>
                    </div>
                  </div>
                ) : (
                  dispatch.customerId && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Sales Order</label>
                      {soLoading ? (
                        <div className="text-sm text-gray-500 py-2">Loading sales orders...</div>
                      ) : salesOrders.length === 0 ? (
                        <div className="text-sm text-red-500 py-2">No sales orders available for this customer</div>
                      ) : (
                        <Select
                          options={salesOrders}
                          value={salesOrders.find((so) => so.value === dispatch.salesOrderId) || null}
                          onChange={handleSalesOrderChange}
                          placeholder="Select sales order..."
                          isClearable
                          components={animatedComponents}
                          className="react-select-container"
                          classNamePrefix="react-select"
                          styles={{
                            control: (base) => ({
                              ...base,
                              minHeight: '42px',
                              borderColor: '#d1d5db',
                              '&:hover': {
                                borderColor: '#d1d5db'
                              }
                            })
                          }}
                        />
                      )}
                    </div>
                  )
                )}

                {/* New Fields Section */}
                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700">Additional Information</h3>
                  
                  {/* Transport */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Transport</label>
                    <input
                      type="text"
                      value={dispatch.transport}
                      onChange={(e) => setDispatch(prev => ({ ...prev, transport: e.target.value }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Enter transport details"
                    />
                  </div>

                  {/* Loading/Packaging/Forwarding */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Loading/Packaging/Forwarding</label>
                    <textarea
                      value={dispatch.loadingPackagingForwarding}
                      onChange={(e) => setDispatch(prev => ({ ...prev, loadingPackagingForwarding: e.target.value }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Enter loading, packaging, and forwarding details"
                      rows="3"
                    />
                  </div>

                  {/* Unloading & Storage */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Unloading & Storage</label>
                    <textarea
                      value={dispatch.unloadingStorage}
                      onChange={(e) => setDispatch(prev => ({ ...prev, unloadingStorage: e.target.value }))}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Enter unloading and storage details"
                      rows="3"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address Section */}
              <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-200">
                  Shipping Address
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <textarea
                      value={dispatch.shippingAddress.address}
                      onChange={(e) => handleShippingAddressChange('address', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                      rows="3"
                      placeholder="Enter shipping address"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                      <input
                        type="text"
                        value={dispatch.shippingAddress.city}
                        onChange={(e) => handleShippingAddressChange('city', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="City"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                      <input
                        type="text"
                        value={dispatch.shippingAddress.state}
                        onChange={(e) => handleShippingAddressChange('state', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="State"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pincode</label>
                      <input
                        type="text"
                        value={dispatch.shippingAddress.pinCode}
                        onChange={(e) => handleShippingAddressChange('pinCode', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Pincode"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Contact No</label>
                      <input
                        type="text"
                        value={dispatch.shippingAddress.contactNo}
                        onChange={(e) => handleShippingAddressChange('contactNo', e.target.value)}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                        placeholder="Contact Number"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Section */}
            {dispatch.items.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">Dispatch Items</h3>
                  <span className="text-sm text-gray-500">
                    {dispatch.items.length} item{dispatch.items.length !== 1 ? "s" : ""}
                  </span>
                </div>

                <div className="space-y-3">
                  {dispatch.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                      <div className="col-span-4">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Product</label>
                        <div className="font-medium text-gray-900">
                          {item.productName || "-"}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Location</label>
                        <select
                          value={item.location}
                          onChange={e => handleItemChange(index, "location", e.target.value)}
                          required
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        >
                          <option value="">Select</option>
                          <option value="Mankoli">Mankoli</option>
                          <option value="Bhiwandi">Bhiwandi</option>
                          <option value="Thane">Thane</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Quantity</label>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={e => handleItemChange(index, "quantity", e.target.value)}
                          required
                          className={`w-full border ${errors[index] ? "border-red-500" : "border-gray-300"} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                          min={0}
                          max={item.remainingQty}
                        />
                        <div className="text-xs text-gray-500 mt-1">
                          Remaining: {item.remainingQty}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Status</label>
                        <div className="text-xs font-medium py-2">
                          {item.quantity > 0 ? (
                            <span className="text-green-600">Dispatching</span>
                          ) : (
                            <span className="text-yellow-600">Pending</span>
                          )}
                        </div>
                      </div>
                      <div className="col-span-2">
                        {errors[index] && (
                          <div className="text-xs text-red-600">{errors[index]}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end items-center border-t border-gray-200 pt-6">
              <button
                type="submit"
                disabled={loading || dispatch.items.length === 0 || Object.values(errors).some(e => e)}
                className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 min-w-32"
              >
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                {isEdit ? "Update Dispatch" : "Create Dispatch"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}