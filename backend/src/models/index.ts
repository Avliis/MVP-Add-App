import sequelize from '../config/database';
import { Ad } from './Ad';

export { Ad };

/** Connect to DB and ensure models are loaded (Ad is registered via import above). */
export async function initModels(): Promise<void> {
  await sequelize.authenticate();
}
