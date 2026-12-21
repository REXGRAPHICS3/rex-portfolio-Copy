import {
  PenTool, Shapes, Fingerprint, FileImage, PanelTop, Share2, CreditCard, LayoutTemplate, Code,
  Sparkles, Palette, Megaphone, Camera, Brush, Monitor, Smartphone, Image, Lightbulb, Rocket,
  Package, Layers, Type, Printer, Globe, Link2, Instagram, Linkedin, Facebook, Github, Twitter,
  Youtube, Dribbble, Mail, Phone, MapPin,
} from 'lucide-react'

// Icons an admin can pick for a service (stored in the DB as the icon name).
export const SERVICE_ICONS = {
  PenTool, Shapes, Fingerprint, FileImage, PanelTop, Share2, CreditCard, LayoutTemplate, Code,
  Sparkles, Palette, Megaphone, Camera, Brush, Monitor, Smartphone, Image, Lightbulb, Rocket,
  Package, Layers, Type, Printer, Globe,
}

export function ServiceIcon({ name, ...props }) {
  const Icon = SERVICE_ICONS[name] || Sparkles
  return <Icon {...props} />
}

export function WhatsAppIcon({ size = 20, className = '', ...props }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true" {...props}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.41a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  )
}

export const SOCIAL_PLATFORMS = [
  { value: 'linkedin', label: 'LinkedIn', icon: Linkedin },
  { value: 'instagram', label: 'Instagram', icon: Instagram },
  { value: 'facebook', label: 'Facebook', icon: Facebook },
  { value: 'twitter', label: 'X / Twitter', icon: Twitter },
  { value: 'github', label: 'GitHub', icon: Github },
  { value: 'youtube', label: 'YouTube', icon: Youtube },
  { value: 'dribbble', label: 'Dribbble', icon: Dribbble },
  { value: 'behance', label: 'Behance', icon: Link2 },
  { value: 'tiktok', label: 'TikTok', icon: Link2 },
  { value: 'other', label: 'Other', icon: Globe },
]

export function SocialIcon({ platform, size = 18, ...props }) {
  if (platform === 'whatsapp') return <WhatsAppIcon size={size} {...props} />
  if (platform === 'email') return <Mail size={size} {...props} />
  if (platform === 'phone') return <Phone size={size} {...props} />
  if (platform === 'location') return <MapPin size={size} {...props} />
  const found = SOCIAL_PLATFORMS.find((p) => p.value === platform)
  const Icon = found ? found.icon : Globe
  return <Icon size={size} {...props} />
}
