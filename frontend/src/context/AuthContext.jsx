/* eslint-disable react/prop-types */
import { createContext, useEffect, useReducer } from "react";

import { BASE_URL } from "../config.js";

// Define initial state (stored in React state only)
const initialState = {
  role: null,
  token: null,
  isLoading: true,
};

export const authContext = createContext(initialState);

const authReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_START":
      return { ...state, isLoading: true };

    case "LOGIN_SUCCESS":
      return { 
        token: true, 
        role: action.payload.role, 
        isLoading: false
      };

    case "LOGOUT":
      return { token: null, role: null, isLoading: false, state: null, error: null };

    case "REFRESH":
      return {
        token: action.payload?.token || state.token,
        role: action.payload?.role || state.role,
        isLoading: false
      };

    default:
      return state;
  }
};

export const AuthContextProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const response = await fetch(`${BASE_URL}/users/me`, {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) throw new Error("Session expired or user not authenticated");

        const result = await response.json();
        const userRole = result.data?.role || result.role; 

        if (userRole) {
          dispatch({ 
            type: "REFRESH", 
            payload: { role: userRole, token: true } 
          });
        } else {
          throw new Error("Role information not found in response");
        }
      } catch (error) {
        
        dispatch({ type: "LOGOUT" }); 
      }
    };

    if (!state.token) {  
      checkUserSession();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  const handleLogout = async () => {
    try {
      await fetch(`${BASE_URL}/auth/logout`, {
        method: "POST",
        credentials: "include", 
      });

      dispatch({ type: "LOGOUT" });
     
    } catch (err) {
      console.error("Error logging out:", err);     
    }
  };

  return (
    <authContext.Provider value={{ 
      token: state.token, 
      role: state.role, 
      isLoading: state.isLoading,
      dispatch,
      handleLogout
    }}>
      {children}
    </authContext.Provider>
  );
};
