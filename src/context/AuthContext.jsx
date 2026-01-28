import { createContext, useContext, useEffect, useReducer } from "react";
import PropTypes from "prop-types";
import { authService } from "../services/api";

const AuthContext = createContext(null);

const initialState = {
  user: null,
  loading: false,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "LOADING":
      return { ...state, loading: action.payload };
    case "SET_USER":
      return { ...state, user: action.payload, loading: false, error: null };
    case "ERROR":
      return { ...state, error: action.payload, loading: false };
    case "LOGOUT":
      return { ...state, user: null, loading: false, error: null };
    case "CLEAR_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    // restore session if your authService supports it
    if (authService.isAuthenticated?.()) {
      // if you have "getCurrentUser", use it; otherwise keep it simple:
      dispatch({ type: "SET_USER", payload: { email: "user" } });
    }
  }, []);

  const login = async (email, password) => {
    dispatch({ type: "LOADING", payload: true });
    try {
      await authService.login(email, password);
      dispatch({ type: "SET_USER", payload: { email } });
      return { ok: true };
    } catch (e) {
      const msg = e?.response?.data?.message || e?.message || "Login failed";
      dispatch({ type: "ERROR", payload: msg });
      return { ok: false, error: msg };
    }
  };

  const register = async (userData) => {
    dispatch({ type: "LOADING", payload: true });
    try {
      await authService.register(userData);
      dispatch({ type: "LOADING", payload: false });
      return { ok: true };
    } catch (e) {
      const msg =
        e?.response?.data?.message || e?.message || "Registration failed";
      dispatch({ type: "ERROR", payload: msg });
      return { ok: false, error: msg };
    }
  };

  const logout = () => {
    authService.logout?.();
    dispatch({ type: "LOGOUT" });
  };

  const clearError = () => dispatch({ type: "CLEAR_ERROR" });

  const value = {
    user: state.user,
    isAuthenticated: !!state.user,
    loading: state.loading,
    error: state.error,
    login,
    register,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

AuthProvider.propTypes = { children: PropTypes.node.isRequired };

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
