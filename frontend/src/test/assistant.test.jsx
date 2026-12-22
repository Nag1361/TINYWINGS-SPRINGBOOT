import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import api, { clearAccessToken, refreshAccessToken } from '../services/api';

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

describe('Phase 11 Wings AI Assistant', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    clearAccessToken();
  });

  it('shows honest unconfigured state without generating fake AI replies', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'mock-token',
      user: {
        userId: 1,
        parentId: 1,
        fullName: 'Maya Parent',
        email: 'maya@example.com',
        role: 'PARENT',
      },
    });
    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: { unreadCount: 0 } } });
      }
      if (url === '/ai/status') {
        return Promise.resolve({
          data: {
            data: {
              configured: false,
              aiConsentGiven: false,
              maxMessageLength: 1500,
              safetyNotice: 'Wings Assistant provides general informational parenting guidance only.',
              supportedLanguages: ['en', 'te', 'hi'],
            },
          },
        });
      }
      if (url === '/ai/conversations') {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(
      <MemoryRouter initialEntries={['/assistant']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Wings Assistant is not configured/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send message/i })).toBeDisabled();
    expect(screen.queryByRole('link', { name: /Open Wings AI Assistant/i })).not.toBeInTheDocument();
  });

  it('creates a conversation, displays urgent notice, and supports retry on failure', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'mock-token',
      user: {
        userId: 1,
        parentId: 1,
        fullName: 'Maya Parent',
        email: 'maya@example.com',
        role: 'PARENT',
      },
    });
    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: { unreadCount: 0 } } });
      }
      if (url === '/ai/status') {
        return Promise.resolve({
          data: {
            data: {
              configured: true,
              aiConsentGiven: true,
              maxMessageLength: 1500,
              safetyNotice: 'General informational guidance only.',
              supportedLanguages: ['en', 'te', 'hi'],
            },
          },
        });
      }
      if (url === '/ai/conversations') {
        return Promise.resolve({ data: { data: [] } });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    api.post.mockImplementation((url, body) => {
      if (url === '/ai/conversations') {
        return Promise.resolve({
          data: {
            data: {
              id: 55,
              title: 'New parenting question',
              includeBabyContext: Boolean(body?.includeBabyContext),
              preferredLanguage: body?.preferredLanguage || 'en',
              messageCount: 0,
            },
          },
        });
      }
      if (url === '/ai/conversations/55/messages') {
        return Promise.reject({
          response: { data: { message: 'Wings Assistant timed out.' } },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });

    render(
      <MemoryRouter initialEntries={['/assistant']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    const input = await screen.findByPlaceholderText(/Ask a general parenting question/i);
    fireEvent.change(input, { target: { value: 'Trouble breathing what should I do?' } });
    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    expect(await screen.findByText(/Wings Assistant timed out/i)).toBeInTheDocument();

    api.post.mockImplementation((url) => {
      if (url === '/ai/conversations/55/messages') {
        return Promise.resolve({
          data: {
            data: {
              conversation: {
                id: 55,
                title: 'Trouble breathing what should I do?',
                includeBabyContext: false,
                preferredLanguage: 'en',
                messageCount: 2,
              },
              userMessage: {
                id: 1,
                role: 'USER',
                content: 'Trouble breathing what should I do?',
                urgentNotice: false,
                recommendedProducts: [],
              },
              assistantMessage: {
                id: 2,
                role: 'ASSISTANT',
                content: 'Seek emergency pediatric care right away.',
                urgentNotice: true,
                recommendedProducts: [
                  {
                    id: 99,
                    title: 'Should Never Show On Urgent',
                    retailerName: 'Shop',
                    externalUrl: 'https://example.com',
                  },
                ],
              },
            },
          },
        });
      }
      return Promise.resolve({ data: { data: {} } });
    });

    fireEvent.click(screen.getByRole('button', { name: /retry last question/i }));

    await waitFor(() => {
      expect(screen.getByText(/Seek emergency pediatric care right away/i)).toBeInTheDocument();
      expect(screen.getByText(/Potential urgent symptom noticed/i)).toBeInTheDocument();
      expect(screen.queryByText(/Should Never Show On Urgent/i)).not.toBeInTheDocument();
    });
  });

  it('renders verified catalog product recommendation cards for non-urgent replies', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'mock-token',
      user: {
        userId: 1,
        parentId: 1,
        fullName: 'Maya Parent',
        email: 'maya@example.com',
        role: 'PARENT',
      },
    });
    api.get.mockImplementation((url) => {
      if (url === '/babies') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/notifications/unread-count') {
        return Promise.resolve({ data: { data: { unreadCount: 0 } } });
      }
      if (url === '/ai/status') {
        return Promise.resolve({
          data: {
            data: {
              configured: true,
              aiConsentGiven: false,
              maxMessageLength: 1500,
              safetyNotice: 'General informational guidance only.',
              supportedLanguages: ['en', 'te', 'hi'],
            },
          },
        });
      }
      if (url === '/ai/conversations') {
        return Promise.resolve({
          data: {
            data: [
              {
                id: 77,
                title: 'Bottle pick',
                includeBabyContext: false,
                preferredLanguage: 'en',
                messageCount: 2,
              },
            ],
          },
        });
      }
      if (url === '/ai/conversations/77') {
        return Promise.resolve({
          data: {
            data: {
              id: 77,
              title: 'Bottle pick',
              includeBabyContext: false,
              preferredLanguage: 'en',
              messages: [
                { id: 1, role: 'USER', content: 'Any feeding bottle recommendations?', urgentNotice: false },
                {
                  id: 2,
                  role: 'ASSISTANT',
                  content: 'Here is a published option from Wings Store.',
                  urgentNotice: false,
                  recommendedProducts: [
                    {
                      id: 10,
                      slug: 'silicone-bottle',
                      title: 'Soft Silicone Feeding Bottle',
                      brandName: 'TinyCare',
                      ageStageTag: 'infant',
                      summary: 'Gentle BPA-free bottle for infants.',
                      editorialBadge: 'Parent Favorite',
                      externalUrl: 'https://example.com/bottle',
                      affiliateTagged: true,
                      categoryName: 'Feeding',
                      retailerName: 'Verified Baby Shop',
                      retailerDisclosure: 'Affiliate link disclosure.',
                    },
                  ],
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(
      <MemoryRouter initialEntries={['/assistant']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText(/Soft Silicone Feeding Bottle/i)).toBeInTheDocument();
    expect(screen.getByText(/Verified Wings Store Catalog Picks/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /View/i })).toHaveAttribute('href', 'https://example.com/bottle');
    expect(screen.getByRole('button', { name: /Copy response/i })).toBeInTheDocument();
  });

  it('shows floating Wings AI button on authenticated parent pages', async () => {
    refreshAccessToken.mockResolvedValue({
      accessToken: 'mock-token',
      user: {
        userId: 1,
        parentId: 1,
        fullName: 'Maya Parent',
        email: 'maya@example.com',
        role: 'PARENT',
      },
    });
    api.get.mockResolvedValue({ data: { data: [] } });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByRole('link', { name: /Open Wings AI Assistant/i })).toHaveAttribute('href', '/assistant');
  });
});
