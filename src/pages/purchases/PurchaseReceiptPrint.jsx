import React, { forwardRef } from "react";

const PurchaseReceiptPrint = forwardRef(({ receipt }, ref) => {
  if (!receipt) return null;

  const items = receipt.items || [];
  const po = receipt.purchaseOrder || {};
  const supplier = po.supplier || {};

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
        Purchase Receipt: {receipt.receiptNumber || receipt.id}
      </h1>

      <p><strong>Receipt Date:</strong> {receipt.receiptDate || "-"}</p>
      <p><strong>PO Number:</strong> {po.poNumber || "-"}</p>
      <p><strong>Status:</strong> {receipt.receipt_status || "-"}</p>

      <h2 style={{ marginTop: "16px", fontSize: "16px", fontWeight: "bold" }}>Supplier Details</h2>
      <p><strong>Name:</strong> {supplier.supplierName || "-"}</p>
      <p><strong>GSTIN:</strong> {supplier.gstId || "-"}</p>
      <p><strong>Contact:</strong> {supplier.contactNo || "-"}</p>
      <p><strong>Address:</strong> {supplier.address || "-"}, {supplier.city || "-"}</p>

      <h2 style={{ marginTop: "24px", fontSize: "16px", fontWeight: "bold" }}>Receipt Items</h2>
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
        <p>No items received.</p>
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

export default PurchaseReceiptPrint;
