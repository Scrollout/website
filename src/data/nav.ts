export interface NavLink {
  label: string;
  href: string;
  icon?: string; // SVG path (24x24, stroked) for the mobile tab bar
}

export interface NavGroup {
  title: string;
  match: string[]; // path prefixes that belong to this section
  menu: boolean; // show the secondary menu for this section
  links: NavLink[];
}

export const topNav: NavLink[] = [
  { label: 'Email Gateway', href: '/', icon: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z' },
  { label: 'Download', href: '/download', icon: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14' },
  { label: 'Deploy', href: '/deploy/install', icon: 'M4 5h16v6H4zM4 13h16v6H4zM8 8h.01M8 16h.01' },
  { label: 'Services', href: '/safe-senders', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z' },
];

export const docsNav: NavGroup[] = [
  {
    title: 'Deploy',
    match: ['/deploy'],
    menu: true,
    links: [
      { label: 'Install', href: '/deploy/install' },
      { label: 'Configure', href: '/deploy/configure' },
      { label: 'Update', href: '/deploy/update' },
      { label: 'Tips & Tricks', href: '/deploy/tips-tricks' },
    ],
  },
  {
    title: 'Free services',
    match: ['/safe-senders', '/reputation', '/pyzor'],
    menu: true,
    links: [
      { label: 'Safe Senders', href: '/safe-senders' },
      { label: 'Reputation (RBL)', href: '/reputation' },
      { label: 'Pyzor', href: '/pyzor' },
    ],
  },
  {
    title: 'Project',
    match: ['/download', '/screenshots', '/credits', '/license'],
    menu: false, // reachable from the top nav and the footer
    links: [
      { label: 'Download', href: '/download' },
      { label: 'Screenshots', href: '/screenshots' },
          { label: 'Credits', href: '/credits' },
      { label: 'License', href: '/license' },
    ],
  },
];

export const links = {
  isoDownload: 'https://sourceforge.net/projects/scrollout/files/latest/download',
  sourceforge: 'https://sourceforge.net/projects/scrollout/',
  reviews: 'http://sourceforge.net/projects/scrollout/reviews/',
  vbspam: 'https://www.virusbulletin.com/testing/results/recent/vbspam-email-security/scrollout-f1',
  paypalUsd: 'https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=TSGC9M53JPVCQ',
  paypalEur: 'https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=H392JXKWPSNGY',
};
