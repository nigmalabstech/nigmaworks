import { render, screen } from '@testing-library/react';
import { Fitstyle } from './Fitstyle';

describe('Fitstyle section', () => {
  it('shows "launching soon" while there is no URL', () => {
    render(<Fitstyle url="" />);
    expect(screen.queryByRole('link', { name: /visit fitstyle/i })).not.toBeInTheDocument();
    expect(screen.getByText(/launching soon/i)).toBeInTheDocument();
  });

  it('links to the site in a new tab once the URL is set', () => {
    render(<Fitstyle url="https://fitstyle.example" />);
    const link = screen.getByRole('link', { name: /visit fitstyle/i });
    expect(link).toHaveAttribute('href', 'https://fitstyle.example');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
  });

  it('is a labelled case study article', () => {
    render(<Fitstyle url="" />);
    expect(screen.getByRole('article', { name: /fitstyle: your style/i })).toBeInTheDocument();
  });

  it('describes the illustration for screen readers', () => {
    render(<Fitstyle url="" />);
    expect(screen.getByRole('img', { name: /woman holding up her phone/i })).toBeInTheDocument();
  });
});
