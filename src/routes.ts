export const routes = {
  timeline: '/',
  variants: '/variants',
  events: '/events',
  universes: '/universes',
  settings: '/settings',
} as const

export const recordPath = {
  event: (id: string) => `${routes.events}/${id}`,
  character: (id: string) => `${routes.variants}/${id}`,
  universe: (id: string) => `${routes.universes}/${id}`,
}
