import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { renderHome } from '@/test/renderApp';

describe('Home page', () => {
  it('has the expected landmarks, one h1 and every section', () => {
    renderHome();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    for (const name of [
      /put ai to work/i,
      /cross-platform solutions/i,
      /fitstyle: your style/i,
      /putting the pieces together/i,
      /build something together/i,
    ]) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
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
});
