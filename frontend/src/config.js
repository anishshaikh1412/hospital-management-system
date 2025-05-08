// Correct way to access Vite environment variables (assuming you're using Vite)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// Export base URL for API usage
export const BASE_URL = BACKEND_URL;

// Token stored in localStorage (e.g., after login)
export const token = localStorage.getItem("token");
