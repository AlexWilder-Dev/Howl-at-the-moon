/**
 * Where the site is mounted. Empty for `npm run dev` and for any domain root;
 * `/Howl-at-the-moon` for the GitHub Pages project page. Read from the
 * environment at build time so the literal is inlined into the client bundle
 * — there is no server to ask at runtime.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/**
 * Prefix a `public/` asset with the deploy base path. Next rewrites its own
 * `_next/*` URLs, but hand-written `/img/...` strings are ours to fix.
 */
export const asset = (path: string) => `${BASE_PATH}${path}`;
