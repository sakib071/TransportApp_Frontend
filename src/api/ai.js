import client from './client';

export const suggestCategory = (description) => client.post('/ai/suggest-category', { description }).then((r) => r.data);
export const chat = (sessionId, message) => client.post('/ai/chat', { sessionId, message }).then((r) => r.data);
