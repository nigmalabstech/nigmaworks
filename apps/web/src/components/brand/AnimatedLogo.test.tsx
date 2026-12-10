import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AnimatedLogo } from './AnimatedLogo';

class FakeIO {
  static instances: FakeIO[] = [];
  constructor(private cb: IntersectionObserverCallback) {
    FakeIO.instances.push(this);
  }
  observe() {}
  disconnect() {}
  fire(isIntersecting: boolean) {
    this.cb([{ isIntersecting } as IntersectionObserverEntry], this as never);
  }
}

describe('AnimatedLogo', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    FakeIO.instances = [];
  });

  it('shows the complete logo when IntersectionObserver is unavailable', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = render(<AnimatedLogo />);
    expect(screen.getByRole('button', { name: /nigmaworks/i })).toBeInTheDocument();
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('class')).not.toMatch(/flogo-(wait|play)/);
    expect(container.querySelectorAll('.flogo-piece')).toHaveLength(0);
  });

  it('waits off-screen, then assembles when scrolled into view', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIO);
    const { container } = render(<AnimatedLogo />);
    expect(container.querySelector('svg')).toHaveClass('flogo-wait');
    expect(container.querySelectorAll('.flogo-piece')).toHaveLength(4);
    expect(container.querySelectorAll('.flogo-spark')).toHaveLength(8);

    const { act } = await import('react');
    act(() => FakeIO.instances[0]!.fire(true));
    expect(container.querySelector('svg')).toHaveClass('flogo-play');
  });

  it('replays when pressed', async () => {
    vi.stubGlobal('IntersectionObserver', FakeIO);
    const { container } = render(<AnimatedLogo />);
    const first = container.querySelector('svg');
    await userEvent.click(screen.getByRole('button', { name: /play the logo animation/i }));
    const second = container.querySelector('svg');
    expect(second).toHaveClass('flogo-play');
    expect(second).not.toBe(first); // remounted, so the CSS animations restart
  });
});
