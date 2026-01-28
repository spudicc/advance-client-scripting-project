import React, {
  createContext,
  useContext,
  useMemo,
  useReducer,
  useCallback,
} from "react";
import PropTypes from "prop-types";
import {
  customerService,
  billService,
  itemService,
  cityService,
  productService,
} from "../services/api";

const DataContext = createContext(null);

const initialState = {
  customers: [],
  cities: [],
  bills: [],
  items: [],
  products: [],
  loading: false,
  error: null,
};

function upsertById(list, item) {
  const idx = list.findIndex((x) => x.id === item.id);
  if (idx === -1) return [...list, item];
  return list.map((x) => (x.id === item.id ? item : x));
}

function reducer(state, action) {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: action.payload };
    case "ERROR":
      return { ...state, error: action.payload, loading: false };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    case "SET_LIST":
      return { ...state, [action.key]: action.value, loading: false };

    case "ADD":
      return {
        ...state,
        [action.key]: [...state[action.key], action.item],
        loading: false,
      };
    case "UPSERT":
      return {
        ...state,
        [action.key]: upsertById(state[action.key], action.item),
        loading: false,
      };
    case "REMOVE":
      return {
        ...state,
        [action.key]: state[action.key].filter((x) => x.id !== action.id),
        loading: false,
      };
    default:
      return state;
  }
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const request = useCallback(async (fn) => {
    dispatch({ type: "LOADING", payload: true });
    try {
      const data = await fn();
      dispatch({ type: "LOADING", payload: false });
      return { ok: true, data };
    } catch (e) {
      const msg = e?.message || "Something went wrong";
      dispatch({ type: "ERROR", payload: msg });
      return { ok: false, error: msg };
    }
  }, []);

  const loadCustomers = useCallback(
    () =>
      request(async () => {
        const data = await customerService.getAll();
        dispatch({ type: "SET_LIST", key: "customers", value: data });
        return data;
      }),
    [request],
  );

  const loadCities = useCallback(
    () =>
      request(async () => {
        const data = await cityService.getAll();
        dispatch({ type: "SET_LIST", key: "cities", value: data });
        return data;
      }),
    [request],
  );

  // ---- Customers CRUD ----
  const addCustomer = useCallback(
    (customer) =>
      request(async () => {
        const created = await customerService.create(customer);
        dispatch({ type: "ADD", key: "customers", item: created });
        return created;
      }),
    [request],
  );

  const updateCustomer = useCallback(
    (id, customer) =>
      request(async () => {
        const updated = await customerService.update(id, customer);
        dispatch({ type: "UPSERT", key: "customers", item: updated });
        return updated;
      }),
    [request],
  );

  const deleteCustomer = useCallback(
    (id) =>
      request(async () => {
        await customerService.delete(id);
        dispatch({ type: "REMOVE", key: "customers", id });
        return true;
      }),
    [request],
  );

  // ---- Bills CRUD ----
  const loadBillsByCustomer = useCallback(
    (customerId) =>
      request(async () => {
        const data = await billService.getByCustomerId(customerId);
        dispatch({ type: "SET_LIST", key: "bills", value: data });
        return data;
      }),
    [request],
  );

  const addBill = useCallback(
    (bill) =>
      request(async () => {
        const created = await billService.create(bill);
        dispatch({ type: "ADD", key: "bills", item: created });
        return created;
      }),
    [request],
  );

  const updateBill = useCallback(
    (id, bill) =>
      request(async () => {
        const updated = await billService.update(id, bill);
        dispatch({ type: "UPSERT", key: "bills", item: updated });
        return updated;
      }),
    [request],
  );

  const deleteBill = useCallback(
    (id) =>
      request(async () => {
        await billService.delete(id);
        dispatch({ type: "REMOVE", key: "bills", id });
        return true;
      }),
    [request],
  );

  // ---- Items CRUD ----
  const loadItemsByBill = useCallback(
    (billId) =>
      request(async () => {
        const data = await itemService.getByBillId(billId);
        dispatch({ type: "SET_LIST", key: "items", value: data });
        return data;
      }),
    [request],
  );

  const addItem = useCallback(
    (item) =>
      request(async () => {
        const created = await itemService.create(item);
        dispatch({ type: "ADD", key: "items", item: created });
        return created;
      }),
    [request],
  );

  const updateItem = useCallback(
    (id, item) =>
      request(async () => {
        const updated = await itemService.update(id, item);
        dispatch({ type: "UPSERT", key: "items", item: updated });
        return updated;
      }),
    [request],
  );

  const deleteItem = useCallback(
    (id) =>
      request(async () => {
        await itemService.delete(id);
        dispatch({ type: "REMOVE", key: "items", id });
        return true;
      }),
    [request],
  );

  const loadBills = useCallback(
    () =>
      request(async () => {
        const data = await billService.getAll();
        dispatch({ type: "SET_LIST", key: "bills", value: data });
        return data;
      }),
    [request],
  );

  const loadItems = useCallback(
    () =>
      request(async () => {
        const data = await itemService.getAll();
        dispatch({ type: "SET_LIST", key: "items", value: data });
        return data;
      }),
    [request],
  );

  const loadProducts = useCallback(
    () =>
      request(async () => {
        const data = await productService.getAll();
        dispatch({ type: "SET_LIST", key: "products", value: data });
        return data;
      }),
    [request],
  );

  const clearError = () => dispatch({ type: "CLEAR_ERROR" });

  const value = useMemo(
    () => ({
      ...state,
      loadCustomers,
      loadCities,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      loadBillsByCustomer,
      addBill,
      updateBill,
      deleteBill,
      loadItemsByBill,
      addItem,
      updateItem,
      deleteItem,
      clearError,
      loadBills,
      loadItems,
      loadProducts,
    }),
    [
      state,
      loadCustomers,
      loadCities,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      loadBillsByCustomer,
      addBill,
      updateBill,
      deleteBill,
      loadItemsByBill,
      addItem,
      updateItem,
      deleteItem,
      clearError,
      loadBills,
      loadItems,
      loadProducts,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

DataProvider.propTypes = { children: PropTypes.node.isRequired };

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within a DataProvider");
  return ctx;
}
