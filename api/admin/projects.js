import { createAdmin } from '../../server/admin.js';

export const { GET, PUT } = createAdmin(process.env).projects;
