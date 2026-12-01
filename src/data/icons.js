/**
 * Íconos de línea dibujados a mano en SVG.
 * Se usan desde views/partials/icon.ejs con <%- icons[nombre] %>
 */
export const icons = {
  lanas: `
    <circle cx="12" cy="12" r="8.25" />
    <path d="M4.6 9.9c4.1.4 7.3 2.8 8.7 6.7" />
    <path d="M7.3 5.8c3 2.2 5.2 5.4 6 9.8" />
    <path d="M13.3 4.2c-1.6 3.6-2.4 7.6-2.4 11.9" />
    <path d="M19.1 7.5c-2.7 2-4.7 4.9-5.8 8.5" />
  `,
  hilos: `
    <rect x="7" y="6.5" width="10" height="11" rx="1.6" />
    <path d="M5 6.5h14M5 17.5h14" />
    <path d="M9.5 9.5h5M9.5 12h5M9.5 14.5h5" />
  `,
  agujas: `
    <path d="M5.6 18.4 18.4 5.6" />
    <path d="M18.4 18.4 5.6 5.6" />
    <circle cx="4.4" cy="19.6" r="1.5" />
    <circle cx="19.6" cy="19.6" r="1.5" />
  `,
  botones: `
    <circle cx="12" cy="12" r="8" />
    <circle cx="9.5" cy="10" r=".9" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="10" r=".9" fill="currentColor" stroke="none" />
    <circle cx="9.5" cy="14" r=".9" fill="currentColor" stroke="none" />
    <circle cx="14.5" cy="14" r=".9" fill="currentColor" stroke="none" />
  `,
  cintas: `
    <path d="M3.5 8.5c4.2 0 4.2 7 8.5 7s4.3-7 8.5-7" />
    <path d="M3.5 12.5c4.2 0 4.2 7 8.5 7s4.3-7 8.5-7" />
  `,
  accesorios: `
    <circle cx="6" cy="7" r="2.2" />
    <circle cx="6" cy="17" r="2.2" />
    <path d="M8 8.5 19 17M8 15.5 19 7" />
  `,
  search: `
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  `,
  instagram: `
    <rect x="4" y="4" width="16" height="16" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="16.6" cy="7.4" r=".9" fill="currentColor" stroke="none" />
  `,
  pin: `
    <path d="M12 21s6-5.1 6-10a6 6 0 1 0-12 0c0 4.9 6 10 6 10Z" />
    <circle cx="12" cy="11" r="2.2" />
  `,
  arrow: `
    <path d="M5 12h14M13 6l6 6-6 6" />
  `,
  check: `
    <path d="m5 12 4 4L19 6" />
  `,
  menu: `
    <path d="M4 7h16M4 12h16M4 17h16" />
  `,
  close: `
    <path d="M6 6l12 12M18 6 6 18" />
  `,
  sparkles: `
    <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3Z" />
    <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
  `,
};
