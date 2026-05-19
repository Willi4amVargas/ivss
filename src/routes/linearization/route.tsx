import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/linearization')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
