import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from './ContactForm';

async function fillValid() {
  await userEvent.type(screen.getByLabelText(/your name/i), 'Ada Obi');
  await userEvent.type(screen.getByLabelText(/email address/i), 'ada@example.com');
  await userEvent.type(
    screen.getByLabelText(/tell us about your project/i),
    'We would like a mobile app for our store.',
  );
}

const send = () => userEvent.click(screen.getByRole('button', { name: /send message/i }));

describe('Contact form', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows an error summary and inline errors when submitted empty', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    render(<ContactForm />);
    await send();

    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent(/please fix these/i);
    expect(screen.getByLabelText(/your name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/your name/i)).toHaveAccessibleDescription(/enter your name/i);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('sends the message and confirms success', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response(null, { status: 201 }));
    render(<ContactForm />);
    await fillValid();
    await send();

    expect(await screen.findByRole('heading', { name: /message sent/i })).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    const [url, init] = fetchSpy.mock.calls[0]!;
    expect(url).toBe('/api/v1/contact');
    expect(JSON.parse(init!.body as string)).toMatchObject({
      name: 'Ada Obi',
      email: 'ada@example.com',
    });
  });

  it('offers the email fallback when sending fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(null, { status: 500 }));
    render(<ContactForm />);
    await fillValid();
    await send();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/couldn't send your message/i);
    expect(screen.getAllByRole('link', { name: 'nigmalabstech@gmail.com' }).length).toBeGreaterThan(
      0,
    );
    // The visitor's text is kept so they can retry.
    expect(screen.getByLabelText(/tell us about your project/i)).toHaveValue(
      'We would like a mobile app for our store.',
    );
  });

  it('keeps the honeypot field away from keyboard and screen reader users', () => {
    render(<ContactForm />);
    const honeypot = document.getElementById('contact-website')!;
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
