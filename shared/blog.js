// Used by the public pages and by the server, so both say the same thing.

export const BLOG = {
  heading: 'Notes on building things that work',
  lead: 'What I learn building apps for people and businesses, in plain words.',
  title: 'Blog: notes on building web apps, by Tobi Oyewole | tobithedev',
};

export const readableDate = (iso) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Lagos' }).format(new Date(iso));
