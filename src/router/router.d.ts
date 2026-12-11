import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    metaTags?: Record<string, string>[]
    twoColumnsLayout?: boolean
    wideLayout?: boolean
  }
}
