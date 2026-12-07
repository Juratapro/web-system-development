import axios from 'axios';

const baseUrl = 'http://localhost:3001/api';

const register = async (newUser) => {
  const response = await axios.post(`${baseUrl}/users`, newUser);
  return response.data;
};

export default { register };
