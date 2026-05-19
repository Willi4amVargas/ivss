import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/foundation')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
