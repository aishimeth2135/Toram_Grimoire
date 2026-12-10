// The edge receives the same SPA shell for tool pages and unknown URLs.
// Match the public paths in src/router before providing a page URL.
const pagePaths = new Set([
  '/',
  '/about',
  '/book',
  '/book/preview',
  '/character/basic',
  '/character/consumables',
  '/character/dashboard',
  '/character/equipment',
  '/character/food',
  '/character/registlet',
  '/character/save',
  '/character/skill',
  '/damage-calculation',
  '/doll/dev',
  '/enchant',
  '/enchant/doll',
  '/glossary',
  '/items',
  '/items/chromatic-trans',
  '/items/consumables',
  '/items/crystal',
  '/items/trait-query',
  '/main-quest',
  '/registlet',
])

const redirectedPaths = new Map([
  ['/character', '/character/equipment'],
  ['/character/potion', '/character/consumables'],
  ['/items/potion', '/items/consumables'],
])

/** @param {string} pathname */
function resolvePagePath(pathname) {
  const pagePath = pathname.replace(/\/$/, '') || '/'
  const lowerPath = pagePath.toLowerCase()
  const redirectedPath = redirectedPaths.get(lowerPath)
  if (redirectedPath) {
    return redirectedPath
  }

  const skillQuery = /^\/(?:skill|character\/skill-info)(\/[^/]+)?$/i.exec(pagePath)
  if (skillQuery) {
    return '/character/skill-info' + (skillQuery[1] ?? '')
  }

  if (pagePaths.has(lowerPath) || /^\/bubble(?:\/[^/]+){1,3}$/i.test(pagePath)) {
    return pagePath
  }

  return undefined
}

/** @param {string} attribute @param {string | undefined} pagePath */
function pageUrlHandler(attribute, pagePath) {
  return {
    /** @param {Element} element */
    element(element) {
      const base = element.getAttribute(attribute)
      if (!pagePath || !base) {
        element.removeAttribute(attribute)
        return
      }

      const url = new URL(base)
      url.pathname = pagePath
      element.setAttribute(attribute, url.href)
    },
  }
}

export default {
  /** @param {Request} request @param {Cloudflare.Env} env */
  async fetch(request, env) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return env.ASSETS.fetch(request)
    }

    // Fetch an unconditional response so asset ETags never validate rewritten HTML.
    const asset = await env.ASSETS.fetch(request.url, { method: request.method })
    if (!asset.ok || !asset.headers.get('content-type')?.startsWith('text/html')) {
      return asset
    }

    const headers = new Headers(asset.headers)
    headers.delete('content-length')
    headers.delete('etag')
    headers.delete('last-modified')
    const response = new Response(asset.body, { status: asset.status, headers })
    const pagePath = resolvePagePath(new URL(request.url).pathname)

    return new HTMLRewriter()
      .on('link[rel="canonical"]', pageUrlHandler('href', pagePath))
      .on('meta[property="og:url"]', pageUrlHandler('content', pagePath))
      .transform(response)
  },
}
