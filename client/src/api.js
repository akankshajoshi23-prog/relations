import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export const deptAPI = {
  getAll: () => api.get('/departments'),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
  getWithEmployees: (id) => api.get(`/departments/${id}/employees`),
}

export const empAPI = {
  getAll: () => api.get('/employees'),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  assignProject: (empId, projectId) => api.post(`/employees/${empId}/assign-project`, { projectId }),
  removeProject: (empId, projectId) => api.post(`/employees/${empId}/remove-project`, { projectId }),
}

export const projAPI = {
  getAll: () => api.get('/projects'),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getWithEmployees: (id) => api.get(`/projects/${id}/employees`),
}
