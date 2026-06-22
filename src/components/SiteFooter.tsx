import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            <Link href="/" className="logo" style={{ color: "#fff" }}>
              <span className="mark">S</span>
              <span>
                Sanad Production<small>Creative Agency</small>
              </span>
            </Link>
            <p>
              A creative studio building brands people remember — through design,
              story and strategy.
            </p>
            <div className="foot-socs">
              <a href="#" aria-label="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a href="#" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zM8.3 18.3H5.7V9.7h2.6v8.6zM7 8.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm11.3 9.8h-2.6v-4.2c0-1-.4-1.7-1.3-1.7-.7 0-1.1.5-1.3 1-.1.2-.1.5-.1.7v4.2H10.4V9.7H13v1.1c.3-.5 1-1.3 2.4-1.3 1.8 0 3 1.1 3 3.5v5.3z" />
                </svg>
              </a>
              <a href="#" aria-label="X">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.2 2H21l-6.5 7.4L22 22h-6.2l-4.8-6.3L5.5 22H2.7l7-8L2 2h6.3l4.4 5.8L18.2 2zm-1 18h1.5L7.5 3.6H5.9L17.2 20z" />
                </svg>
              </a>
              <a href="#" aria-label="Dribbble">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M5 7c4 4 9 6 14 5M9 3c4 5 6 11 5 18M21 12c-7-2-12 0-15 4" />
                </svg>
              </a>
            </div>
          </div>
          <div className="foot-col">
            <h4>Studio</h4>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/portfolio">Our Work</Link></li>
              <li><Link href="/process">Process</Link></li>
              <li><Link href="/testimonials">Testimonials</Link></li>
              <li><Link href="/blog">Blog</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Services</h4>
            <ul>
              <li><Link href="/services">App Design</Link></li>
              <li><Link href="/services">Web Design</Link></li>
              <li><Link href="/services">Social Media</Link></li>
              <li><Link href="/services">Branding</Link></li>
              <li><Link href="/services">Strategy</Link></li>
            </ul>
          </div>
          <div className="foot-col">
            <h4>Company</h4>
            <ul>
              <li><Link href="/contact">Book a Call</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/terms">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="foot-bot">
          <span>© 2026 Sanad Production. All rights reserved.</span>
          <span className="foot-credit">
            Developed by <b>MoNaser</b>
          </span>
          <span>
            <Link href="/privacy">Privacy</Link> ·{" "}
            <Link href="/terms">Terms</Link> ·{" "}
            <Link href="/cookies">Cookies</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
