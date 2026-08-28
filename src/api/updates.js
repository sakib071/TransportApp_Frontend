import client from './client';

export const list = () => client.get('/updates').then((r) => r.data);
export const create = (data) => client.post('/updates', data).then((r) => r.data);
