import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShowcaseVideo } from './ShowcaseVideo';

function renderVideo() {
  render(<ShowcaseVideo src="/video.mp4" poster="/poster.webp" label="Demo reel" />);
  return document.querySelector('video')!;
}

describe('ShowcaseVideo', () => {
  it('downloads nothing until needed and shows the poster', () => {
    const video = renderVideo();
    expect(video).not.toHaveAttribute('src');
    expect(video).toHaveAttribute('poster', '/poster.webp');
    expect(video).toHaveAttribute('preload', 'none');
    expect(video).toHaveAccessibleName('Demo reel');
  });

  it('plays and pauses from the visible button', async () => {
    const video = renderVideo();
    await userEvent.click(screen.getByRole('button', { name: 'Play video' }));
    expect(video).toHaveAttribute('src', '/video.mp4');
    expect(video.paused).toBe(false);

    await userEvent.click(screen.getByRole('button', { name: 'Pause video' }));
    expect(video.paused).toBe(true);
  });

  it('starts muted and lets the visitor turn sound on', async () => {
    const video = renderVideo();
    const sound = screen.getByRole('button', { name: 'Sound' });
    expect(video.muted).toBe(true);
    expect(sound).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(sound);
    expect(video.muted).toBe(false);
    expect(sound).toHaveAttribute('aria-pressed', 'true');
  });
});
