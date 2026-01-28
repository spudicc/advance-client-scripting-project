import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import DataTable from "../components/DataTable";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import "../styles/Customers.css";

const CustomerForm = ({ customer, cities, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    telephone: "",
    cityId: "",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || "",
        surname: customer.surname || "",
        email: customer.email || "",
        telephone: customer.telephone || "",
        cityId: customer.cityId || "",
      });
    }
  }, [customer]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const { name, surname, email, telephone } = formData;

    if (!name.trim()) newErrors.name = "Name is required";
    if (!surname.trim()) newErrors.surname = "Surname is required";
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }
    if (!telephone.trim()) newErrors.telephone = "Phone is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      const submitData = {
        ...formData,
        cityId: formData.cityId ? parseInt(formData.cityId, 10) : null,
      };
      onSubmit(submitData);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="row">
        <div className="col-md-6 mb-3">
          <label htmlFor="name" className="form-label">
            First Name *
          </label>
          <input
            type="text"
            className={`form-control ${errors.name ? "is-invalid" : ""}`}
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter first name"
          />
          {errors.name && <div className="invalid-feedback">{errors.name}</div>}
        </div>
        <div className="col-md-6 mb-3">
          <label htmlFor="surname" className="form-label">
            Last Name *
          </label>
          <input
            type="text"
            className={`form-control ${errors.surname ? "is-invalid" : ""}`}
            id="surname"
            name="surname"
            value={formData.surname}
            onChange={handleChange}
            placeholder="Enter last name"
          />
          {errors.surname && (
            <div className="invalid-feedback">{errors.surname}</div>
          )}
        </div>
      </div>
      <div className="mb-3">
        <label htmlFor="email" className="form-label">
          Email *
        </label>
        <input
          type="email"
          className={`form-control ${errors.email ? "is-invalid" : ""}`}
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter email"
        />
        {errors.email && <div className="invalid-feedback">{errors.email}</div>}
      </div>
      <div className="mb-3">
        <label htmlFor="telephone" className="form-label">
          Phone *
        </label>
        <input
          type="tel"
          className={`form-control ${errors.telephone ? "is-invalid" : ""}`}
          id="telephone"
          name="telephone"
          value={formData.telephone}
          onChange={handleChange}
          placeholder="Enter phone number"
        />
        {errors.telephone && (
          <div className="invalid-feedback">{errors.telephone}</div>
        )}
      </div>
      <div className="mb-4">
        <label htmlFor="cityId" className="form-label">
          City
        </label>
        <select
          className="form-select"
          id="cityId"
          name="cityId"
          value={formData.cityId}
          onChange={handleChange}
        >
          <option value="">Select a city</option>
          {cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>
      <div className="d-flex justify-content-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {customer ? "Update Customer" : "Add Customer"}
        </button>
      </div>
    </form>
  );
};

CustomerForm.propTypes = {
  customer: PropTypes.object,
  cities: PropTypes.array.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const DeleteConfirmation = ({ customer, onConfirm, onCancel }) => (
  <div className="text-center">
    <p className="mb-4">
      Are you sure you want to delete customer{" "}
      <strong>
        {customer.name} {customer.surname}
      </strong>
      ?
    </p>
    <p className="text-muted mb-4">This action cannot be undone.</p>
    <div className="d-flex justify-content-center gap-2">
      <button className="btn btn-secondary" onClick={onCancel}>
        Cancel
      </button>
      <button className="btn btn-danger" onClick={onConfirm}>
        Delete
      </button>
    </div>
  </div>
);

DeleteConfirmation.propTypes = {
  customer: PropTypes.object.isRequired,
  onConfirm: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

const Customers = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const { isAuthenticated } = useAuth();
  const {
    customers,
    cities,
    loading,
    loadCustomers,
    loadCities,
    addCustomer,
    updateCustomer,
    deleteCustomer,
  } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    loadCustomers();
    loadCities();
  }, [loadCustomers, loadCities]);

  const uniqueCities = useMemo(() => {
    const cityMap = new Map();
    cities.forEach((city) => {
      if (!cityMap.has(city.name)) {
        cityMap.set(city.name, city);
      }
    });
    return Array.from(cityMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [cities]);

  const cityMap = useMemo(() => {
    const map = new Map();
    cities.forEach((city) => {
      map.set(city.id, city.name);
    });
    return map;
  }, [cities]);

  const columns = [
    { key: "id", label: "ID", sortable: true },
    { key: "name", label: "First Name", sortable: true },
    { key: "surname", label: "Last Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "telephone", label: "Phone", sortable: true },
    {
      key: "cityId",
      label: "City",
      sortable: true,
      render: (value) => cityMap.get(value) || "-",
    },
  ];

  const handleView = (customer) => {
    if (isAuthenticated) {
      navigate(`/bills?customerId=${customer.id}`);
    }
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setShowEditModal(true);
  };

  const handleDelete = (customer) => {
    setSelectedCustomer(customer);
    setShowDeleteModal(true);
  };

  const handleAddSubmit = async (data) => {
    const result = await addCustomer(data);
    if (result.ok) {
      setShowAddModal(false);
    }
  };

  const handleEditSubmit = async (data) => {
    const result = await updateCustomer(selectedCustomer.id, {
      ...selectedCustomer,
      ...data,
    });
    if (result.ok) {
      setShowEditModal(false);
      setSelectedCustomer(null);
    }
  };

  const handleDeleteConfirm = async () => {
    const result = await deleteCustomer(selectedCustomer.id);
    if (result.ok) {
      setShowDeleteModal(false);
      setSelectedCustomer(null);
    }
  };

  return (
    <div className="customers-page">
      <div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3">
        <div>
          <h1>Customers</h1>
        </div>
        {isAuthenticated && (
          <button
            className="btn btn-primary btn-lg"
            onClick={() => setShowAddModal(true)}
          >
            Add Customer
          </button>
        )}
      </div>

      <DataTable
        data={customers}
        columns={columns}
        loading={loading}
        showActions={isAuthenticated}
        onView={isAuthenticated ? handleView : undefined}
        onEdit={isAuthenticated ? handleEdit : undefined}
        onDelete={isAuthenticated ? handleDelete : undefined}
      />

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Customer"
        size="lg"
      >
        <CustomerForm
          cities={uniqueCities}
          onSubmit={handleAddSubmit}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>

      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedCustomer(null);
        }}
        title="Edit Customer"
        size="lg"
      >
        <CustomerForm
          customer={selectedCustomer}
          cities={uniqueCities}
          onSubmit={handleEditSubmit}
          onCancel={() => {
            setShowEditModal(false);
            setSelectedCustomer(null);
          }}
        />
      </Modal>

      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setSelectedCustomer(null);
        }}
        title="Confirm Delete"
        size="sm"
      >
        {selectedCustomer && (
          <DeleteConfirmation
            customer={selectedCustomer}
            onConfirm={handleDeleteConfirm}
            onCancel={() => {
              setShowDeleteModal(false);
              setSelectedCustomer(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
};

export default Customers;
