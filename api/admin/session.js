import { createAdmin } from '../../server/admin.js';

export const { GET, POST, DELETE } = createAdmin(process.env).session;
