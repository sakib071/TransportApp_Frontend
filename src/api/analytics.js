import client from './client';

export const dashboard = () => client.get('/analytics/dashboard').then((r) => r.data);
export const trend = (days) => client.get('/analytics/trend', { params: { days } }).then((r) => r.data);
export const categoryBreakdown = (scope) => client.get('/analytics/categories', { params: { scope } }).then((r) => r.data);
export const hotspots = () => client.get('/analytics/hotspots').then((r) => r.data);
export const severityMix = () => client.get('/analytics/severity').then((r) => r.data);
