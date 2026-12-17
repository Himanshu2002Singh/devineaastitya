import { BadgeCheck, Mail, Phone, ShieldCheck, Wallet } from 'lucide-react';
import { Link } from 'react-router';
import { FOOTER_LINKS } from '../../data/menu.js';
import { SITE } from '../../data/site.js';
import SocialIcon from '../ui/SocialIcons.jsx';

const PROMISES = [
  [BadgeCheck, 'Reliable', 'Every product is quality-checked before it is dispatched.'],
  [ShieldCheck, 'Secure', 'Online payments go through Razorpay over an encrypted connection.'],
  [Wallet, 'Affordable', 'Fair prices, with regular offers on Rudraksha, gems and crystals.'],
];

export default function Footer() {
  return (
    <footer className="bg-night text-gray-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div className="flex-1">
            <h3 className="font-semibold text-white">About Divinee Asstitva – <span className="text-accent">{SITE.tagline}</span></h3>
            <p className="mt-2 max-w-3xl text-sm leading-6">{SITE.about}</p>
          </div>
          <img src={SITE.emblem} alt="" className="h-24 w-24 shrink-0 rounded-full bg-white object-contain p-1" />
        </div>
        <div className="grid gap-8 pt-8 sm:grid-cols-2 lg:grid-cols-5">
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title}>
              <h4 className="mb-3 text-sm font-semibold text-white">{title}</h4>
              <ul className="space-y-2 text-sm">
                {links.map(link => <li key={link.to}><Link to={link.to} className="hover:text-white">{link.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">Get in Touch</h4>
            <ul className="space-y-2 text-sm">
              <li><a href={`tel:${SITE.phone.replace(/-/g, '')}`} className="flex items-center gap-2 hover:text-white"><Phone size={14} />{SITE.phone}</a></li>
              <li><a href={SITE.whatsappLink} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-white"><SocialIcon name="whatsapp" size={14} />{SITE.whatsapp}</a></li>
              <li><a href={`mailto:${SITE.email}`} className="flex items-center gap-2 break-all hover:text-white"><Mail size={14} />{SITE.email}</a></li>
            </ul>
            <div className="mt-4 flex gap-3">
              {Object.entries(SITE.social).map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noreferrer" aria-label={name} className="rounded-full bg-white/10 p-2 hover:bg-white/20"><SocialIcon name={name} /></a>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-10 grid gap-6 border-t border-white/10 pt-8 md:grid-cols-3">
          {PROMISES.map(([Icon, title, text]) => (
            <div key={title} className="flex gap-3">
              <Icon size={28} className="shrink-0 text-gray-400" />
              <div>
                <h4 className="text-sm font-semibold text-white">{title}</h4>
                <p className="mt-1 text-xs leading-5">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">© {new Date().getFullYear()} {SITE.name}. All rights reserved. | Designed and developed by Trusting Brains</p>
    </footer>
  );
}
