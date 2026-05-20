import { createFileRoute, Outlet } from '@tanstack/react-router'
import { validateSearch } from '#/lib/validateSearch'

export const Route = createFileRoute('/foundation')({
  component: RouteComponent,
  validateSearch,
})

function RouteComponent() {
  return <Outlet />
}
