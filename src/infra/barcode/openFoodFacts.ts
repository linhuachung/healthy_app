// Tra mã vạch trên Open Food Facts.
import { cleanCode, parseProduct } from '../../domain/label/product.ts';
import type { ProductLookup } from '../../services/ports.ts';

export function createOpenFoodFacts({ fetch, timeoutMs = 20_000 }: { fetch: typeof globalThis.fetch; timeoutMs?: number }): ProductLookup {
  return {
    async lookup(code) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      let response: Response;
      try {
        const fields = 'product_name,brands,ingredients_text,allergens_tags,categories_tags,nutriments';
        response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${cleanCode(code)}.json?fields=${fields}`, {
          signal: controller.signal,
          headers: { 'User-Agent': 'GymFood/1.0 (personal use)' },
        });
      } catch {
        throw new Error(controller.signal.aborted ? 'timeout' : 'network');
      } finally {
        clearTimeout(timer);
      }
      if (response.status === 429) throw new Error('barcode_busy');
      if (response.status === 404) throw new Error('barcode_missing');
      const product = parseProduct(await response.json().catch(() => null));
      if (!product) throw new Error('barcode_missing');
      return product;
    },
  };
}
