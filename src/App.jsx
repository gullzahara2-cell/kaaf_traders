import { useEffect, useRef, useState } from 'react';
import Globe from './Globe.jsx';
import { ARTICLE_ART, LINKS, POSTS } from './data.js';

const companyEmail = 'kaaftradehub@gmail.com';

function resetTilt(event) {
  event.currentTarget.style.transform = '';
  event.currentTarget.classList.remove('is-tilting');
}

function updateTilt(event) {
  const bounds = event.currentTarget.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const x = (event.clientX - bounds.left) / bounds.width;
  const y = (event.clientY - bounds.top) / bounds.height;
  const range = event.pointerType === 'touch' ? 16 : 10;
  event.currentTarget.style.transform = `rotateY(${(x - 0.5) * range}deg) rotateX(${(0.5 - y) * range}deg)`;
  event.currentTarget.style.setProperty('--mx', `${x * 100}%`);
  event.currentTarget.style.setProperty('--my', `${y * 100}%`);
}

const tiltHandlers = {
  onPointerDown(event) {
    if (event.pointerType === 'touch') {
      event.currentTarget.classList.add('is-tilting');
      updateTilt(event);
    }
  },
  onPointerMove: updateTilt,
  onPointerLeave: resetTilt,
  onPointerUp: resetTilt,
  onPointerCancel: resetTilt,
};

function Reveal({ as: Element = 'div', className = '', children, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (!('IntersectionObserver' in window)) {
      element.classList.add('on');
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('on');
          observer.unobserve(element);
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Element ref={ref} className={`rv ${className}`.trim()} {...props}>
      {children}
    </Element>
  );
}

function ArticleVisual({ post }) {
  if (post.key === 'h') {
    return (
      <div className="brand-scene">
        <img
          src="assets/journal/laptop-gaming.png"
          alt="Gaming laptop running a racing game beside a controller"
        />
        <img src="assets/kaaf-wood/tray-display.jpeg" alt="Wooden serving trays with bowls of sauces" />
      </div>
    );
  }

  if (post.key === 'i') {
    return (
      <div className="markets-scene">
        <div className="markets-rotator">
          <img
            className="markets-photo front"
            src="assets/journal/markets-guide/tray.jpeg"
            alt="Wooden serving trays with bowls of sauces"
          />
          <img
            className="markets-photo back"
            src="assets/journal/markets-guide/wooden-kitchenware.jpg"
            alt="Handmade wooden bowls, spice boxes and utensils"
          />
        </div>
        <span className="markets-scene-label">HANDMADE WOOD · KAAF WOOD</span>
      </div>
    );
  }

  const art = ARTICLE_ART[post.key];
  if (!art) return null;

  return (
    <div className={`article-photo-wrap article-photo-wrap-${post.key}`}>
      <img
        className={`article-photo ${art.contain ? 'contain' : 'cover'}`}
        style={art.position ? { objectPosition: art.position } : undefined}
        src={art.src}
        alt={art.alt}
        loading="lazy"
      />
      {art.credit && (
        <a className="photo-credit" href={art.href} target="_blank" rel="noopener noreferrer">
          {art.credit}
        </a>
      )}
    </div>
  );
}

function StoreLinks({ buttonClass = 'bt sm', woodClass = 'bt sm o' }) {
  return (
    <>
      <a className={buttonClass} href={LINKS.tech} target="_blank" rel="noopener noreferrer">
        KAAF Tech
      </a>
      <a className={woodClass} href={LINKS.wood} target="_blank" rel="noopener noreferrer">
        KAAF Wood
      </a>
    </>
  );
}

function ArticleDialog({ post, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (post && !dialog.open) dialog.showModal();
    if (!post && dialog.open) dialog.close();
  }, [post]);

  return (
    <dialog
      id="dg"
      ref={dialogRef}
      onCancel={onClose}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="dc">
        <button className="x" type="button" aria-label="Close" onClick={onClose}>
          ×
        </button>
        {post && (
          <div id="db">
            <div className={`mi${post.key === 'i' ? ' markets-modal' : ''}`}>
              <ArticleVisual post={post} />
            </div>
            <small className="dialog-label">KAAF TRADERS Journal</small>
            <h2 className="dialog-title">{post.title}</h2>
            <p className="dialog-caption">{post.caption}</p>
            {post.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <hr className="dialog-divider" />
            <p>
              <b>
                KAAF Tech and KAAF Wood links are as provided. The eBay link opens an example
                marketplace search, not an official KAAF shop.
              </b>
            </p>
            <div className="row dialog-actions">
              <StoreLinks buttonClass="bt" woodClass="bt o" />
              <a className="bt o" href={LINKS.ebay} target="_blank" rel="noopener noreferrer">
                eBay search
              </a>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 10);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`hd${scrolled ? ' s' : ''}`} id="hd">
      <div className="wrap bar">
        <a className="brand" href="#top">
          <span className="mk" role="img" aria-label="KT logo">
            <span>KT</span>
          </span>
          KAAF TRADERS
        </a>
        <button
          className="bg"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>
        <nav className={`nav${menuOpen ? ' o' : ''}`} id="nv">
          <a href="#story" onClick={() => setMenuOpen(false)}>Our Story</a>
          <a href="#sites" onClick={() => setMenuOpen(false)}>Our Websites</a>
          <a href="#markets" onClick={() => setMenuOpen(false)}>Markets</a>
          <a href="#journal" onClick={() => setMenuOpen(false)}>Journal</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <a className="bt sm" href="#journal" onClick={() => setMenuOpen(false)}>
            Read the Blog
          </a>
        </nav>
      </div>
    </header>
  );
}

function Journey() {
  return (
    <section className="sec">
      <div className="wrap">
        <span className="eb">Our journey</span>
        <h2>
          From a small start to <span className="g">where we are today</span>
        </h2>
        <p>
          <span className="ph">[ADD: how KAAF TRADERS started and what you began with]</span>
        </p>
        <ol className="tl">
          <Reveal as="li">
            <h3>The beginning</h3>
            <p><span className="ph">[ADD: year, first product, first sale]</span></p>
          </Reveal>
          <Reveal as="li">
            <h3>Growing the brand</h3>
            <p>
              <span className="ph">
                [ADD: key milestones, such as launching KAAF Tech and KAAF Wood]
              </span>
            </p>
          </Reveal>
          <Reveal as="li">
            <h3>Going worldwide</h3>
            <p>
              KAAF Wood focuses on handmade wooden kitchenware for customers worldwide.{' '}
              <span className="ph">[ADD: when and how this began]</span>
            </p>
          </Reveal>
          <Reveal as="li">
            <h3>Today</h3>
            <p><span className="ph">[ADD: where the brand stands today]</span></p>
          </Reveal>
        </ol>
      </div>
    </section>
  );
}

function Stores() {
  const techFeatures = ['Smartphones', 'Laptops', 'Smartwatches', 'Audio', 'Gaming', 'Accessories'];
  const woodFeatures = ['Boards', 'Serving trays', 'Bowls', 'Utensils', 'Spice boxes', 'Desi kitchen'];

  return (
    <section className="sec alt" id="sites">
      <div className="wrap">
        <span className="eb">Our websites</span>
        <h2>
          Two stores. <span className="g">One standard.</span>
        </h2>
        <div className="two pers">
          <Reveal as="article" className="cd tilt site" id="kaaf-tech" {...tiltHandlers}>
            <div className="cb product-stage">
              <img
                className="stage-product"
                src="assets/kaaf-tech/laptop-lineup.png"
                alt="Several laptops arranged side by side"
                loading="lazy"
              />
            </div>
            <span className="eb" style={{ margin: 0 }}>Technology · Pakistan</span>
            <h3>KAAF Tech</h3>
            <p>
              Smartphones, laptops, smartwatches, audio, gaming and accessories for customers
              across Pakistan.
            </p>
            <div className="chips">
              {techFeatures.map((feature) => <span key={feature}>{feature}</span>)}
            </div>
            <div className="row">
              <a className="bt" href={LINKS.tech} target="_blank" rel="noopener noreferrer">
                Browse KAAF Tech
              </a>
            </div>
          </Reveal>
          <Reveal as="article" className="cd tilt site" id="kaaf-wood" {...tiltHandlers}>
            <div className="cb product-stage">
              <img
                className="stage-product"
                src="assets/kaaf-wood/wooden-bowl.png"
                alt="Handmade wooden serving bowl"
                loading="lazy"
              />
            </div>
            <span className="eb" style={{ margin: 0 }}>Home and kitchen · Worldwide</span>
            <h3>KAAF Wood</h3>
            <p>
              Handmade wooden kitchenware sold worldwide: boards, serving trays, bowls, utensils,
              spice boxes and desi kitchen items.
            </p>
            <div className="chips">
              {woodFeatures.map((feature) => <span key={feature}>{feature}</span>)}
            </div>
            <div className="row">
              <a className="bt" href={LINKS.wood} target="_blank" rel="noopener noreferrer">
                Browse KAAF Wood
              </a>
            </div>
          </Reveal>
        </div>
        <p className="demo-note">
          KAAF Tech and KAAF Wood use the supplied URLs. The eBay button opens an example
          marketplace search, not an official KAAF shop.
        </p>
        <Reveal className="ebay-cta-scene">
          <div className="shop-cta ebay-cta tilt" id="ebay-shop" {...tiltHandlers}>
            <div className="ebay-copy">
              <span className="eb">eBay product search</span>
              <h3>Explore silicone spoon sets on eBay.</h3>
              <p style={{ margin: 0 }}>
                Browse an example search for silicone cooking utensils and spoon sets.
              </p>
              <p style={{ margin: '.7rem 0 0', fontSize: '.9rem' }}>
                Company: KAAF TRADERS<br />
                Email: <a href={`mailto:${companyEmail}`} style={{ color: 'var(--g1)' }}>{companyEmail}</a><br />
                NTN: J833334-6
              </p>
            </div>
            <a className="bt" href={LINKS.ebay} target="_blank" rel="noopener noreferrer">
              Browse eBay search
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Markets() {
  return (
    <section className="sec" id="markets">
      <div className="wrap two pers markets-grid">
        <Reveal as="article" className="cd tilt market-card markets-copy" {...tiltHandlers}>
          <span className="eb">Markets</span>
          <h2>
            Where we <span className="g">sell</span>
          </h2>
          <p>
            KAAF Tech serves customers in Pakistan, while KAAF Wood ships handmade wooden
            kitchenware worldwide.
          </p>
          <p>The eBay link below opens an example marketplace search, not an official KAAF shop.</p>
          <div className="market-reach">
            <div><strong>Pakistan</strong><small>KAAF Tech</small></div>
            <div><strong>Worldwide</strong><small>KAAF Wood</small></div>
          </div>
          <div className="market-fields">
            <span className="eb">Fields we work in</span>
            <div className="chips">
              <span>Technology</span>
              <span>Home and kitchen</span>
              <span>Handmade wood</span>
            </div>
          </div>
        </Reveal>
        <Reveal as="article" className="cd tilt market-card markets-brands" {...tiltHandlers}>
          <span className="eb">Our store brands</span>
          <h3>Two focused stores, one company.</h3>
          <div className="market-brand-grid">
            <a className="market-brand" href="#kaaf-tech">
              <img src="assets/journal/laptop-gaming.png" alt="Gaming laptop running a racing game beside a controller" loading="lazy" />
              <strong>KAAF Tech</strong>
              <small>Technology · Pakistan</small>
            </a>
            <a className="market-brand" href="#kaaf-wood">
              <img src="assets/kaaf-wood/tray-display.jpeg" alt="Wooden serving trays with bowls of sauces" loading="lazy" />
              <strong>KAAF Wood</strong>
              <small>Handmade kitchenware · Worldwide</small>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Journal({ onSelectPost }) {
  return (
    <section className="sec alt" id="journal">
      <div className="wrap">
        <span className="eb">The Journal</span>
        <h2>
          Stories, guides and <span className="g">good advice</span>
        </h2>
        <p>Practical reads from the KAAF TRADERS team. Every post links to both our stores.</p>
        <div className="posts pers" id="posts">
          {POSTS.map((post, index) => (
            <Reveal
              as="article"
              className={`cd tilt post${post.key === 'i' ? ' market-post' : ''}`}
              key={post.key}
              {...tiltHandlers}
            >
              <div className="im">
                <ArticleVisual post={post} />
              </div>
              <div className="bd">
                <small>Journal · {index + 1}</small>
                <h3>{post.title}</h3>
                <div className="cap">{post.caption}</div>
                <p>{post.description}</p>
                <button className="rd" type="button" onClick={() => onSelectPost(post)}>
                  Read the article →
                </button>
                <div className="ls">
                  <StoreLinks />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="sec" id="contact">
      <div className="wrap">
        <Reveal className="shop-cta">
          <div>
            <span className="eb">Contact</span>
            <h2 style={{ marginBottom: '.5rem' }}>
              Talk to <span className="g">KAAF TRADERS</span>
            </h2>
            <p style={{ margin: 0 }}>
              Email <a href={`mailto:${companyEmail}`} style={{ color: 'var(--g1)' }}>{companyEmail}</a>
              <br />
              NTN J833334-6
            </p>
          </div>
          <a className="bt" href={`mailto:${companyEmail}`}>Send an email</a>
        </Reveal>
      </div>
    </section>
  );
}

function CompanyInfo() {
  return (
    <section className="sec alt" id="story">
      <div className="wrap company-info-scene">
        <Reveal as="article" className="company-info-card tilt" {...tiltHandlers}>
          <header className="company-info-heading">
            <span className="eb">Company Information</span>
            <h2>KAAF TRADERS</h2>
            <p>Tech for Pakistan, and handmade wood for the world</p>
          </header>
          <div className="company-info-rows">
            <div className="company-info-row"><small>Company</small><span>KAAF TRADERS</span></div>
            <div className="company-info-row"><small>Email</small><span><a href={`mailto:${companyEmail}`}>{companyEmail}</a></span></div>
            <div className="company-info-row"><small>NTN (FBR Pakistan)</small><span>J833334-6</span></div>
            <div className="company-info-row">
              <small>Fields</small>
              <span>Tech: smartphones, laptops, smartwatches, audio, gaming · Home &amp; Kitchen: handmade wooden kitchenware</span>
            </div>
            <div className="company-info-row">
              <small>Websites</small>
              <span><a href="#kaaf-tech">KAAF Tech</a> · <a href="#kaaf-wood">KAAF Wood</a></span>
            </div>
            <div className="company-info-row"><small>Marketplace search</small><span><a href="#ebay-shop">eBay search</a></span></div>
            <div className="company-info-row"><small>Based in</small><span>Pakistan</span></div>
          </div>
          <div className="company-info-actions">
            <a className="bt" href={`mailto:${companyEmail}`}>Get in touch</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="fg">
          <div>
            <a className="brand" href="#top">
              <span className="mk" role="img" aria-label="KT logo"><span>KT</span></span>
              KAAF TRADERS
            </a>
            <p style={{ marginTop: '1rem' }}>Technology for Pakistan. Handmade wood for the world.</p>
          </div>
          <div>
            <h4>Store links</h4>
            <a href={LINKS.tech} target="_blank" rel="noopener noreferrer">KAAF Tech</a>
            <a href={LINKS.wood} target="_blank" rel="noopener noreferrer">KAAF Wood</a>
            <a href={LINKS.ebay} target="_blank" rel="noopener noreferrer">eBay search</a>
          </div>
          <div>
            <h4>Company</h4>
            <a href={`mailto:${companyEmail}`}>{companyEmail}</a>
            <span>NTN: J833334-6</span>
          </div>
        </div>
        <div className="cp">© 2026 KAAF TRADERS. All rights reserved.</div>
      </div>
    </footer>
  );
}

export default function App() {
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <>
      <Header />
      <main id="top">
        <section className="hero">
          <div className="wrap hg">
            <div>
              <span className="eb">The KAAF TRADERS Journal</span>
              <h1>
                Technology and <span className="g">handcrafted wood,</span> under one name.
              </h1>
              <p className="lead">
                KAAF TRADERS runs two online stores: KAAF Tech for gadgets in Pakistan, and KAAF
                Wood for handmade wooden kitchenware sold worldwide. This is where we share our
                story, our products and what we have learned.
              </p>
              <div className="row">
                <a className="bt" href="#journal">Read the Journal</a>
                <a className="bt o" href="#sites">Visit Our Websites</a>
              </div>
            </div>
            <Globe />
          </div>
        </section>
        <Journey />
        <Stores />
        <Markets />
        <Journal onSelectPost={setSelectedPost} />
        <Contact />
        <CompanyInfo />
      </main>
      <Footer />
      <ArticleDialog post={selectedPost} onClose={() => setSelectedPost(null)} />
    </>
  );
}
