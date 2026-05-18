import { icdService, type IEntitySearchParams } from '#/services/ICDService'
import { useQuery } from '@tanstack/react-query'

export const useICDSearch = (params: IEntitySearchParams) => {
  const queryICD = useQuery({
    queryKey: ['icd', params],
    queryFn: () => icdService.entitySearch(params),
    enabled: !!params,
  })
  return queryICD
}

export const useICDEntity = (id: string) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-entity', id],
    queryFn: () => icdService.entityFoundationById(id),
    enabled: !!id,
  })
  return queryICDEntity
}
