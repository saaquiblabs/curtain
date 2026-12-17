// Every link and fact the pages share, in one place so the header, footer and pages can't drift.
// Pattern ported from D-Tox's site/src/site.ts.
export interface Link {
  label: string;
  href: string;
}

export const name = "Curtain";
export const promise = "Turn a screen off. Its windows stay.";
export const origin = "https://curtain.saaquiblabs.com";

export const brew = "brew install saaquiblabs/tap/curtain";
export const repo = "https://github.com/saaquiblabs/curtain";
export const email = "hello@saaquiblabs.com";
export const mailto = `mailto:${email}`;
export const studio: Link = { label: "Saaquib Labs", href: "https://saaquiblabs.com" };
export const needs = "macOS 13 Ventura or newer";

/** Self-hosted Umami (saaquiblabs ADR 0007), cookieless: the "Curtain" website in
 * analytics.saaquiblabs.com. With `websiteId` empty the tag stays out and /privacy says so. */
export const analytics = {
  src: "https://analytics.saaquiblabs.com/script.js",
  websiteId: "76bbf605-543c-47bb-84ef-43bd8726d2eb",
  domains: "curtain.saaquiblabs.com",
};

// A link to a section of the home page ("/#see") is written as a plain "/" carrying the section in
// data-to, so no # ever shows: not on hover, not in the address bar while the page loads (owner,
// #70). Base.astro's script glides there, or remembers it across the page change.
export const go = (href: string) =>
  href.startsWith("/#") ? { href: "/", "data-to": href.slice(2) } : { href };
