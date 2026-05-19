import { FoundationEntityDetails } from '#/components/FoundationEntityDetails'
import { LinearizationEntityDetails } from '#/components/LinearizationEntityDetails'
import {
  useICDFoundationEntity,
  useICDLinearizationEntity,
} from '#/hooks/useICD'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()

  return (
    <div className="grid grid-cols-8">
      <div className="col-span-4">
        <FoundationEntityDetails
          to="/"
          id={id}
          useQuery={useICDFoundationEntity}
        />
      </div>
      <div className="col-span-4">
        <LinearizationEntityDetails
          to="/"
          id={id}
          useQuery={useICDLinearizationEntity}
        />
      </div>
    </div>
  )
}
