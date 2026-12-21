import { LimbRole } from '../models/driving.model';

export const active = (text: string): LimbRole => ({ text, active: true });
export const passive = (text: string): LimbRole => ({ text, active: false });
