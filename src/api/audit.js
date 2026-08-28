import client from './client';

export const list = () => client.get('/audit').then((r) => r.data);
