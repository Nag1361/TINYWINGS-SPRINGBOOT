import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import StorePage from '../pages/store/StorePage';
import AdminCatalogPage from '../pages/admin/AdminCatalogPage';
import { productDestination } from '../services/store';
import api from '../services/api';

vi.mock('../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() },
  extractApiError: e => e.message,
}));
const bib = {
  id: 15, slug: 'blue', title: 'Blue bib', brandName: 'Sample', ageStageTag: 'Baby',
  summary: 'For the changing bag', categoryName: 'Feeding', categorySlug: 'feeding-nursing',
  retailerName: 'FirstCry', retailerCode: 'FIRSTCRY', retailerId: 3, categoryId: 4,
  active: true, externalUrl: 'https://www.firstcry.com/sample/bib/9290447/product-detail',
};

function shop(path = '/store') {
  render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/store" element={<StorePage />} />
    <Route path="/store/product/:slug" element={<StorePage />} />
    <Route path="/store/wishlist" element={<StorePage wishlist />} />
  </Routes></MemoryRouter>);
}

describe('Wings Store', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    const routes = {
      '/store/products': [bib], '/store/products/blue': bib, '/store/wishlist': [],
      '/admin/catalog/products': [bib], '/admin/catalog/categories': [{ id: 4, name: 'Feeding', active: true }],
      '/admin/catalog/retailers': [{ id: 3, name: 'FirstCry', code: 'FIRSTCRY', enabled: true }],
    };
    api.get.mockImplementation(async url => ({ data: { data: routes[url] } }));
  });

  it('filters the shelf, saves an item and removes it from the wishlist', async () => {
    shop();
    const input = await screen.findByRole('searchbox');
    fireEvent.change(input, { target: { value: 'blanket' } });
    expect(screen.queryByText('Blue bib')).toBeNull();
    fireEvent.click(screen.getByText('Clear filters'));
    fireEvent.click(screen.getByRole('button', {name:/Save to wishlist/}));
    await screen.findByText('Saved');
    expect(api.post).toHaveBeenCalledWith('/store/wishlist', { productId: 15 });
    api.get.mockImplementation(async url => ({ data: { data: url.endsWith('wishlist') ? [{productId:15}] : [bib] } }));
    fireEvent.click(screen.getByRole('link', { name:/Wishlist/ }));
    await screen.findByText('Your wishlist');
    fireEvent.click(await screen.findByRole('button',{name:/Remove from wishlist/}));
    expect(await screen.findByText(/Tap Save/)).toBeVisible();
    expect(api.delete).toHaveBeenCalledWith('/store/wishlist/15');
  });

  it('limits outbound links to the right retailer and discloses external checkout', async () => {
    shop('/store/product/blue');
    const link = await screen.findByRole('link',{ name:/Visit FirstCry/ });
    expect(link).toHaveAttribute('href', bib.externalUrl);
    expect(link).toHaveAttribute('rel','noopener noreferrer');
    expect(productDestination({ ...bib, retailerCode: 'MYNTRA' })).toBeNull();
    expect(productDestination({ ...bib, externalUrl: 'https://www.firstcry.com.example.org/item/1/product-detail' })).toBeNull();
  });

  it('saves product publication status with the admin API', async () => {
    render(<AdminCatalogPage />);
    fireEvent.click(await screen.findByText('Edit'));
    fireEvent.click(screen.getByLabelText('Publish product'));
    fireEvent.click(screen.getByText('Save changes'));
    await waitFor(() => expect(api.put).toHaveBeenCalledWith('/admin/catalog/products/15',
      expect.objectContaining({ active:false, categoryId:4, retailerId:3, externalUrl:bib.externalUrl })));
    expect(await screen.findByText('Product saved.')).toBeVisible();
  });
});
