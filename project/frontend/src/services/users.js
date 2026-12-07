import axios from 'axios';

const baseUrl = 'http://localhost:3001/api';

const register = async (newUser) => {
  const response = await axios.post(`${baseUrl}/users`, newUser);
  return response.data;
};

const login = async (credentials) => {
  const response = await axios.post(`${baseUrl}/login`, credentials);
  return response.data;
};

export default { register, login };
