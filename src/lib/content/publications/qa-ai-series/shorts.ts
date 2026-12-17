import type { Lang, Localized } from '../types';
import durations from './short-durations.json';

const seconds: Record<number, Localized<number>> = durations;
export const shortSeconds = (day: number, lang: Lang) => seconds[day][lang];
