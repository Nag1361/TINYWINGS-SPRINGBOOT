import api from './api';

const get = async (path, signal) => (await api.get(path, { signal })).data.data;

export async function loadShop(slug, signal) {
  const [items, saved] = await Promise.all([
    get('/store/products' + (slug ? '/' + encodeURIComponent(slug) : ''), signal),
    get('/store/wishlist', signal),
  ]);
  return { products: slug ? [items] : items, saved: saved.map(row => row.productId) };
}

export async function changeSave(productId, remove) {
  if (remove) await api.delete('/store/wishlist/' + productId);
  else await api.post('/store/wishlist', { productId });
}

export async function loadCatalog(signal) {
  const [products, categories, retailers] = await Promise.all(
    ['products', 'categories', 'retailers'].map(kind => get('/admin/catalog/' + kind, signal))
  );
  return { products, categories, retailers };
}

export async function saveEntry(kind, id, fields) {
  const path = '/admin/catalog/' + kind;
  if (id) await api.put(path + '/' + id, fields);
  else await api.post(path, fields);
}

const destinations = {
  MYNTRA: ['myntra.com', /^\/.+\/\d+\/buy\/?$/],
  FIRSTCRY: ['firstcry.com', /^\/.+\/\d+\/product-detail\/?$/],
  AMAZON_IN: ['amazon.in', /^\/(?:[^/]+\/)?dp\/[a-zA-Z0-9]{10}\/?$/],
  APOLLO_PHARMACY: ['apollopharmacy.in', /^\/otc\/[a-zA-Z0-9_-]+\/?$/],
};

export function productDestination(item) {
  try {
    const [domain, pattern] = destinations[item.retailerCode];
    const u = new URL(item.externalUrl);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || u.hash ||
        ![domain, 'www.' + domain].includes(u.hostname) || !pattern.test(u.pathname)) return null;
    return u.href;
  } catch {
    return null;
  }
}
