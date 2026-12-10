import { type RouteRecordRaw, createRouter, createWebHistory } from 'vue-router'

import { useLeftMenuStore } from '@/stores/app/left-menu'
import { useMainStore } from '@/stores/app/main'
import { type NavItem, useNavStore } from '@/stores/app/nav'

import Book from './Book'
import Bubble from './Bubble'
import Character from './Character'
import DamageCalculation from './DamageCalculation'
import Dev from './Dev'
import Enchant from './Enchant'
import Glossary from './Glossary'
import Home from './Home'
import Items from './Items'
import Page404 from './Page404'
import Quest from './Quest'
import Registlet from './Registlet'
import { AppRouteNames } from './enums'

const SkillQueryCompatibilityRoute = {
  path: '/skill/:skillId?',
  redirect: to => ({
    name: AppRouteNames.SkillQuery,
    params: to.params,
    query: to.query,
    hash: to.hash,
  }),
} satisfies RouteRecordRaw

export default function createAppRouter() {
  const routes: RouteRecordRaw[] = [
    Home,
    Dev,
    Character,
    SkillQueryCompatibilityRoute,
    Items,
    Enchant,
    Glossary,
    Book,
    Page404,
    Bubble,
    DamageCalculation,
    Registlet,
    Quest,
  ]

  const router = createRouter({
    history: createWebHistory(),
    routes,
  })

  const mainStore = useMainStore()
  const navStore = useNavStore()
  const leftMenuStore = useLeftMenuStore()
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const canonicalBase = canonical?.dataset.siteOrigin || canonical?.href
  const openGraphUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')

  router.beforeEach(() => {
    mainStore.startRouting()
  })

  router.afterEach(to => {
    if (to) {
      if (canonical && canonicalBase) {
        if (to.name === AppRouteNames.UnrecognizedPath) {
          canonical.removeAttribute('href')
          openGraphUrl?.removeAttribute('content')
        } else {
          const url = new URL(canonicalBase)
          url.pathname = to.path.replace(/\/$/, '') || '/'
          canonical.href = url.href
          openGraphUrl?.setAttribute('content', url.href)
        }
      }
      {
        // set title and meta tags
        const data = to.matched
          .slice()
          .reverse()
          .find(item => item.meta?.title)
        mainStore.updateTitle(data ? data.meta.title : '')
      }
      {
        document.head
          .querySelectorAll('*[data-vue-router-mata-tag-controlled]')
          .forEach(el => el.remove())
        const data = to.matched
          .slice()
          .reverse()
          .find(item => item.meta && item.meta.metaTags)
        if (data) {
          const metaTags = data.meta.metaTags
          if (metaTags) {
            const els = metaTags.map(def => {
              const el = document.createElement('meta')
              Object.keys(def).forEach(key => el.setAttribute(key, def[key]))
              el.setAttribute('data-vue-router-mata-tag-controlled', '')
              return el
            })
            document.head.append(...els)
          }
        }
      }

      // set nav
      const navItems: NavItem[] = to.matched
        .filter(item => item.meta?.title)
        .map(item => {
          const { name, meta } = item
          if (!name) {
            console.warn('[Router] name of route:', item, 'not found.')
          }
          return {
            title: meta.title as string,
            pathName: (name || 'Home') as string,
          }
        })
      navStore.setItems(navItems)

      // set left menu
      {
        const data = to.matched
          .slice()
          .reverse()
          .find(item => item.meta?.leftMenuViewButtons)
        if (data) {
          leftMenuStore.setViewButtons(data.meta.leftMenuViewButtons!)
        }
      }
    }

    mainStore.endRouting()
  })

  return router
}
