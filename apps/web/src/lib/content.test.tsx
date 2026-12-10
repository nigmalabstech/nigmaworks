import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { formatPhone, serviceInterest, useServices, useSettings, useTeam } from './content';
import { mockApi } from '@/test/api';
import { testQueryClient } from '@/test/renderApp';
import { bundledPhotos, team as fallbackTeam } from '@/content/site';

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>;
}

const apiTeam = [
  { id: 'adara', fullName: 'Adara Gladness Ademide', role: 'CTO', order: 0 },
  {
    id: 'new-hire',
    fullName: 'New Person',
    role: 'Designer',
    photoUrl: '/uploads/new.webp',
    order: 1,
  },
];

describe('useTeam', () => {
  it('shows the bundled team at once, then the live team', async () => {
    mockApi({ 'GET /team': { body: apiTeam } });
    const { result } = renderHook(() => useTeam(), { wrapper });
    expect(result.current.map((m) => m.id)).toEqual(fallbackTeam.map((m) => m.id));

    await waitFor(() => expect(result.current.map((m) => m.id)).toEqual(['adara', 'new-hire']));
    // A seeded member without an uploaded photo keeps the bundled one; uploads win.
    expect(result.current[0]!.photoUrl).toBe(bundledPhotos.adara);
    expect(result.current[1]!.photoUrl).toBe('/uploads/new.webp');
  });

  it('keeps the bundled team when the API is down', async () => {
    const spy = mockApi({});
    const { result } = renderHook(() => useTeam(), { wrapper });
    await waitFor(() => expect(spy).toHaveBeenCalled());
    expect(result.current).toHaveLength(fallbackTeam.length);
  });

  it('ignores a response that does not match the schema', async () => {
    const spy = mockApi({ 'GET /team': { body: [{ id: 1, name: 'broken' }] } });
    const { result } = renderHook(() => useTeam(), { wrapper });
    await waitFor(() => expect(spy).toHaveBeenCalled());
    await new Promise((r) => setTimeout(r, 20));
    expect(result.current.map((m) => m.id)).toEqual(fallbackTeam.map((m) => m.id));
  });
});

describe('useServices', () => {
  it('filters by category and sorts by order', async () => {
    mockApi({
      'GET /services': {
        body: [
          {
            id: 'b',
            category: 'AI',
            title: 'Second',
            audience: '',
            summary: '',
            tags: [],
            icon: 'brain',
            order: 2,
          },
          {
            id: 'web',
            category: 'DEVELOPMENT',
            title: 'Web',
            audience: '',
            summary: '',
            tags: [],
            icon: 'globe',
            order: 0,
          },
          {
            id: 'a',
            category: 'AI',
            title: 'First',
            audience: '',
            summary: '',
            tags: [],
            icon: 'brain',
            order: 1,
          },
        ],
      },
    });
    const { result } = renderHook(() => useServices('AI'), { wrapper });
    await waitFor(() => expect(result.current.map((s) => s.id)).toEqual(['a', 'b']));
  });
});

describe('useSettings', () => {
  it('builds the phone display and WhatsApp link from live settings', async () => {
    mockApi({
      'GET /settings/public': {
        body: {
          fitstyleUrl: 'https://fitstyle.example',
          contactEmail: 'hello@example.com',
          phone: '+2348012345678',
          whatsapp: '+234 801 234 5678',
        },
      },
    });
    const { result } = renderHook(() => useSettings(), { wrapper });
    expect(result.current.phoneDisplay).toBe('0916 909 2924'); // fallback first
    await waitFor(() => expect(result.current.fitstyleUrl).toBe('https://fitstyle.example'));
    expect(result.current.phoneDisplay).toBe('0801 234 5678');
    expect(result.current.whatsappHref('Hi')).toBe('https://wa.me/2348012345678?text=Hi');
  });
});

describe('helpers', () => {
  it('formats Nigerian numbers and leaves others alone', () => {
    expect(formatPhone('+2349169092924')).toBe('0916 909 2924');
    expect(formatPhone('+44 20 7946 0958')).toBe('+44 20 7946 0958');
  });

  it('maps service ids to contact form options', () => {
    expect(serviceInterest('ai-video')).toBe('ai-video');
    expect(serviceInterest('something-new')).toBe('other');
  });
});

describe('contact form options', () => {
  it('stay in step with the shared list', async () => {
    const { SERVICE_INTERESTS } = await import('@nigmaworks/shared');
    for (const id of SERVICE_INTERESTS) expect(serviceInterest(id)).toBe(id);
  });
});
