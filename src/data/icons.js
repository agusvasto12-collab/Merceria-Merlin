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
  alert: `
    <path d="M12 4 2.8 20h18.4L12 4Z" />
    <path d="M12 9v5" />
    <circle cx="12" cy="17.4" r=".9" fill="currentColor" stroke="none" />
  `,
  lock: `
    <rect x="4.5" y="10" width="15" height="10.5" rx="2.5" />
    <path d="M8 10V7.5a4 4 0 0 1 8 0V10" />
    <circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none" />
  `,
  mail: `
    <rect x="3" y="5" width="18" height="14" rx="3" />
    <path d="m4 7 8 6 8-6" />
  `,
  shield: `
    <path d="M12 3 5 6v5c0 4.4 3 8.4 7 10 4-1.6 7-5.6 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  `,
  dashboard: `
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
  `,
  box: `
    <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
    <path d="m4 7.5 8 4.5 8-4.5" />
    <path d="M12 12v9" />
  `,
  tag: `
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5.2c.4 0 .8.2 1.1.5l7 7a1.5 1.5 0 0 1 0 2.1l-5.2 5.2a1.5 1.5 0 0 1-2.1 0l-7-7A1.5 1.5 0 0 1 4 10.7V5.5Z" />
    <circle cx="8.2" cy="8.2" r="1.2" fill="currentColor" stroke="none" />
  `,
  image: `
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="m21 16-4.5-4.5L9 19" />
  `,
  logout: `
    <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
    <path d="m16 8 4 4-4 4" />
    <path d="M20 12H9" />
  `,
  plus: `
    <path d="M12 5v14M5 12h14" />
  `,
  edit: `
    <path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" />
    <path d="m14.5 8 3 3" />
  `,
  trash: `
    <path d="M4 7h16" />
    <path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" />
    <path d="M6.5 7 7.4 19a2 2 0 0 0 2 1.9h5.2a2 2 0 0 0 2-1.9L17.5 7" />
    <path d="M10 11v6M14 11v6" />
  `,
  eye: `
    <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
    <circle cx="12" cy="12" r="2.6" />
  `,
  eyeOff: `
    <path d="M4 4 20 20" />
    <path d="M9.9 6.2A9.7 9.7 0 0 1 12 6c6.1 0 9.5 6 9.5 6a17 17 0 0 1-3 3.5" />
    <path d="M6.6 7.5A17.6 17.6 0 0 0 2.5 12s3.4 6 9.5 6a9.8 9.8 0 0 0 4.1-.9" />
    <path d="M10.2 10.3a2.6 2.6 0 0 0 3.5 3.5" />
  `,
  save: `
    <path d="M5 4h11l3 3v13H5V4Z" />
    <path d="M8.5 4v5h7V4" />
    <path d="M8.5 20v-6h7v6" />
  `,
  external: `
    <path d="M14 4h6v6" />
    <path d="m20 4-8.5 8.5" />
    <path d="M19 14.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4.5" />
  `,
  chevronLeft: `
    <path d="m14.5 6-6 6 6 6" />
  `,
  chevronRight: `
    <path d="m9.5 6 6 6-6 6" />
  `,
  link: `
    <path d="M10 14a4 4 0 0 0 5.7 0l2.4-2.4a4 4 0 0 0-5.7-5.7L11 7.3" />
    <path d="M14 10a4 4 0 0 0-5.7 0l-2.4 2.4a4 4 0 0 0 5.7 5.7l1.4-1.4" />
  `,
  filter: `
    <path d="M4 6h16M7 12h10M10 18h4" />
  `,
};
