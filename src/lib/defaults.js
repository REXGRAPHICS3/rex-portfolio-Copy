// Fallback content used when Supabase is not connected yet (preview mode) or a row is missing.
// Real content always comes from the database and is edited in /admin.

export const DEFAULT_PROFILE = {
  full_name: 'Rex',
  title: 'Graphic Designer & Web Developer',
  avatar_url: null,
  bio: "I'm Rex, a Graphic Designer and Web Developer passionate about creating meaningful visual identities and modern digital experiences.",
  creative_journey:
    'My creative journey began with a simple curiosity about how visuals shape the way people feel, think and decide. That curiosity grew into a craft that spans logos, posters, brand identities and websites.',
  professional_background:
    'I work as a Graphic Designer and Web Developer, helping individuals and businesses look credible, memorable and modern across print and digital.',
  experience: '',
  goals:
    'To keep growing as a designer and developer, and to build brands and digital products that make a real difference for the people behind them.',
  design_philosophy:
    'Good design is clear, intentional and human. I believe in strong ideas, honest typography and simple layouts that let the message do the talking.',
}

export const DEFAULT_SETTINGS = {
  site_title: 'REX | Graphic Designer & Web Developer',
  site_description:
    'REX is a Graphic Designer and Web Developer creating meaningful visual identities, brand design and modern digital experiences.',
  hero_badge: 'Graphic Designer & Web Developer',
  hero_headline: 'Turning Creative Ideas Into Powerful Visual Experiences.',
  hero_highlight: 'Powerful Visual Experiences.',
  hero_subtext:
    "I'm Rex, a Graphic Designer and Web Developer passionate about creating meaningful visual identities and modern digital experiences.",
  contact_email: '',
  contact_phone: '',
  whatsapp_number: '',
  location: '',
  footer_text: 'Designed & built by REX.',
  show_about: true,
  show_services: true,
  show_portfolio: true,
  show_skills: true,
  show_contact: true,
}

export const DEFAULT_SERVICES = [
  ['Graphic Design', 'Striking visuals for print and digital that communicate your message with clarity and style.', 'PenTool'],
  ['Logo Design', 'Distinctive, versatile logos built to be recognised instantly and to last.', 'Shapes'],
  ['Brand Identity', 'Complete identity systems: logo, colour, typography and guidelines that keep your brand consistent.', 'Fingerprint'],
  ['Flyer and Poster Design', 'Eye-catching flyers and posters for events, promotions and campaigns that get noticed.', 'FileImage'],
  ['Banner and Billboard Design', 'Large-format designs that stay sharp, readable and impactful from near and far.', 'PanelTop'],
  ['Social Media Design', 'Scroll-stopping posts, covers and campaign graphics tailored to every platform.', 'Share2'],
  ['Business Card Design', 'Memorable business cards that make a professional first impression.', 'CreditCard'],
  ['Website Design', 'Clean, modern website designs focused on usability, storytelling and conversion.', 'LayoutTemplate'],
  ['Frontend Development', 'Fast, responsive and accessible interfaces built with HTML, CSS, JavaScript and React.', 'Code'],
  ['Creative Digital Solutions', 'Custom digital ideas and creative problem solving for brands that want to stand out online.', 'Sparkles'],
].map(([title, description, icon], i) => ({ id: `d${i}`, title, description, icon, sort_order: i * 10, is_visible: true }))

export const DEFAULT_SKILLS = [
  ['CorelDRAW', 90],
  ['Adobe Photoshop', 85],
  ['Figma', 80],
  ['Canva', 90],
  ['HTML', 90],
  ['CSS', 85],
  ['JavaScript', 75],
  ['React', 70],
  ['Responsive Web Design', 85],
].map(([name, proficiency], i) => ({ id: `s${i}`, name, proficiency, sort_order: i * 10 }))

export const DEFAULT_CATEGORIES = [
  ['Flyers', 'flyers'],
  ['Logos', 'logos'],
  ['Branding', 'branding'],
  ['Posters', 'posters'],
  ['Banners', 'banners'],
  ['Social Media Designs', 'social-media-designs'],
  ['Web Design', 'web-design'],
  ['Other Creative Projects', 'other-creative-projects'],
].map(([name, slug], i) => ({ id: `c${i}`, name, slug, sort_order: i * 10 }))

// Bundled profile photo, used until a new one is uploaded from the admin dashboard.
export const BUNDLED_AVATAR = { full: '/rex-profile.jpg', thumb: '/rex-profile-480.jpg' }
