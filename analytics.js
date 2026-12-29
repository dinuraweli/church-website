// Website analytics (Google Analytics 4).
// To move to another Analytics account, change this one ID.
const GA_ID = 'G-3N2438LQ36';

// Visits from your own computer while editing are not counted.
const isLocalPreview = ['localhost', '127.0.0.1', ''].includes(location.hostname);

window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }

if (!isLocalPreview) {
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(tag);
  gtag('js', new Date());
  gtag('config', GA_ID);
}

// Record a named action. Never pass names, emails or prayer text in here.
window.trackEvent = function (name, details = {}) {
  if (isLocalPreview) {
    console.info('[analytics preview]', name, details);
    return;
  }
  gtag('event', name, details);
};

// Phone, email and social media taps, on every page.
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (!link) return;

  if (link.protocol === 'tel:') {
    trackEvent('phone_click');
  } else if (link.protocol === 'mailto:') {
    trackEvent('email_click');
  } else {
    const network = ['facebook', 'instagram', 'youtube'].find(n => link.hostname.includes(n));
    if (network) trackEvent('social_click', { network });
  }
});
