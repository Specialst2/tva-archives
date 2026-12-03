export const routes = {
  home: '/',
  timeline: '/timeline',
  watch: '/watch',
  multiverse: '/multiverse',
  variants: '/variants',
  events: '/events',
  universes: '/universes',
  settings: '/settings',
  emblems: '/emblems',
} as const

export function hrefFor(path: string) {
  return import.meta.env.VITE_DIRECTORY_ROUTES === '1' && path !== '/' ? `${path}/` : path
}

export const recordPath = {
  event: (id: string) => hrefFor(`${routes.events}/${id}`),
  character: (id: string) => hrefFor(`${routes.variants}/${id}`),
  universe: (id: string) => hrefFor(`${routes.universes}/${id}`),
}
