import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5110/api/tasks',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  config.metadata = { startTime: Date.now() };
  return config;
});

export const taskApi = {
  getAll: async () => (await API.get('/')).data,
  getByDate: async (date) => (await API.get(`/date/${encodeURIComponent(date)}`)).data,
  getByRange: async (start, end) => (await API.get('/', { params: { start, end } })).data,
  create: async (data) => (await API.post('/', data)).data,
  update: async (id, data) => (await API.put(`/${id}`, data)).data,
  complete: async (id) => (await API.patch(`/${id}/complete`)).data,
  remove: async (id) => (await API.delete(`/${id}`)).data,
};
