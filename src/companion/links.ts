import { hrefFor, routes } from '../routes'

export function watchPath(destinationId?: string) {
  return hrefFor(destinationId ? `${routes.watch}/${destinationId}` : routes.watch)
}

export function multiversePath(franchiseId?: string) {
  return hrefFor(franchiseId ? `${routes.multiverse}/${franchiseId}` : routes.multiverse)
}
