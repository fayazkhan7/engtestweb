import type { Quotation } from '../types';

let quotationsCache: Quotation[] | null = null;

export async function loadQuotations(): Promise<Quotation[]> {
  if (quotationsCache) return quotationsCache;
  
  const module = await import('../data/quotations.json');
  quotationsCache = module.default;
  return quotationsCache;
}

export function getRandomQuotation(quotations: Quotation[]): Quotation {
  const index = Math.floor(Math.random() * quotations.length);
  return quotations[index];
}