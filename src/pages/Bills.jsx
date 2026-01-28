import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import PropTypes from "prop-types";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import "../styles/Bills.css";

const BillForm = ({ bill, customers, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    billNumber: "",
    customerId: "",
    date: "",
    comment: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (bill) {
      setFormData({
        billNumber: bill.billNumber || "",
        customerId: bill.customerId || "",
        date: bill.date ? new Date(bill.date).toISOString().split("T")[0] : "",
        comment: bill.comment || "",
      });
    } else {
      const prefix = ["AB", "CD", "EF", "GH", "IJ"][
        Math.floor(Math.random() * 5)
      ];
      const number = Math.floor(Math.random() * 90000000) + 10000000;
      setFormData((prev) => ({
        ...prev,
        billNumber: `${prefix}${number}`,
        date: new Date().toISOString().split("T")[0],
      }));
    }
  }, [bill]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.billNumber.trim())
      newErrors.billNumber = "Bill number is required";
    if (!formData.customerId) newErrors.customerId = "Customer is required";
    if (!formData.date) newErrors.date = "Date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        ...formData,
        customerId: parseInt(formData.customerId, 10),
        date: new Date(formData.date).toISOString(),
        total: bill?.total || 0,
      });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="billNumber" className="form-label">
            Bill Number *
          </label>
          <input
            type="text"
            className={`form-control ${errors.billNumber ? "is-invalid" : ""}`}
            id="billNumber"
            name="billNumber"
            value={formData.billNumber}
            onChange={handleChange}
          />
          {errors.billNumber && (
            <div className="invalid-feedback">{errors.billNumber}</div>
          )}
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor="date" className="form-label">
            Date *
          </label>
          <input
            type="date"
            className={`form-control ${errors.date ? "is-invalid" : ""}`}
            id="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
          />
          {errors.date && <div className="invalid-feedback">{errors.date}</div>}
        </div>
      </div>
      <div className="mb-3">
        <label htmlFor="customerId" className="form-label">
          Customer *
        </label>
        <select
          className={`form-select ${errors.customerId ? "is-invalid" : ""}`}
          id="customerId"
          name="customerId"
          value={formData.customerId}
          onChange={handleChange}
        >
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {`${customer.name} ${customer.surname} (${customer.email})`}
            </option>
          ))}
        </select>
        {errors.customerId && (
          <div className="invalid-feedback">{errors.customerId}</div>
        )}
      </div>
      <div className="mb-4">
        <label htmlFor="comment" className="form-label">
          Comment
        </label>
        <textarea
          className="form-control"
          id="comment"
          name="comment"
          rows="3"
          value={formData.comment}
          onChange={handleChange}
          placeholder="Add a comment..."
        />
      </div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {bill ? "Update Bill" : "Create Bill"}
        </button>
      </div>
    </form>
  );
};

BillForm.propTypes = {
  bill: PropTypes.object,
  customers: PropTypes.array.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const BillItemForm = ({ item, products, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    productId: "",
    quantity: 1,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (item) {
      setFormData({
        productId: item.productId || "",
        quantity: item.quantity || 1,
      });
    }
  }, [item]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.productId) newErrors.productId = "Product is required";
    if (!formData.quantity || formData.quantity < 1) {
      newErrors.quantity = "Quantity must be at least 1";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const selectedProduct = products.find(
        (p) => p.id === parseInt(formData.productId, 10),
      );
      onSubmit({
        productId: parseInt(formData.productId, 10),
        quantity: parseInt(formData.quantity, 10),
        totalPrice: selectedProduct
          ? selectedProduct.price * parseInt(formData.quantity, 10)
          : 0,
      });
    }
  };

  const selectedProduct = products.find(
    (p) => p.id === parseInt(formData.productId, 10),
  );
  const previewTotal = selectedProduct
    ? (selectedProduct.price * parseInt(formData.quantity || 0, 10)).toFixed(2)
    : "0.00";

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-3">
        <label htmlFor="productId" className="form-label">
          Product *
        </label>
        <select
          className={`form-select ${errors.productId ? "is-invalid" : ""}`}
          id="productId"
          name="productId"
          value={formData.productId}
          onChange={handleChange}
        >
          <option value="">Select a product</option>
          {products.slice(0, 100).map((product) => (
            <option key={product.id} value={product.id}>
              {`${product.name} - $${product.price.toFixed(2)}`}
            </option>
          ))}
        </select>
        {errors.productId && (
          <div className="invalid-feedback">{errors.productId}</div>
        )}
      </div>
      <div className="mb-3">
        <label htmlFor="quantity" className="form-label">
          Quantity *
        </label>
        <input
          type="number"
          className={`form-control ${errors.quantity ? "is-invalid" : ""}`}
          id="quantity"
          name="quantity"
          min="1"
          value={formData.quantity}
          onChange={handleChange}
        />
        {errors.quantity && (
          <div className="invalid-feedback">{errors.quantity}</div>
        )}
      </div>
      <div className="mb-4 p-3 bg-light rounded">
        <strong>Total Price: ${previewTotal}</strong>
      </div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {item ? "Update Item" : "Add Item"}
        </button>
      </div>
    </form>
  );
};

BillItemForm.propTypes = {
  item: PropTypes.object,
  products: PropTypes.array.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const BillItemsRow = ({
  bill,
  items,
  products,
  onAddItem,
  onEditItem,
  onDeleteItem,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const billItems = useMemo(() => {
    return items.filter((item) => item.billId === bill.id);
  }, [items, bill.id]);

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  return (
    <div className="bill-items-container">
      <button
        className="btn btn-link bill-items-toggle"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? "[-]" : "[+]"}
        <span className="ms-2">
          {billItems.length} item{billItems.length !== 1 ? "s" : ""} - Total: $
          {bill.total?.toFixed(2) || "0.00"}
        </span>
      </button>
      {isExpanded && (
        <div className="bill-items-list mt-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h6 className="mb-0">Bill Items</h6>
            <button
              className="btn btn-sm btn-outline-primary"
              onClick={() => onAddItem(bill)}
            >
              + Add Item
            </button>
          </div>
          {billItems.length === 0 ? (
            <p className="text-muted">No items in this bill.</p>
          ) : (
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {billItems.map((item) => {
                  const product = productMap.get(item.productId);
                  return (
                    <tr key={item.id}>
                      <td>{product?.name || "Unknown Product"}</td>
                      <td>${product?.price?.toFixed(2) || "0.00"}</td>
                      <td>{item.quantity}</td>
                      <td>${item.totalPrice?.toFixed(2) || "0.00"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-warning me-1"
                          onClick={() => onEditItem(item, bill)}
                          title="Edit"
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => onDeleteItem(item, bill)}
                          title="Delete"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

BillItemsRow.propTypes = {
  bill: PropTypes.object.isRequired,
  items: PropTypes.array.isRequired,
  products: PropTypes.array.isRequired,
  onAddItem: PropTypes.func.isRequired,
  onEditItem: PropTypes.func.isRequired,
  onDeleteItem: PropTypes.func.isRequired,
};

const Bills = () => {
  const [searchParams] = useSearchParams();
  const customerId = searchParams.get("customerId");

  const [showAddBillModal, setShowAddBillModal] = useState(false);
  const [showEditBillModal, setShowEditBillModal] = useState(false);
  const [showDeleteBillModal, setShowDeleteBillModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showEditItemModal, setShowEditItemModal] = useState(false);
  const [showDeleteItemModal, setShowDeleteItemModal] = useState(false);

  const [selectedBill, setSelectedBill] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const { isAuthenticated } = useAuth();
  const {
    customers,
    bills,
    items,
    products,
    loading,
    loadCustomers,
    loadBills,
    loadBillsByCustomer,
    loadItems,
    loadProducts,
    addBill,
    updateBill,
    deleteBill,
    addItem,
    updateItem,
    deleteItem,
  } = useData();

  useEffect(() => {
    loadCustomers();
    loadProducts();
    loadItems();
    if (customerId) {
      loadBillsByCustomer(customerId);
    } else {
      loadBills();
    }
  }, [
    customerId,
    loadCustomers,
    loadBills,
    loadBillsByCustomer,
    loadProducts,
    loadItems,
  ]);

  const customerMap = useMemo(() => {
    const map = new Map();
    customers.forEach((c) => map.set(c.id, c));
    return map;
  }, [customers]);

  const filteredBills = useMemo(() => {
    if (customerId) {
      return bills.filter((b) => b.customerId === parseInt(customerId, 10));
    }
    return bills;
  }, [bills, customerId]);

  const selectedCustomer = customerId
    ? customerMap.get(parseInt(customerId, 10))
    : null;

  const columns = [
    { key: "id", label: "ID", sortable: true },
    { key: "billNumber", label: "Bill #", sortable: true },
    {
      key: "customerId",
      label: "Customer",
      sortable: true,
      render: (value) => {
        const customer = customerMap.get(value);
        return customer ? `${customer.name} ${customer.surname}` : "-";
      },
    },
    {
      key: "date",
      label: "Date",
      sortable: true,
      render: (value) => (value ? new Date(value).toLocaleDateString() : "-"),
    },
    {
      key: "total",
      label: "Total",
      sortable: true,
      render: (value) => `$${value?.toFixed(2) || "0.00"}`,
    },
  ];

  const handleEditBill = (bill) => {
    setSelectedBill(bill);
    setShowEditBillModal(true);
  };

  const handleDeleteBill = (bill) => {
    setSelectedBill(bill);
    setShowDeleteBillModal(true);
  };

  const handleAddBillSubmit = async (data) => {
    const result = await addBill(data);
    if (result.ok) {
      setShowAddBillModal(false);
    }
  };

  const handleEditBillSubmit = async (data) => {
    const result = await updateBill(selectedBill.id, {
      ...selectedBill,
      ...data,
    });
    if (result.ok) {
      setShowEditBillModal(false);
      setSelectedBill(null);
    }
  };

  const handleDeleteBillConfirm = async () => {
    const result = await deleteBill(selectedBill.id);
    if (result.ok) {
      setShowDeleteBillModal(false);
      setSelectedBill(null);
    }
  };

  const handleAddItem = (bill) => {
    setSelectedBill(bill);
    setShowAddItemModal(true);
  };

  const handleEditItem = (item, bill) => {
    setSelectedItem(item);
    setSelectedBill(bill);
    setShowEditItemModal(true);
  };

  const handleDeleteItem = (item, bill) => {
    setSelectedItem(item);
    setSelectedBill(bill);
    setShowDeleteItemModal(true);
  };

  const recalculateBillTotal = useCallback(
    async (billId) => {
      const billItems = items.filter((i) => i.billId === billId);
      const newTotal = billItems.reduce(
        (sum, item) => sum + (item.totalPrice || 0),
        0,
      );
      const bill = bills.find((b) => b.id === billId);
      if (bill) {
        await updateBill(billId, { ...bill, total: newTotal });
      }
    },
    [items, bills, updateBill],
  );

  const handleAddItemSubmit = async (data) => {
    const itemData = {
      ...data,
      billId: selectedBill.id,
    };
    const result = await addItem(itemData);
    if (result.ok) {
      setShowAddItemModal(false);
      const newTotal = (selectedBill.total || 0) + data.totalPrice;
      await updateBill(selectedBill.id, { ...selectedBill, total: newTotal });
      setSelectedBill(null);
    }
  };

  const handleEditItemSubmit = async (data) => {
    const itemData = {
      ...selectedItem,
      ...data,
    };
    const result = await updateItem(selectedItem.id, itemData);
    if (result.ok) {
      setShowEditItemModal(false);
      await recalculateBillTotal(selectedBill.id);
      setSelectedItem(null);
      setSelectedBill(null);
    }
  };

  const handleDeleteItemConfirm = async () => {
    const result = await deleteItem(selectedItem.id);
    if (result.ok) {
      setShowDeleteItemModal(false);
      const newTotal =
        (selectedBill.total || 0) - (selectedItem.totalPrice || 0);
      await updateBill(selectedBill.id, {
        ...selectedBill,
        total: Math.max(0, newTotal),
      });
      setSelectedItem(null);
      setSelectedBill(null);
    }
  };

  const handleViewBill = (bill) => {
    setSelectedBill(bill);
  };

  if (!isAuthenticated) {
    return (
      <div className="bills-page">
        <div className="alert alert-warning">
          <strong>Access Denied:</strong> Please log in to view and manage
          bills.
        </div>
      </div>
    );
  }

  return (
    <div className="bills-page">
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h1>
            {selectedCustomer
              ? `Bills for ${selectedCustomer.name} ${selectedCustomer.surname}`
              : "All Bills"}
          </h1>
        </div>
        <button
          className="btn btn-primary btn-lg"
          onClick={() => setShowAddBillModal(true)}
        >
          Create Bill
        </button>
      </div>

      <DataTable
        data={filteredBills}
        columns={columns}
        loading={loading}
        showActions={true}
        onView={handleViewBill}
        onEdit={handleEditBill}
        onDelete={handleDeleteBill}
      />

      {selectedBill && !showEditBillModal && !showDeleteBillModal && (
        <div className="mt-4">
          <h4>Bill Details</h4>
          <div className="card mb-3">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span>
                <strong>{selectedBill.billNumber}</strong> -{" "}
                {customerMap.get(selectedBill.customerId)?.name || "Unknown"}{" "}
                {customerMap.get(selectedBill.customerId)?.surname || ""} -{" "}
                {new Date(selectedBill.date).toLocaleDateString()}
              </span>
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setSelectedBill(null)}
              >
                Close
              </button>
            </div>
            <div className="card-body">
              <BillItemsRow
                bill={selectedBill}
                items={items}
                products={products}
                onAddItem={handleAddItem}
                onEditItem={handleEditItem}
                onDeleteItem={handleDeleteItem}
              />
            </div>
          </div>
        </div>
      )}

      <Modal
        isOpen={showAddBillModal}
        onClose={() => setShowAddBillModal(false)}
        title="Create New Bill"
        size="lg"
      >
        <BillForm
          customers={customers}
          onSubmit={handleAddBillSubmit}
          onCancel={() => setShowAddBillModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showEditBillModal}
        onClose={() => {
          setShowEditBillModal(false);
          setSelectedBill(null);
        }}
        title="Edit Bill"
        size="lg"
      >
        <BillForm
          bill={selectedBill}
          customers={customers}
          onSubmit={handleEditBillSubmit}
          onCancel={() => {
            setShowEditBillModal(false);
            setSelectedBill(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={showDeleteBillModal}
        onClose={() => {
          setShowDeleteBillModal(false);
          setSelectedBill(null);
        }}
        title="Confirm Delete"
        size="sm"
      >
        <div className="text-center">
          <p className="mb-4">
            Are you sure you want to delete bill{" "}
            <strong>{selectedBill?.billNumber}</strong>?
          </p>
          <p className="text-muted mb-4">All items will also be deleted.</p>
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => {
                setShowDeleteBillModal(false);
                setSelectedBill(null);
              }}
            >
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={handleDeleteBillConfirm}
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showAddItemModal}
        onClose={() => {
          setShowAddItemModal(false);
          setSelectedBill(null);
        }}
        title={`Add Item to Bill #${selectedBill?.billNumber || ""}`}
        size="md"
      >
        <BillItemForm
          products={products}
          onSubmit={handleAddItemSubmit}
          onCancel={() => {
            setShowAddItemModal(false);
            setSelectedBill(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={showEditItemModal}
        onClose={() => {
          setShowEditItemModal(false);
          setSelectedItem(null);
          setSelectedBill(null);
        }}
        title="Edit Item"
        size="md"
      >
        <BillItemForm
          item={selectedItem}
          products={products}
          onSubmit={handleEditItemSubmit}
          onCancel={() => {
            setShowEditItemModal(false);
            setSelectedItem(null);
            setSelectedBill(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={showDeleteItemModal}
        onClose={() => {
          setShowDeleteItemModal(false);
          setSelectedItem(null);
          setSelectedBill(null);
        }}
        title="Confirm Delete Item"
        size="sm"
      >
        <div className="text-center">
          <p className="mb-4">Are you sure you want to delete this item?</p>
          <div className="d-flex justify-content-center gap-2">
            <button
              className="btn btn-secondary"
              onClick={() => {
                setShowDeleteItemModal(false);
                setSelectedItem(null);
                setSelectedBill(null);
              }}
            >
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={handleDeleteItemConfirm}
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Bills;
