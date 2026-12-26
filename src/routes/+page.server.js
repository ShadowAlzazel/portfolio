import { list } from '../lib/server/transmissions.js';

export const load = () => ({ transmissions: list() });
