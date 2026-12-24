import type { Lang, Localized } from '../types';
import durations from './short-durations.json';

const seconds: Record<number, Localized<number>> = durations;
// English shorts recorded by Gaston. Add the day once its take is mounted.
const recorded: Record<Lang, number[]> = { es: [], en: [1] };
export const hasOwnVoice = (day: number, lang: Lang) =>
  recorded[lang].includes(day);
export const shortSeconds = (day: number, lang: Lang) => seconds[day][lang];
