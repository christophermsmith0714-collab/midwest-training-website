import './wix-embed.mjs?v=4f89a1295891';
import { LIVE_SUBMISSIONS_ENABLED, submitInquiry } from './inquiry.mjs';

for (const form of document.querySelectorAll('.quote-form')) {
  const fieldset = form.querySelector('fieldset');
  const button = form.querySelector('button[type="submit"]');
  const buttonLabel = button.querySelector('[data-submit-label]');
  const status = form.querySelector('.form-status');
  const select = form.querySelector('[name="service"]');
  const requested = new URLSearchParams(location.search).get('service');
  if (requested && [...select.options].some(option => option.value === requested)) select.value = requested;
  const card = form.closest('.quote-card');
  const heading = card.querySelector('h2');
  const intro = card.querySelector('.form-intro');
  const originalCopy = { heading: heading.textContent, intro: intro.textContent, button: buttonLabel.textContent };
  function updateInquiryCopy() {
    const appWalkthrough = select.value === 'inspection-app';
    heading.textContent = appWalkthrough ? 'See the app in action.' : originalCopy.heading;
    intro.textContent = appWalkthrough ? 'Tell us about your inspections so we can discuss a walkthrough.' : originalCopy.intro;
    buttonLabel.textContent = appWalkthrough ? 'Request a walkthrough' : originalCopy.button;
  }
  updateInquiryCopy();
  select.addEventListener('change', updateInquiryCopy);
  fieldset.disabled = false;
  let pending = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    const data = new FormData(form);
    if (data.get('_gotcha')) return;
    pending = true;
    button.disabled = true;
    const original = buttonLabel.textContent;
    buttonLabel.textContent = LIVE_SUBMISSIONS_ENABLED ? 'Submitting…' : 'Checking preview…';
    status.textContent = '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const result = await submitInquiry(data, { live: LIVE_SUBMISSIONS_ENABLED, signal: controller.signal });
    clearTimeout(timeout);
    status.dataset.kind = result.kind;
    status.textContent = result.message;
    if (result.kind === 'success') {
      form.reset();
      updateInquiryCopy();
      form.dispatchEvent(new CustomEvent('mtcs:inquiry-submitted', { bubbles: true, detail: { service: data.get('service') } }));
    }
    buttonLabel.textContent = original;
    if (result.kind === 'success') updateInquiryCopy();
    button.disabled = false;
    pending = false;
  });
}

const menu = document.querySelector('.mobile-menu');
if (menu) {
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('click', event => { if (!menu.contains(event.target)) menu.open = false; });
}
// MTCS Industries Dropdown Navigation
(() => {
  const base = 'https://www.midwest-training.com';

  const industries = [
    ['Airports & Aerial Sprayers', '/airports-aerial-sprayers'],
    ['Municipalities & Utilities', '/municipalities-utilities'],
    ['Ready Mix & Aggregate', '/ready-mix-aggregate'],
    ['Fuel Operations', '/fuel-operations'],
    ['Transportation & Fleet Facilities', '/transportation-fleet-facilities']
  ];

  const style = document.createElement('style');

  style.textContent = `
    .mtcs-industries-menu {
      position: relative;
    }

    .mtcs-industries-menu summary {
      display: flex;
      align-items: center;
      gap: 7px;
      cursor: pointer;
      list-style: none;
      font: inherit;
      color: inherit;
      text-transform: uppercase;
    }

    .mtcs-industries-menu summary::-webkit-details-marker {
      display: none;
    }

    .mtcs-industries-menu summary::after {
      content: '';
      width: 7px;
      height: 7px;
      border-right: 2px solid currentColor;
      border-bottom: 2px solid currentColor;
      transform: rotate(45deg);
      margin-top: -4px;
    }

    .mtcs-industries-menu[open] summary::after {
      transform: rotate(225deg);
      margin-top: 4px;
    }

    .desktop-nav .mtcs-industries-menu {
      z-index: 1000;
    }

    .desktop-nav .mtcs-industries-dropdown {
      position: absolute;
      top: 100%;
      left: 0;
      min-width: 290px;
      background: #112b4c;
      border: 1px solid #365574;
      border-radius: 6px;
      padding: 8px 0;
      box-shadow: 0 12px 30px rgba(0,0,0,.2);
      z-index: 1001;
    }

    .desktop-nav .mtcs-industries-dropdown a {
      display: block;
      padding: 13px 18px;
      color: #ffffff;
      font-size: 14px;
      line-height: 1.5;
      text-transform: none;
      white-space: normal;
      text-decoration: none;
    }

    .desktop-nav .mtcs-industries-dropdown a:hover,
    .desktop-nav .mtcs-industries-dropdown a:focus-visible {
      background: #23496e;
      color: #8cc7f7;
    }

    .mobile-menu .mtcs-industries-dropdown {
      padding: 8px 0 8px 15px;
    }

    .mobile-menu .mtcs-industries-dropdown a {
      display: block;
      padding: 10px 0;
      font-size: 14px;
      text-transform: none;
      white-space: normal;
    }
  `;

  document.head.appendChild(style);

  const navs = document.querySelectorAll(
    '.desktop-nav, .mobile-menu nav'
  );

  for (const nav of navs) {

    const original = [...nav.querySelectorAll('a')].find(
      link => link.textContent.trim().toLowerCase() === 'industries'
    );

    if (!original) continue;

    const dropdown = document.createElement('details');
    dropdown.className = 'mtcs-industries-menu';

    const toggle = document.createElement('summary');
    toggle.textContent = 'Industries';

    const panel = document.createElement('div');
    panel.className = 'mtcs-industries-dropdown';

    const overview = original.cloneNode(true);
    overview.textContent = 'Industries Overview';
    panel.appendChild(overview);

    for (const [label, path] of industries) {
      const link = document.createElement('a');

      link.textContent = label;
      link.href = base + path;
      link.target = '_top';

      panel.appendChild(link);
    }

    dropdown.appendChild(toggle);
    dropdown.appendChild(panel);

    original.replaceWith(dropdown);

    document.addEventListener('click', event => {
      if (!dropdown.contains(event.target)) {
        dropdown.open = false;
      }
    });

    dropdown.addEventListener('keydown', event => {
      if (event.key === 'Escape' && dropdown.open) {
        event.stopPropagation();
        dropdown.open = false;
        toggle.focus();
      }
      // Match Industries dropdown to existing navigation typography
document.querySelectorAll('.desktop-nav .mtcs-industries-menu summary').forEach(summary => {
  const nav = summary.closest('.desktop-nav');
  const reference = nav.querySelector(':scope > a');

  if (!reference) return;

  const style = getComputedStyle(reference);

  summary.style.fontFamily = style.fontFamily;
  summary.style.fontSize = style.fontSize;
  summary.style.fontWeight = style.fontWeight;
  summary.style.letterSpacing = style.letterSpacing;
  summary.style.lineHeight = style.lineHeight;
  summary.style.color = style.color;
});
    });
  }
})();
// Force Industries button to match navigation links
const industriesFontFix = document.createElement('style');

industriesFontFix.textContent = `
  .site-header .desktop-nav .mtcs-industries-menu > summary {
    font-family: inherit !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    letter-spacing: 0.3px !important;
    line-height: 1.4 !important;
    text-transform: uppercase !important;
    color: #ffffff !important;
    padding: 0 !important;
    margin: 0 !important;
  }

  .site-header .desktop-nav .mtcs-industries-menu > summary::after {
    width: 6px !important;
    height: 6px !important;
    border-width: 1.5px !important;
  }
`;

document.head.appendChild(industriesFontFix);
// Add FAQ to desktop and mobile navigation
(() => {
  const navs = document.querySelectorAll(
    '.desktop-nav.nav-right, .mobile-menu nav'
  );

  for (const nav of navs) {
    const links = [...nav.querySelectorAll('a')];

    if (links.some(link =>
      link.textContent.trim().toLowerCase() === 'faq'
    )) continue;

    const contact = links.find(link =>
      link.textContent.trim().toLowerCase() === 'contact'
    );

    if (!contact) continue;

    const faq = contact.cloneNode(false);

    faq.textContent = 'FAQ';
    faq.href = 'https://www.midwest-training.com/faq';
    faq.target = '_top';
    faq.removeAttribute('aria-current');
    faq.classList.remove('active');

    contact.before(faq);
  }
})();
