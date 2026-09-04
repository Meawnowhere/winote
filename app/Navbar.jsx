// NOTE: This file is not used anywhere in the app (Next.js's App Router
// only treats files named page/layout/loading/etc. as special inside
// `app/`, so a plain `Navbar.jsx` here is just an inert file). The real,
// rendered navbar lives at `components/Navbar.jsx` and is wired up through
// `components/SiteChrome.jsx`.
//
// This was almost certainly the reason earlier fixes "didn't work" — edits
// made to this copy never reached the live site. It's kept only as a
// re-export so nothing breaks if something still points at it; it's safe
// to delete this file entirely.
export { default, Logo } from "@/components/Navbar";
