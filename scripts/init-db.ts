import './load-env';
import { getDb } from '../lib/db';
getDb();
console.log('Database initialized.');
