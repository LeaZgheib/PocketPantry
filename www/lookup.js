export async function lookup(code, signal, fetcher = fetch) {
  const url = 'https://world.openfoodfacts.org/api/v2/product/' + encodeURIComponent(code) + '.json?fields=product_name';
  const response = await fetcher(url,{signal});
  if (response.status === 404) return '';
  if (!response.ok) throw new Error('Lookup failed');
  const data = await response.json();
  return data.status === 0 ? '' : (data.product?.product_name || '').trim();
}
