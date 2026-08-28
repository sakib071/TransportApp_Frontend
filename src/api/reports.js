import client from './client';

export const getFeed = (category) => client.get('/reports', { params: { category } }).then((r) => r.data);
export const getMine = (status) => client.get('/reports/mine', { params: { status } }).then((r) => r.data);
export const getNearby = (lat, lng, radius) => client.get('/reports/nearby', { params: { lat, lng, radius } }).then((r) => r.data);
export const getManage = (params) => client.get('/reports/manage', { params }).then((r) => r.data);
export const checkDuplicates = (data) => client.post('/reports/check-duplicates', data).then((r) => r.data);
export const createReport = (formData) =>
  client.post('/reports', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
export const getOne = (id) => client.get(`/reports/${id}`).then((r) => r.data);
export const confirmReport = (id) => client.post(`/reports/${id}/confirm`).then((r) => r.data);
export const updateStatus = (id, status) => client.patch(`/reports/${id}/status`, { status }).then((r) => r.data);
export const moderate = (id, decision) => client.patch(`/reports/${id}/moderate`, { decision }).then((r) => r.data);
