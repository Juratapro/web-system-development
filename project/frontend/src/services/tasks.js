import axios from 'axios';

const baseUrl = 'http://localhost:3001/api/tasks';

let token = null;

const setToken = (newToken) => {
  token = `Bearer ${newToken}`;
};

const getAll = async () => {
  const config = {
    headers: { Authorization: token },
  };
  const response = await axios.get(baseUrl, config);
  return response.data;
};

const create = async (newTask) => {
  const config = {
    headers: { Authorization: token },
  };
  const response = await axios.post(baseUrl, newTask, config);
  return response.data;
};

const update = async (id, updatedTask) => {
  const config = {
    headers: { Authorization: token },
  };
  const response = await axios.put(`${baseUrl}/${id}`, updatedTask, config);
  return response.data;
};

const remove = async (id) => {
  const config = {
    headers: { Authorization: token },
  };
  await axios.delete(`${baseUrl}/${id}`, config);
};

export default { setToken, getAll, create, update, remove };
