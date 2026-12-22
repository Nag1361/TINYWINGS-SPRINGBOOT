import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import {
  DataTable,
  DrawerPanel,
  FilterToolbar,
  MetricTile,
  SkeletonDashboard,
  TabNav,
} from '../components/ui';
import { refreshAccessToken } from '../services/api';

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    },
    refreshAccessToken: vi.fn(),
  };
});

function InteractivePrimitivesHarness() {
  const [tab, setTab] = useState('catalog');
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const rows = [
    { id: 1, item: 'Organic Cotton Onesie', status: 'ACTIVE' },
    { id: 2, item: 'Vitamin D3 Drops', status: 'COMPLETED' },
  ].filter((r) => r.item.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <MetricTile label="Reusable Metric" value="42" hint="Portal ready" />
      <TabNav
        tabs={[
          { id: 'catalog', label: 'Catalog Ready' },
          { id: 'orders', label: 'Admin Queue' },
        ]}
        activeTab={tab}
        onChange={setTab}
      />
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter records..."
        rightSlot={
          <button type="button" onClick={() => setDrawerOpen(true)}>
            Inspect Drawer
          </button>
        }
      />
      <DataTable
        columns={[
          { key: 'item', header: 'Item' },
          { key: 'status', header: 'Status' },
        ]}
        rows={rows}
      />
      <DrawerPanel isOpen={drawerOpen} title="Preview Drawer" onClose={() => setDrawerOpen(false)}>
        <p>Drawer Body Content</p>
      </DrawerPanel>
      <SkeletonDashboard />
    </div>
  );
}

describe('Phase 7 UI System & Landing Experience', () => {
  it('renders editorial landing page with visual assets and CTAs', async () => {
    refreshAccessToken.mockRejectedValue(new Error('Not logged in'));

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /Growing together, one little moment at a time\./i })
    ).toBeInTheDocument();
    expect(screen.getByAltText(/Warm sunlit minimalist baby nursery/i)).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Get Started/i })[0]).toHaveAttribute('href', '/register');
    expect(screen.getByRole('heading', { name: /Gentle on tired eyes, day or night\./i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Thoughtful baby essentials, transparently linked\./i })).toBeInTheDocument();
  });

  it('supports reusable e-commerce/admin-ready UI primitives (TabNav, FilterToolbar, DataTable, DrawerPanel)', () => {
    render(<InteractivePrimitivesHarness />);

    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('Organic Cotton Onesie')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Admin Queue' }));
    expect(screen.getByRole('tab', { name: 'Admin Queue' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.change(screen.getByPlaceholderText('Filter records...'), { target: { value: 'Vitamin' } });
    expect(screen.queryByText('Organic Cotton Onesie')).not.toBeInTheDocument();
    expect(screen.getByText('Vitamin D3 Drops')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Inspect Drawer' }));
    expect(screen.getByText('Drawer Body Content')).toBeInTheDocument();
  });
});
