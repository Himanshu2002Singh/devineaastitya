import { Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import Field from '../components/ui/Field.jsx';
import SocialIcon from '../components/ui/SocialIcons.jsx';
import { SITE } from '../data/site.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { api } from '../lib/api.js';

export default function ContactPage() {
  usePageTitle('Contact Us');
  const [state, setState] = useState({ busy: false, sent: false, error: null });
  const submit = async event => {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true, sent: false, error: null });
    try {
      await api.post('/contact', Object.fromEntries(new FormData(form)));
      form.reset();
      setState({ busy: false, sent: true, error: null });
    } catch (error) {
      setState({ busy: false, sent: false, error: error.message });
    }
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-center text-2xl font-semibold">Contact <span className="text-brand">Divinee Asstitva</span></h1>
      <p className="mt-1 text-center text-sm text-gray-500">{SITE.name} – {SITE.tagline}</p>
      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_300px]">
        <form onSubmit={submit} className="card space-y-4 p-6">
          <h2 className="font-semibold text-brand">Send us a Message</h2>
          <Field label="Full name" name="name" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Email address" name="email" type="email" required />
            <Field label="Phone number" name="phone" type="tel" />
          </div>
          <Field label="Subject" name="subject" />
          <Field label="Message" name="message" as="textarea" rows={5} required />
          {state.error && <p className="text-sm text-red-600" role="alert">{state.error}</p>}
          {state.sent && <p className="text-sm text-brand" role="status">Thank you! We’ll get back to you soon.</p>}
          <button type="submit" className="btn-primary" disabled={state.busy}>{state.busy ? 'Sending…' : 'Send'}</button>
        </form>
        <div className="card h-fit space-y-4 p-6 text-sm">
          <h2 className="font-semibold text-brand">Get in Touch</h2>
          <a href={`tel:${SITE.phone.replace(/-/g, '')}`} className="flex items-center gap-3"><Phone size={18} className="text-brand" /><span><span className="block font-medium">Call Us</span>{SITE.phone}</span></a>
          <a href={SITE.whatsappLink} target="_blank" rel="noreferrer" className="flex items-center gap-3"><SocialIcon name="whatsapp" size={18} className="text-brand" /><span><span className="block font-medium">WhatsApp Us</span>{SITE.whatsapp}</span></a>
          <a href={`mailto:${SITE.email}`} className="flex items-center gap-3 break-all"><Mail size={18} className="text-brand" /><span><span className="block font-medium">Email Us</span>{SITE.email}</span></a>
        </div>
      </div>
    </div>
  );
}
