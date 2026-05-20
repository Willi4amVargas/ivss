import { validateSearch } from '#/lib/validateSearch'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/linearization')({
  component: RouteComponent,
  validateSearch,
})

function RouteComponent() {
  return <Outlet />
}
