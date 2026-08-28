import client from './client';

export const list = () => client.get('/lines').then((r) => r.data);
export const create = (name, type) => client.post('/lines', { name, type }).then((r) => r.data);
export const remove = (id) => client.delete(`/lines/${id}`).then((r) => r.data);
