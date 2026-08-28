import client from './client';

export const list = () => client.get('/categories').then((r) => r.data);
export const create = (label) => client.post('/categories', { label }).then((r) => r.data);
export const remove = (key) => client.delete(`/categories/${key}`).then((r) => r.data);
