import { ROUTES_A } from './routes-a.js';
import { ROUTES_B } from './routes-b.js';
import { ROUTES_C } from './routes-c.js';
export const ROUTES = [...ROUTES_A, ...ROUTES_B, ...ROUTES_C];
export function routeById(id) { return ROUTES.find(r => r.id === id) || ROUTES[0]; }
export const TOTAL_RINGS = ROUTES.length * 4;
