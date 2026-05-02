// API Configuration
// When building for production, this will use the VITE_API_URL env variable
// otherwise it defaults to localhost for development.

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
export const AUTH_API = `${API_BASE_URL}/auth`;
export const STUDENTS_API = `${API_BASE_URL}/students`;
export const TEACHERS_API = `${API_BASE_URL}/teachers`;
export const ATTENDANCE_API = `${API_BASE_URL}/attendance`;
export const FEES_API = `${API_BASE_URL}/fees`;
export const RESULTS_API = `${API_BASE_URL}/results`;
export const NOTICES_API = `${API_BASE_URL}/notices`;
export const AI_API = `${API_BASE_URL}/ai`;
export const DASHBOARD_API = `${API_BASE_URL}/dashboard`;
