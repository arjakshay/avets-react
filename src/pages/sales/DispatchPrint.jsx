import React, { forwardRef } from "react";

const DispatchPrint = forwardRef(({ dispatch }, ref) => {
  if (!dispatch) return null;

  const items = dispatch.items || [];
  const so = dispatch.salesOrder || {};
  const customer = so.customer || {};

  return (
    <div
      ref={ref}
      style={{
        padding: "24px",
        backgroundColor: "#fff",
        fontFamily: "Arial, sans-serif",
        width: "794px", // A4 width
      }}
    >
      <h1 style={{ fontSize: "20px", fontWeight: "bold" }}>
        Dispatch Note: {dispatch.dispatchNumber || dispatch.id}
      </h1>

      <p><strong>Dispatch Date:</strong> {dispatch.dispatchDate || "-"}</p>
      <p><strong>SO Number:</strong> {so.soNumber || "-"}</p>
      <p><strong>Status:</strong> {dispatch.dispatchStatus || "-"}</p>

      <h2 style={{ marginTop: "16px", fontSize: "16px", fontWeight: "bold" }}>Customer Details</h2>
      <p><strong>Name:</strong> {customer.customerName || "-"}</p>
      <p><strong>GSTIN:</strong> {customer.gstId || "-"}</p>
      <p><strong>Contact:</strong> {customer.contactNo || "-"}</p>
      <p><strong>Address:</strong> {customer.address || "-"}, {customer.city || "-"}</p>

      <h2 style={{ marginTop: "24px", fontSize: "16px", fontWeight: "bold" }}>Dispatch Items</h2>
      {items.length > 0 ? (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "8px" }}>
          <thead>
            <tr>
              <th style={th}>#</th>
              <th style={th}>Product</th>
              <th style={th}>Quantity</th>
              <th style={th}>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td style={td}>{idx + 1}</td>
                <td style={td}>{item.productName || item.product?.productName || "-"}</td>
                <td style={td}>{item.quantity}</td>
                <td style={td}>{item.remarks || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p>No items dispatched.</p>
      )}
    </div>
  );
});

const th = {
  textAlign: "left",
  borderBottom: "1px solid #ccc",
  padding: "8px",
  backgroundColor: "#f9f9f9",
};

const td = {
  textAlign: "left",
  borderBottom: "1px solid #eee",
  padding: "8px",
};

export default DispatchPrint;
