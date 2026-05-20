import {
  icdService
  
  
} from '#/services/ICDService'
import type {ISearchParams, ISearchParamsLinearization} from '#/services/ICDService';
import { useQuery } from '@tanstack/react-query'

export const useICDSearchFoundation = (params: ISearchParams) => {
  const queryICD = useQuery({
    queryKey: ['icd-foundation', params],
    queryFn: () => icdService.entitySearchFoundation(params),
    enabled: !!params,
  })
  return queryICD
}

export const useICDFoundationEntity = (id: string) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-foundation-entity', id],
    queryFn: () => icdService.entityFoundationById(id),
    enabled: !!id,
  })
  return queryICDEntity
}

export const useICDSearchLinearization = (
  params: ISearchParamsLinearization,
) => {
  const queryICD = useQuery({
    queryKey: ['icd-linearization', params],
    queryFn: () => icdService.entitySearchLinearization(params),
    enabled: !!params,
  })
  return queryICD
}

export const useICDLinearizationEntity = (id: string) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-linearization-entity', id],
    queryFn: () => icdService.entityLinearizationById(id),
    enabled: !!id,
  })
  return queryICDEntity
}

export const useICDLinearizationEntityByCode = (code: string) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-linearization-entity-by-code', code],
    queryFn: () => icdService.entityLinearizationDescribe(code),
    enabled: !!code,
  })
  return queryICDEntity
}

export const useICDLinearizationEntityMultiple = (id: string[]) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-linearization-entity-multiple', id],
    queryFn: async () => {
      return await Promise.all(
        id.map((i) => icdService.entityLinearizationById(i)),
      )
    },
    enabled: !!id,
  })
  return queryICDEntity
}

export const useICDFoundationEntityMultiple = (id: string[]) => {
  const queryICDEntity = useQuery({
    queryKey: ['icd-foundation-entity-multiple', id],
    queryFn: async () => {
      return await Promise.all(
        id.map((i) => icdService.entityFoundationById(i)),
      )
    },
    enabled: !!id,
  })
  return queryICDEntity
}
