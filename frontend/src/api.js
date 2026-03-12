import axios from 'axios';

// Use relative path for API calls (works with proxy in dev and in production)
const API_URL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
};

export const studentAPI = {
  getAll: async (department) => {
    const params = department ? { department } : {};
    const response = await api.get('/students', { params });
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },
  getQuizzes: async (studentId) => {
    const response = await api.get(`/students/${studentId}/quizzes`);
    return response.data;
  },
};

export const facultyAPI = {
  getAll: async () => {
    const response = await api.get('/faculty');
    return response.data;
  },
  getAnalytics: async (facultyId) => {
    const response = await api.get(`/analytics/faculty/${facultyId}`);
    return response.data;
  },
};

export const quizAPI = {
  generate: async (topic, department, numQuestions = 5) => {
    const response = await api.post('/quizzes/generate', {
      topic,
      department,
      num_questions: numQuestions,
    });
    return response.data;
  },
  getAll: async (department) => {
    const params = department ? { department } : {};
    const response = await api.get('/quizzes', { params });
    return response.data;
  },
  submit: async (quizId, studentId, answers) => {
    const response = await api.post('/quizzes/submit', {
      quiz_id: quizId,
      student_id: studentId,
      answers,
    });
    return response.data;
  },
  getResults: async (quizId) => {
    const response = await api.get(`/quizzes/${quizId}/results`);
    return response.data;
  },
};

export const analyticsAPI = {
  getAdmin: async () => {
    const response = await api.get('/analytics/admin');
    return response.data;
  },
  getStudent: async (studentId) => {
    const response = await api.get(`/analytics/student/${studentId}`);
    return response.data;
  },
};

export const documentAPI = {
  upload: async (studentId, filename, docType, fileData) => {
    const response = await api.post('/documents/upload', {
      student_id: studentId,
      filename,
      doc_type: docType,
      file_data: fileData,
    });
    return response.data;
  },
  getAll: async (studentId) => {
    const response = await api.get(`/documents/${studentId}`);
    return response.data;
  },
  delete: async (docId) => {
    const response = await api.delete(`/documents/${docId}`);
    return response.data;
  },
};

export default api;
