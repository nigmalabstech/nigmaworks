import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilmLightbox } from './FilmLightbox';

function renderLightbox() {
  render(
    <FilmLightbox src="/film.mp4" poster="/poster.webp" title="Demo film" description="A demo" />,
  );
  // A closed <dialog> is not in jsdom's accessibility tree, so select it directly.
  return document.querySelector<HTMLDialogElement>('dialog[aria-label="Demo film"]')!;
}

describe('FilmLightbox', () => {
  it('loads nothing until the visitor presses play', () => {
    const dialog = renderLightbox();
    expect(dialog.open).toBe(false);
    expect(dialog.querySelector('video')).not.toHaveAttribute('src');
  });

  it('opens the film with sound, then pauses it when closed', async () => {
    const dialog = renderLightbox();
    await userEvent.click(screen.getByRole('button', { name: /play the film: demo film/i }));
    const video = dialog.querySelector('video')!;
    expect(dialog.open).toBe(true);
    expect(video).toHaveAttribute('src', '/film.mp4');
    expect(video.muted).toBe(false);
    expect(video.paused).toBe(false);

    await userEvent.click(screen.getByRole('button', { name: /close video/i }));
    dialog.dispatchEvent(new Event('close')); // jsdom does not fire it for us
    expect(dialog.open).toBe(false);
    expect(video.paused).toBe(true);
  });
});
