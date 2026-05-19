import { LinearizationEntityDetails } from '#/components/LinearizationEntityDetails'
import { useICDLinearizationEntity } from '#/hooks/useICD'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/linearization/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return (
    <>
      <LinearizationEntityDetails
        id={id}
        useQuery={useICDLinearizationEntity}
        to="/linearization"
      />
    </>
  )
}
