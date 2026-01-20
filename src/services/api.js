const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8081/api/events';

export const fetchAPI = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('Erreur API:', error);
    throw error;
  }
};

export const eventAPI = {
  getAllEvents: () => fetchAPI(''),
  getEventById: (id) => fetchAPI(`/${id}`),
  searchEvents: (query) => fetchAPI(`/search?q=${encodeURIComponent(query)}`),
  getEventsByCategory: (categoryId) => fetchAPI(`/category/${categoryId}`),
  getCategories: () => fetchAPI('/categories'),
};