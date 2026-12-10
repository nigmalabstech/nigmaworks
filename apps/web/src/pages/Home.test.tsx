import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { renderHome } from '@/test/renderApp';
import { mockApi } from '@/test/api';

describe('Home page', () => {
  it('has the expected landmarks, one h1 and every section', () => {
    renderHome();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    for (const name of [
      /things we've built/i,
      /put ai to work/i,
      /cross-platform solutions/i,
      /putting the pieces together/i,
      /build something together/i,
      /have an idea\? let's build it/i,
    ]) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
  });

  it('shows real work first: hero collage and the Work section with Fitstyle and the film', () => {
    renderHome();
    const hero = screen.getByRole('region', { name: /we build what your brand needs/i });
    expect(
      within(hero).getByRole('img', { name: /still from our ai-made film/i }),
    ).toBeInTheDocument();
    expect(
      within(hero).getByRole('img', { name: /fitstyle app's discover screen/i }),
    ).toBeInTheDocument();

    const work = screen.getByRole('region', { name: /things we've built/i });
    expect(
      within(work).getByRole('article', { name: /fitstyle: your style/i }),
    ).toBeInTheDocument();
    expect(within(work).getByRole('button', { name: /play the film/i })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveTextContent(/work/i);
  });

  it('offers WhatsApp as a main contact option with a pre-filled message', () => {
    renderHome();
    const links = screen.getAllByRole('link', { name: /chat on whatsapp/i });
    // Hero, contact section and closing band.
    expect(links.length).toBeGreaterThanOrEqual(3);
    for (const link of links) {
      expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/2349169092924\?text=/);
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    }
  });

  it('lists all four team members, with initials when there is no photo', () => {
    renderHome();
    const team = screen.getByRole('region', { name: /putting the pieces together/i });
    expect(within(team).getAllByRole('article')).toHaveLength(4);
    expect(
      within(team).getByRole('img', { name: /portrait of adara gladness ademide/i }),
    ).toBeInTheDocument();
    expect(
      within(team).getByRole('img', { name: /akinkuotu bright toluwase \(photo coming soon\)/i }),
    ).toBeInTheDocument();
  });

  it('shows the team video and the training illustration in the AI services', () => {
    renderHome();
    const ai = screen.getByRole('region', { name: /put ai to work/i });
    expect(within(ai).getByLabelText(/ai-generated cartoon short/i).tagName).toBe('VIDEO');
    expect(within(ai).getByRole('img', { name: /model training/i })).toBeInTheDocument();
  });

  // The visual "/" is hidden from screen readers, which hear "01 of 02" instead.
  it('presents the AI services as an ordered, numbered sequence of cards', () => {
    renderHome();
    const ai = screen.getByRole('region', { name: /put ai to work/i });
    const cards = within(ai).getAllByRole('article');
    expect(cards.map((c) => c.getAttribute('aria-labelledby'))).toEqual([
      'ai-video-title',
      'ai-model-training-title',
    ]);
    expect(cards[0]).toHaveAccessibleName('AI Video Creation');
    expect(cards[0]).toHaveTextContent(/01\s*\/?\s*of\s*02/);
    expect(cards[1]).toHaveTextContent(/02\s*\/?\s*of\s*02/);
  });

  it('pre-selects the service when "Enquire" is clicked', async () => {
    renderHome();
    await userEvent.click(screen.getByRole('link', { name: /enquire about model training/i }));
    expect(await screen.findByLabelText(/what can we help with/i)).toHaveValue('ai-model-training');
  });

  it('opens and closes the mobile menu', async () => {
    renderHome();
    await userEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const menu = screen.getByRole('dialog', { name: /site menu/i });
    expect(menu).toHaveAttribute('open');
    await userEvent.click(within(menu).getByRole('button', { name: /close menu/i }));
    expect(menu).not.toHaveAttribute('open');
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderHome();
    const results = await axe.run(container, {
      // jsdom cannot compute colours; contrast is covered by styles/tokens.test.ts.
      rules: { 'color-contrast': { enabled: false } },
    });
    const summary = results.violations.map(
      (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`,
    );
    expect(summary).toEqual([]);
  });

  it('shows live content from the API once it arrives', async () => {
    mockApi({
      'GET /settings/public': {
        body: {
          fitstyleUrl: 'https://fitstyle.example',
          contactEmail: 'nigmalabstech@gmail.com',
          phone: '+2349169092924',
          whatsapp: '2349169092924',
        },
      },
      'GET /team': {
        body: [{ id: 'new-hire', fullName: 'New Person', role: 'Product Designer', order: 0 }],
      },
      'GET /services': {
        body: [
          {
            id: 'ai-voice',
            category: 'AI',
            title: 'AI Voiceovers',
            audience: 'For creators',
            summary: 'Natural voiceovers in many languages.',
            tags: ['Voice'],
            icon: 'unknown-icon',
            order: 0,
          },
        ],
      },
    });
    renderHome();

    expect(await screen.findByRole('link', { name: /visit fitstyle/i })).toHaveAttribute(
      'href',
      'https://fitstyle.example',
    );
    expect(await screen.findByRole('heading', { name: 'New Person' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'AI Voiceovers' })).toBeInTheDocument();
    // A service the site has no artwork for still renders, without a media panel.
    expect(screen.queryByRole('heading', { name: 'AI Video Creation' })).not.toBeInTheDocument();
  });
});
