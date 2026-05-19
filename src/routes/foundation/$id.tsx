import { FoundationEntityDetails } from '#/components/FoundationEntityDetails'
import { useICDFoundationEntity } from '#/hooks/useICD'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/foundation/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return (
    <>
      <FoundationEntityDetails
        id={id}
        useQuery={useICDFoundationEntity}
        to="/foundation"
      />
    </>
  )
}
