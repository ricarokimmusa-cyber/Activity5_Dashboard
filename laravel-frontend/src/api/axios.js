import axios from 'axios';

const api = axios.create({
  // Your Laravel bootstrap/app.php mounts routes/api_v1.php at /api/v1.
  baseURL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

export default api;
