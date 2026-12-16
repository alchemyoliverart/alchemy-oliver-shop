import React, { useState, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import projects, { altTextFor } from './projects.js';
import shop from './shop.json';
import { useCart } from './CartContext.jsx';

const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1' height='1'%3E%3Crect width='1' height='1' fill='%23D9D9D9'/%3E%3C/svg%3E";

function PrintPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedSize, setSelectedSize] = useState('A2');
  const [selectedBorder, setSelectedBorder] = useState('white border');
  const [selectedThumb, setSelectedThumb] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const touchStartX = useRef(null);
  const { addItem } = useCart();

  const prices = shop.prices;
  const currentPrice = prices[selectedSize];
  const project = projects.find(p => p.id === parseInt(id));
  const remainingForSize = project?.remaining?.[selectedSize];
  const sizeSoldOut = remainingForSize === 0;

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e, total) => {
    if (touchStartX.current === null) return;
    const delta = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 40) {
      setSelectedThumb(prev =>
        delta > 0
          ? Math.min(prev + 1, total - 1)
          : Math.max(prev - 1, 0)
      );
    }
    touchStartX.current = null;
  };

  const handleAddToCart = () => {
    if (sizeSoldOut) return;
    addItem({
      id: project.id,
      title: project.title,
      size: selectedSize,
      border: selectedBorder,
      price: prices[selectedSize],
      image: project.images[0],
      quantity: remainingForSize != null ? Math.min(quantity, remainingForSize) : quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (!project) {
    return <div className="print-page-missing">Print not found.</div>;
  }

  const thumbnails = project.images;

  const otherProjects = projects.filter(p => p.id !== project.id);

  const pageTitle = `${project.title} — Limited Edition Fine Art Print | Alchemy Oliver`;
  const pageDescription = `${project.description.replace(/\n+/g, ' ').trim().slice(0, 155)} — limited edition of ${shop.editionSize} per size, hand-signed archival print by Alchemy Oliver.`;
  const pageUrl = `https://www.alchemyoliver.com/print/${project.id}`;
  const pageImage = `https://www.alchemyoliver.com${project.images[0]}`;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: project.title,
    description: pageDescription,
    sku: `AO-${project.id}`,
    image: project.images.map(img => `https://www.alchemyoliver.com${img}`),
    brand: { '@type': 'Brand', name: 'Alchemy Oliver' },
    offers: {
      '@type': 'AggregateOffer',
      url: pageUrl,
      priceCurrency: 'AUD',
      lowPrice: prices.A3,
      highPrice: prices.A1,
      offerCount: 3,
      availability: project.soldOut ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    },
  };

  return (
    <div className="print-page">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:image" content={pageImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={pageImage} />
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      </Helmet>
      <div className="print-layout">

        {/* Left — image gallery */}
        <div className="print-left">
          <div
            className="print-detail-image-wrap"
            onTouchStart={handleTouchStart}
            onTouchEnd={(e) => handleTouchEnd(e, thumbnails.length)}
          >
            <img
              src={thumbnails[selectedThumb]}
              alt={altTextFor(project)}
              className="print-detail-image"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
            />
            <div className="scan-line"></div>
          </div>
          <div className="image-dots">
            {thumbnails.map((_, i) => (
              <button
                key={i}
                className={`image-dot ${selectedThumb === i ? 'active' : ''}`}
                onClick={() => setSelectedThumb(i)}
                aria-label={`Image ${i + 1}`}
              />
            ))}
          </div>
          <div className="print-thumbnails">
            {thumbnails.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`${altTextFor(project)} — view ${i + 1}`}
                className={`print-thumb ${selectedThumb === i ? 'active' : ''}`}
                role="button"
                onClick={() => setSelectedThumb(i)}
                loading="lazy"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }}
              />
            ))}
          </div>
        </div>

        {/* Right — details + purchase */}
        <div className="print-right">
          <h1 className="print-title">{project.title}</h1>
          {project.description && (
            <div className="print-description">
              {project.description.split('\n\n').map((stanza, i) => (
                <p key={i}>
                  {stanza.split('\n').map((line, j, arr) => (
                    <React.Fragment key={j}>
                      {line}{j < arr.length - 1 && <br />}
                    </React.Fragment>
                  ))}
                </p>
              ))}
            </div>
          )}

          <div className="print-options">
            <div className="print-price">${currentPrice} <span className="keep-case">AUD</span></div>
            <div className="print-edition">
              <em>limited edition of {shop.editionSize} per size{remainingForSize != null && !project.soldOut && <> · <span className="keep-case">{selectedSize}</span>: {sizeSoldOut ? 'sold out' : `${remainingForSize} of ${shop.editionSize} remaining`}</>}</em>
            </div>

            <div className="option-group">
              <div className="option-label">size</div>
              <div className="option-buttons">
                {['A3', 'A2', 'A1'].map(size => (
                  <button
                    key={size}
                    className={`option-btn ${selectedSize === size ? 'active' : ''}`}
                    onClick={() => { setSelectedSize(size); setQuantity(1); }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-group">
              <div className="option-label">quantity</div>
              <div className="option-buttons">
                {[1, 2, 3].filter(n => remainingForSize == null || n <= Math.max(1, remainingForSize)).map(n => (
                  <button
                    key={n}
                    className={`option-btn ${quantity === n ? 'active' : ''}`}
                    onClick={() => setQuantity(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-group">
              <div className="option-label">border</div>
              <div className="option-buttons">
                {['white border', 'no border'].map(b => (
                  <button
                    key={b}
                    className={`option-btn ${selectedBorder === b ? 'active' : ''}`}
                    onClick={() => setSelectedBorder(b)}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {project.soldOut || sizeSoldOut
            ? <span className="dm-button dm-button-sold">{project.soldOut ? 'sold out' : <><span className="keep-case">{selectedSize}</span> sold out</>}</span>
            : <button className="dm-button" onClick={handleAddToCart}>
                {added ? 'added to cart ✓' : 'add to cart'}
              </button>
          }
          <div className="print-details-box">
            <div className="print-details-header">+ print details</div>
            <div className="print-details-scroll">
              <p className="print-fine-print">
                all prints are unframed (framing available on request, quoted by size and style). each is a limited-edition, hand-signed print with a certificate of authenticity.
              </p>
              <p className="print-fine-print">
                printed with archival pigment inks on museum-grade baryta paper for exceptional colour, deep blacks, and long-term stability.
              </p>
              <p className="print-fine-print">
                shipping: A$15 within Australia, international from A$45.
              </p>
              <p className="print-fine-print">
                orders are fulfilled with care. from printing to signing to packaging, each piece is given the time it deserves. typically 2–3 weeks before despatch.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Other prints strip */}
      <div className="other-prints">
        <div className="other-prints-heading">other prints</div>
        <div className="other-prints-scroll">
          {otherProjects.map(p => (
            <Link
              key={p.id}
              to={`/print/${p.id}`}
              state={{ direction: 'forward' }}
              className="other-print-card"
            >
              <img src={p.images[0]} alt={altTextFor(p)} className="other-print-img" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMG; }} />
              <div className="other-print-title">{p.title}</div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PrintPage;
