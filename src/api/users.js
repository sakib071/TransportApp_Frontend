import client from './client';

export const list = (params) => client.get('/users', { params }).then((r) => r.data);
export const setFlag = (id, flagged) => client.patch(`/users/${id}/flag`, { flagged }).then((r) => r.data);
