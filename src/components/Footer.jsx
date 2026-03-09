const socialLinks = [
  {
    name: "Facebook",
    href: "https://facebook.com/farmintel",
    className: "facebook",
    icon: (
      <path d="M8.5 8.75H6.4v3.7H4.1v-3.7H2.6V6.6h1.5V5.2c0-2 1.2-3.1 3-3.1.87 0 1.78.16 1.78.16v1.96h-1c-1 0-1.3.62-1.3 1.26v1.1h2.2Z" />
    )
  },
  {
    name: "X",
    href: "https://x.com/farmintel",
    className: "x",
    icon: (
      <path d="m12.5 2.2-3.8 4.4L5.1 2.2H2l5.2 6.7L2.3 14h1.9l3.9-4.5 3.5 4.5h3.1L9.2 7.1l4.7-4.9Z" />
    )
  },
  {
    name: "Instagram",
    href: "https://instagram.com/farmintel",
    className: "instagram",
    icon: (
      <>
        <rect x="3.1" y="3.1" width="9.8" height="9.8" rx="2.7" />
        <circle cx="8" cy="8" r="2.3" />
        <circle cx="11.1" cy="4.9" r=".7" />
      </>
    )
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/company/farmintel",
    className: "linkedin",
    icon: (
      <path d="M3.2 5.1a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6M2 6h2.4v8H2zm3.8 0H8v1.1h.03c.3-.58 1.03-1.2 2.13-1.2 2.27 0 2.7 1.5 2.7 3.45V14h-2.4V9.9c0-.98-.02-2.25-1.37-2.25-1.37 0-1.58 1.07-1.58 2.18V14H5.8Z" />
    )
  },
  {
    name: "YouTube",
    href: "https://youtube.com/@farmintel",
    className: "youtube",
    icon: (
      <path d="M13.7 5.8c-.1-.7-.6-1.2-1.2-1.3C11.3 4.2 8 4.2 8 4.2s-3.3 0-4.5.3c-.7.1-1.1.6-1.3 1.3A13 13 0 0 0 2 8a13 13 0 0 0 .2 2.2c.2.7.6 1.2 1.3 1.3 1.2.3 4.5.3 4.5.3s3.3 0 4.5-.3c.7-.1 1.1-.6 1.2-1.3A13 13 0 0 0 14 8a13 13 0 0 0-.3-2.2m-7 3.6V6.6L9.6 8Z" />
    )
  }
];

function SocialIcon({ icon, className, name }) {
  return (
    <span className={`social-icon ${className}`} aria-hidden="true">
      <svg viewBox="0 0 16 16" fill="currentColor" role="img" aria-label={name}>
        {icon}
      </svg>
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="app-footer">
      <div>
        <p className="footer-brand">FarmIntel - Intelligent Farming Platform</p>
        <p className="footer-copy">(c) {new Date().getFullYear()} FarmIntel. All rights reserved.</p>
      </div>
      <div className="social-links">
        {socialLinks.map((link) => (
          <a key={link.name} href={link.href} target="_blank" rel="noreferrer">
            <SocialIcon icon={link.icon} className={link.className} name={link.name} />
            <span>{link.name}</span>
          </a>
        ))}
      </div>
    </footer>
  );
}
