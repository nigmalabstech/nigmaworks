import axe from 'axe-core';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AdminApp } from './AdminApp';
import { moveId } from './reorder';
import { callsTo, mockApi } from '@/test/api';
import { testQueryClient } from '@/test/renderApp';
import { ThemeProvider } from '@/lib/theme';

const ME = { id: 'u1', email: 'admin@example.com', name: 'Admin' };

const team = [
  {
    id: 'adara',
    fullName: 'Adara Gladness Ademide',
    role: 'CTO',
    bio: null,
    photoUrl: null,
    linkedinUrl: null,
    order: 0,
    isPublished: true,
  },
  {
    id: 'bright',
    fullName: 'Akinkuotu Bright Toluwase',
    role: 'Software Engineer',
    bio: null,
    photoUrl: null,
    linkedinUrl: null,
    order: 1,
    isPublished: false,
  },
];

const messages = {
  items: [
    {
      id: 'm1',
      name: 'Chioma Obi',
      email: 'chioma@example.com',
      company: 'Snacks Ltd',
      service: 'ai-video',
      message: 'We need a short product video.',
      status: 'NEW',
      emailedAt: null,
      emailError: 'Not emailed: SMTP is not configured',
      createdAt: '2026-12-10T10:00:00.000Z',
    },
  ],
  total: 1,
  counts: { NEW: 1, READ: 0, ARCHIVED: 0 },
};

function renderAdmin(path: string) {
  const router = createMemoryRouter([{ path: '/admin/*', Component: AdminApp }], {
    initialEntries: [path],
  });
  render(
    <QueryClientProvider client={testQueryClient()}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  );
  return router;
}

/** Every admin change must carry the X-NW-Admin header (cross-site protection). */
function headerOf(call: unknown[]) {
  return ((call[1] as RequestInit).headers as Record<string, string>)['X-NW-Admin'];
}

describe('admin sign-in', () => {
  it('sends signed-out visitors to the sign-in page, then into the inbox', async () => {
    let signedIn = false;
    const spy = mockApi({
      'GET /auth/me': () => (signedIn ? { body: ME } : { status: 401 }),
      'POST /auth/login': () => {
        signedIn = true;
        return { body: ME };
      },
      'GET /admin/messages': { body: messages },
    });
    const router = renderAdmin('/admin/team');

    expect(
      await screen.findByRole('heading', { name: /sign in to the admin/i }),
    ).toBeInTheDocument();
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    );

    await userEvent.type(screen.getByLabelText('Email'), 'admin@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'correct horse battery');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    // Back to where they were heading.
    await waitFor(() => expect(router.state.location.pathname).toBe('/admin/team'));
    expect(
      JSON.parse((callsTo(spy, 'POST /auth/login')[0]![1] as RequestInit).body as string),
    ).toEqual({
      email: 'admin@example.com',
      password: 'correct horse battery',
    });
  });

  it('explains a wrong password without saying which part was wrong', async () => {
    mockApi({
      'GET /auth/me': { status: 401 },
      'POST /auth/login': { status: 401, body: { message: 'Email or password is incorrect' } },
    });
    renderAdmin('/admin/login');
    await userEvent.type(await screen.findByLabelText('Email'), 'admin@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrong one');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/email and password don’t match/i);
  });
});

describe('inbox', () => {
  it('opens a message, marks it read and offers to resend a failed email', async () => {
    const spy = mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': { body: messages },
      'PATCH /admin/messages/m1': { body: { ...messages.items[0], status: 'READ' } },
    });
    renderAdmin('/admin');

    await screen.findByRole('button', { name: /chioma obi/i });
    expect(await screen.findByRole('link', { name: /inbox\s*\(1 new\)/i })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: /chioma obi/i }));

    const detail = await screen.findByRole('article', { name: 'Chioma Obi' });
    expect(within(detail).getByText('Snacks Ltd')).toBeInTheDocument();
    expect(within(detail).getByRole('link', { name: /reply by email/i })).toHaveAttribute(
      'href',
      expect.stringMatching(/^mailto:chioma@example\.com\?subject=/),
    );
    expect(
      within(detail).getByRole('button', { name: /try sending the email again/i }),
    ).toBeInTheDocument();

    await waitFor(() => expect(callsTo(spy, 'PATCH /admin/messages/m1')).toHaveLength(1));
    const [call] = callsTo(spy, 'PATCH /admin/messages/m1');
    expect(JSON.parse((call![1] as RequestInit).body as string)).toEqual({ status: 'READ' });
    expect(headerOf(call!)).toBe('1');
  });

  it('asks before deleting a message', async () => {
    const spy = mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': {
        body: { ...messages, items: [{ ...messages.items[0], status: 'READ' }] },
      },
      'DELETE /admin/messages/m1': { status: 204 },
    });
    renderAdmin('/admin?m=m1');
    await userEvent.click(await screen.findByRole('button', { name: /^delete$/i }));
    expect(screen.getByRole('heading', { name: /delete this message/i })).toBeInTheDocument();
    expect(callsTo(spy, 'DELETE /admin/messages/m1')).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: /delete message/i }));
    await waitFor(() => expect(callsTo(spy, 'DELETE /admin/messages/m1')).toHaveLength(1));
  });
});

describe('team editor', () => {
  it('shows hidden members, reorders and edits', async () => {
    const spy = mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': { body: messages },
      'GET /admin/team': { body: team },
      'PUT /admin/team/order': { body: [...team].reverse() },
      'PATCH /admin/team/adara': () => ({ body: { ...team[0], role: 'Chief Technology Officer' } }),
    });
    renderAdmin('/admin/team');

    expect(await screen.findByText('Hidden')).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: /move akinkuotu bright toluwase up/i }),
    );
    await waitFor(() => expect(callsTo(spy, 'PUT /admin/team/order')).toHaveLength(1));
    expect(
      JSON.parse((callsTo(spy, 'PUT /admin/team/order')[0]![1] as RequestInit).body as string),
    ).toEqual({
      ids: ['bright', 'adara'],
    });
    await userEvent.click(screen.getByRole('button', { name: /edit adara/i }));
    const role = await screen.findByLabelText('Role');
    await userEvent.clear(role);
    await userEvent.type(role, 'Chief Technology Officer');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(callsTo(spy, 'PATCH /admin/team/adara')).toHaveLength(1));
    const call = callsTo(spy, 'PATCH /admin/team/adara')[0]!;
    expect(headerOf(call)).toBe('1');
    expect(JSON.parse((call[1] as RequestInit).body as string)).toMatchObject({
      fullName: 'Adara Gladness Ademide',
      role: 'Chief Technology Officer',
      isPublished: true,
    });
    expect(await screen.findByText(/adara gladness ademide saved/i)).toBeInTheDocument();
  });

  it('validates before saving', async () => {
    const spy = mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': { body: messages },
      'GET /admin/team': { body: team },
    });
    renderAdmin('/admin/team');
    await userEvent.click(await screen.findByRole('button', { name: /add team member/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Enter a full name')).toBeInTheDocument();
    expect(callsTo(spy, 'POST /admin/team')).toHaveLength(0);
  });
});

describe('settings', () => {
  it('saves the Fitstyle link', async () => {
    const settings = {
      fitstyleUrl: '',
      contactEmail: 'nigmalabstech@gmail.com',
      phone: '+2349169092924',
      whatsapp: '2349169092924',
    };
    const spy = mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': { body: messages },
      'GET /admin/settings': { body: settings },
      'PUT /admin/settings': (init) => ({ body: JSON.parse(init!.body as string) }),
    });
    renderAdmin('/admin/settings');
    const field = await screen.findByLabelText(/fitstyle website/i);
    expect(screen.getByText(/shown as 0916 909 2924/i)).toBeInTheDocument();
    await userEvent.type(field, 'https://fitstyle.example');
    await userEvent.click(screen.getByRole('button', { name: /save settings/i }));
    await waitFor(() => expect(callsTo(spy, 'PUT /admin/settings')).toHaveLength(1));
    expect(await screen.findByText('Settings saved')).toBeInTheDocument();
  });
});

describe('moveId', () => {
  it('swaps neighbours and ignores moves past either end', () => {
    expect(moveId(['a', 'b', 'c'], 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moveId(['a', 'b', 'c'], 'b', 1)).toEqual(['a', 'c', 'b']);
    expect(moveId(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
  });
});

describe('admin accessibility', () => {
  const pages: [string, string | RegExp][] = [
    ['/admin/login', /sign in to the admin/i],
    ['/admin?m=m1', 'Chioma Obi'],
    ['/admin/team', 'Team'],
    ['/admin/services', 'Services'],
    ['/admin/settings', 'Settings'],
  ];

  it.each(pages)('%s has no detectable violations', async (path, heading) => {
    const signedIn = path !== '/admin/login';
    mockApi({
      'GET /auth/me': signedIn ? { body: ME } : { status: 401 },
      'GET /admin/messages': { body: messages },
      'PATCH /admin/messages/m1': { body: { ...messages.items[0], status: 'READ' } },
      'GET /admin/team': { body: team },
      'GET /admin/services': {
        body: [
          {
            id: 'ai-video',
            category: 'AI',
            title: 'AI Video Creation',
            audience: null,
            summary: 'Short films and adverts.',
            tags: ['Ads'],
            icon: 'clapperboard',
            order: 0,
            isPublished: true,
          },
        ],
      },
      'GET /admin/settings': {
        body: {
          fitstyleUrl: '',
          contactEmail: 'a@example.com',
          phone: '+2349169092924',
          whatsapp: '2349169092924',
        },
      },
    });
    renderAdmin(path);
    await screen.findByRole('heading', { name: heading });
    const results = await axe.run(document.body, {
      // jsdom cannot compute colours; contrast is covered by styles/tokens.test.ts.
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(
      results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ).toEqual([]);
  });
});

describe('tab titles', () => {
  it('names the admin page in the browser tab', async () => {
    mockApi({
      'GET /auth/me': { body: ME },
      'GET /admin/messages': { body: messages },
      'GET /admin/team': { body: team },
    });
    renderAdmin('/admin/team');
    await screen.findByRole('heading', { name: 'Team' });
    expect(document.title).toBe('Team · NigmaWorks admin');
  });
});
