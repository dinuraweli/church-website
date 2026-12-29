// ✅ AOS Animation (only some pages load the library)
if (window.AOS) {
  AOS.init({
    duration: 800,     // Animation duration in ms
    once: false,       // Trigger every time you scroll back
    offset: 100,       // Distance before element enters viewport
    easing: 'ease-in-out',
    disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  });
}

// ✅ Scroll Effect on Header
window.addEventListener("scroll", () => {
  const header = document.querySelector("header");
  if (header) { // make sure header exists
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  }
});

// ✅ Mobile Menu Toggle
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('navMenu');

// Only wire up the menu if both elements exist (guards against pages without a nav)
if (menuToggle && navMenu) {
  const setMenu = (open) => {
    navMenu.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open); // stops the page scrolling behind the menu
    menuToggle.textContent = open ? '\u2715' : '\u2630';
    menuToggle.setAttribute('aria-expanded', open);
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  menuToggle.addEventListener('click', () => setMenu(!navMenu.classList.contains('open')));

  // Close when clicking outside
  document.addEventListener('click', (event) => {
    if (navMenu.classList.contains('open') && !navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
      setMenu(false);
    }
  });

  // Close with Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navMenu.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

// ✅ Auto-update footer year(s)
document.querySelectorAll('#currentYear').forEach(el => {
  el.textContent = new Date().getFullYear();
});

// ✅ Tabs (Announcements page)
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const view = btn.dataset.view;

    // button active state
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    // content switching
    document.querySelectorAll('.view-content').forEach(v => v.classList.remove('active'));
    document.getElementById(view + 'View').classList.add('active');
    trackEvent('tab_view', { tab: view });
  });
});

// ✅ Shown on a form whose Formspree ID has not been filled in yet, so nobody
// types out a message only to find it cannot be sent. Goes away once the ID is set.
function showFormNotReady(form) {
  const notice = document.createElement('p');
  notice.className = 'form-notice';
  notice.innerHTML = 'Our online form is not ready yet. Please call <a href="tel:+94112715407">+94 112 715 407</a> or email <a href="mailto:smaryschurchdehiwala@gmail.com">smaryschurchdehiwala@gmail.com</a>.';
  form.before(notice);
  form.querySelectorAll('input, textarea, select, button').forEach(el => { el.disabled = true; });
}
