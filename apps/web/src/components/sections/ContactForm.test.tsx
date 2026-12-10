import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from './ContactForm';
import { callsTo, mockApi } from '@/test/api';
import { renderWithProviders } from '@/test/renderApp';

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
    const fetchSpy = mockApi({});
    renderWithProviders(<ContactForm />);
    await send();

    const summary = await screen.findByRole('alert');
    expect(summary).toHaveTextContent(/please fix these/i);
    expect(screen.getByLabelText(/your name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/your name/i)).toHaveAccessibleDescription(/enter your name/i);
    expect(callsTo(fetchSpy, 'POST /contact')).toHaveLength(0);
  });

  it('sends the message and confirms success', async () => {
    const fetchSpy = mockApi({ 'POST /contact': { status: 202, body: { ok: true } } });
    renderWithProviders(<ContactForm />);
    await fillValid();
    await send();

    expect(await screen.findByRole('heading', { name: /message sent/i })).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    const [[url, init]] = callsTo(fetchSpy, 'POST /contact') as [[string, RequestInit]];
    expect(url).toBe('/api/v1/contact');
    expect(JSON.parse(init!.body as string)).toMatchObject({
      name: 'Ada Obi',
      email: 'ada@example.com',
    });
  });

  it('offers the email fallback when sending fails', async () => {
    mockApi({ 'POST /contact': { status: 500 } });
    renderWithProviders(<ContactForm />);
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
    renderWithProviders(<ContactForm />);
    const honeypot = document.getElementById('contact-website')!;
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('explains the rate limit and keeps the message', async () => {
    mockApi({ 'POST /contact': { status: 429, body: { message: 'Too Many Requests' } } });
    renderWithProviders(<ContactForm />);
    await fillValid();
    await send();

    expect(await screen.findByRole('alert')).toHaveTextContent(/several messages in a short time/i);
    expect(screen.getByLabelText(/your name/i)).toHaveValue('Ada Obi');
  });

  it('shows the API’s field errors next to the right fields', async () => {
    mockApi({
      'POST /contact': {
        status: 400,
        body: { message: 'Validation failed', errors: { email: 'This address bounced before' } },
      },
    });
    renderWithProviders(<ContactForm />);
    await fillValid();
    await send();

    const email = screen.getByLabelText(/email address/i);
    expect(await screen.findAllByText('This address bounced before')).not.toHaveLength(0);
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('link', { name: /email address/i })).toHaveAttribute(
      'href',
      '#contact-email',
    );
  });

  it('uses the contact email from the API in the fallback message', async () => {
    mockApi({
      'GET /settings/public': {
        body: {
          fitstyleUrl: '',
          contactEmail: 'hello@nigmaworks.example',
          phone: '+2349169092924',
          whatsapp: '2349169092924',
        },
      },
      'POST /contact': { status: 500 },
    });
    renderWithProviders(<ContactForm />);
    await fillValid();
    await send();
    expect(
      await screen.findByRole('link', { name: 'hello@nigmaworks.example' }),
    ).toBeInTheDocument();
  });
});
