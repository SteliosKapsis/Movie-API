export const fetchWithAuth = async (url, options = {}) => {
    const token = localStorage.getItem("authToken");
  
    const headers = {
      "Content-Type": "application/json",
      ...(token && { Authorization: token }), // Include token if it exists
      ...options.headers, // Allow custom headers to override defaults
    };
  
    const response = await fetch(url, {
      ...options,
      headers,
    });
  
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
  
    return response.json();
  };