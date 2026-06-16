// Base API URL
const API_URL = '/api';

/**
 * Helper to get auth header
 */
const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

/**
 * Helper to handle fetch responses and throw errors
 */
const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    const error = (data && data.message) || response.statusText;
    return Promise.reject(error);
  }
  return data;
};

/**
 * API service for Blogs and Auth
 */
const blogAPI = {
  // --- Auth API ---
  login: async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await handleResponse(response);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error;
    }
  },

  register: async (username, email, password) => {
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      });
      const data = await handleResponse(response);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // --- Blogs API ---
  getBlogs: async () => {
    try {
      const response = await fetch(`${API_URL}/blogs`);
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  getBlogById: async (id) => {
    try {
      const response = await fetch(`${API_URL}/blogs/${id}`);
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  searchBlogs: async (query) => {
    try {
      const response = await fetch(`${API_URL}/blogs/search?q=${encodeURIComponent(query)}`);
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  createBlog: async (blogData) => {
    try {
      const response = await fetch(`${API_URL}/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(blogData)
      });
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  updateBlog: async (id, blogData) => {
    try {
      const response = await fetch(`${API_URL}/blogs/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(blogData)
      });
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  deleteBlog: async (id) => {
    try {
      const response = await fetch(`${API_URL}/blogs/${id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeader()
        }
      });
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  // --- Admin API ---
  getAllUsers: async () => {
    try {
      const response = await fetch(`${API_URL}/auth/users`, {
        headers: {
          ...getAuthHeader()
        }
      });
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const response = await fetch(`${API_URL}/auth/users/${id}`, {
        method: 'DELETE',
        headers: {
          ...getAuthHeader()
        }
      });
      return await handleResponse(response);
    } catch (error) {
      throw error;
    }
  }
};

// Make it globally available
window.blogAPI = blogAPI;
