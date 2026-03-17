import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const registerStudent = async (data) => {
  const response = await axios.post(`${API_BASE_URL}/register`, data);
  return response.data;
};

export const addTaskDeadline = async (data) => {
  const response = await axios.post(`${API_BASE_URL}/tasks`, data);
  return response.data;
};

export const summarizeNotice = async (text) => {
  const response = await axios.post(`${API_BASE_URL}/summarize`, { noticeText: text });
  return response.data;
};
