export const checks = [
  {
    id: 'add',
    en: 'Add two tickets',
    es: 'Agregar dos entradas',
    expected: '200',
  },
  {
    id: 'coupon',
    en: 'Apply 10% discount',
    es: 'Aplicar descuento del 10 %',
    expected: '180',
  },
  {
    id: 'reset',
    en: 'Remove all tickets',
    es: 'Vaciar el carrito',
    expected: '0',
  },
] as const;
export type Check = {
  id: string;
  expected: string;
  actual: string;
  durationMs: number;
  status: 'passed' | 'failed' | 'skipped';
};
export type Report = {
  startedAt: string;
  durationMs: number;
  browser: string;
  regression: boolean;
  results: Check[];
};
export type Update =
  | { type: 'step'; result: Check }
  | { type: 'ready'; browser: string }
  | { type: 'report'; report: Report }
  | { type: 'error' };
