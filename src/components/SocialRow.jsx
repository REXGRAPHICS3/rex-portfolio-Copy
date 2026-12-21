import { useSite } from '../context/SiteContext'
import { SocialIcon } from '../lib/icons'
import { whatsappLink } from '../lib/utils'

/** All public contact/social links as a list: WhatsApp, Email, then social_links rows. */
export function useContactLinks() {
  const { settings, socials } = useSite()
  const links = []
  const wa = whatsappLink(settings.whatsapp_number, "Hi Rex, I found your portfolio and I'd like to work with you.")
  if (wa) links.push({ key: 'whatsapp', platform: 'whatsapp', label: 'WhatsApp', href: wa, value: settings.whatsapp_number })
  if (settings.contact_email)
    links.push({ key: 'email', platform: 'email', label: 'Email', href: `mailto:${settings.contact_email}`, value: settings.contact_email })
  socials.forEach((s) =>
    links.push({ key: s.id, platform: s.platform, label: s.label || s.platform, href: s.url, value: s.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') }),
  )
  return links
}

export default function SocialRow({ className = '', size = 18, includeEmail = false }) {
  const links = useContactLinks().filter((l) => includeEmail || l.platform !== 'email')
  if (!links.length) return null
  return (
    <ul className={`flex flex-wrap items-center gap-3 ${className}`} aria-label="Social media">
      {links.map((l) => (
        <li key={l.key}>
          <a
            href={l.href}
            target={l.platform === 'email' ? undefined : '_blank'}
            rel="noopener noreferrer"
            aria-label={l.label}
            title={l.label}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition-all duration-300 hover:-translate-y-1 hover:border-rex hover:bg-rex hover:text-black"
          >
            <SocialIcon platform={l.platform} size={size} />
          </a>
        </li>
      ))}
    </ul>
  )
}
