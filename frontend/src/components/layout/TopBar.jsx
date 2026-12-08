import { SITE } from '../../data/site.js';
import SocialIcon from '../ui/SocialIcons.jsx';

const LINKS = [
  ['whatsapp', 'WhatsApp', SITE.whatsappLink],
  ['facebook', 'Facebook', SITE.social.facebook],
  ['instagram', 'Instagram', SITE.social.instagram],
  ['youtube', 'YouTube', SITE.social.youtube],
];

export default function TopBar() {
  return (
    <div className="border-b border-gray-100 bg-white text-[11px] text-gray-500">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5">
        <p className="truncate">{SITE.announcement}</p>
        <div className="hidden shrink-0 items-center gap-3 text-brand sm:flex">
          {LINKS.map(([icon, label, href]) => (
            <a key={icon} href={href} target="_blank" rel="noreferrer" aria-label={label} className="hover:text-brand-dark"><SocialIcon name={icon} size={14} /></a>
          ))}
        </div>
      </div>
    </div>
  );
}
