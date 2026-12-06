/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { clientsClaim, setCacheNameDetails } from 'workbox-core'
import { ExpirationPlugin } from 'workbox-expiration'
import { createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'

declare const self: ServiceWorkerGlobalScope

setCacheNameDetails({
  prefix: 'toram-grimoire',
  suffix: 'v2',
})

const handleCacheName = (name: string) => name

const daysToSeconds = (day: number) => 60 * 60 * 24 * day

// jsdelivr CDN
registerRoute(
  /https:\/\/cdn\.jsdelivr\.net\/npm\/.+\.js/,
  new CacheFirst({
    cacheName: handleCacheName('jsdelivr-cache'),
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxAgeSeconds: daysToSeconds(180),
      }),
    ],
  })
)

// polyfill.io CDN
registerRoute(
  'https://polyfill.io/v3/polyfill.min.js',
  new CacheFirst({
    cacheName: handleCacheName('polyfill-io-cache'),
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxAgeSeconds: daysToSeconds(30),
      }),
    ],
  })
)

// iconify
registerRoute(
  /https:\/\/api\.iconify\.design\/(?:[^/.]+)\.json/,
  new CacheFirst({
    cacheName: handleCacheName('iconify-icon-cache'),
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxAgeSeconds: daysToSeconds(90),
      }),
    ],
  })
)

// image
registerRoute(
  /.*\.(?:png|jpg|jpeg|svg|gif)/,
  new CacheFirst({
    cacheName: handleCacheName('image-cache'),
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxAgeSeconds: daysToSeconds(90),
      }),
    ],
  })
)

// font
registerRoute(
  /.*\.(?:ttf|woff|woff2)/,
  new CacheFirst({
    cacheName: handleCacheName('font-cache'),
    plugins: [
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
      new ExpirationPlugin({
        maxAgeSeconds: daysToSeconds(360),
      }),
    ],
  })
)

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

precacheAndRoute(self.__WB_MANIFEST, {
  ignoreURLParametersMatching: [/source/],
})
clientsClaim()

const appShell = createHandlerBoundToURL('/index.html')
registerRoute(
  new NavigationRoute(
    async options => {
      try {
        return await fetch(options.request)
      } catch {
        return appShell(options)
      }
    },
    { denylist: [/^\/assets\//, /\/[^/?]+\.[^/?]+(?:\?|$)/] }
  )
)
