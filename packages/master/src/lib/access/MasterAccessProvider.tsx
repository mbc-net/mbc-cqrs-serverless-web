import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { AxiosInstance } from 'axios'
import { API_URLS } from '../constants/url'
import {
  canAccess,
  getWritableSystems,
  MasterAccessGrant,
  SystemOption,
} from './masterAccess'

export type MasterAccessState = {
  loading: boolean
  enabled: boolean
  systems: SystemOption[]
  canRead(systemId: string | undefined, settingCode: string): boolean
  canWrite(systemId: string | undefined, settingCode: string): boolean
  writableSystems: SystemOption[]
}

const PERMISSIVE: MasterAccessState = {
  loading: false,
  enabled: false,
  systems: [],
  canRead: () => true,
  canWrite: () => true,
  writableSystems: [],
}

const MasterAccessContext = createContext<MasterAccessState>(PERMISSIVE)

export function MasterAccessProvider({
  httpClient,
  systems,
  children,
}: {
  httpClient: AxiosInstance
  systems?: SystemOption[]
  children: ReactNode
}) {
  const active = !!systems
  const [loading, setLoading] = useState(active)
  const [enabled, setEnabled] = useState(false)
  const [grants, setGrants] = useState<MasterAccessGrant[]>([])

  useEffect(() => {
    if (!active) return
    let cancelled = false
    setLoading(true)
    httpClient
      .get<{ enabled: boolean; grants: MasterAccessGrant[] }>(API_URLS.ACCESS)
      .then(({ data }) => {
        if (cancelled) return
        setEnabled(!!data.enabled)
        setGrants(data.grants ?? [])
      })
      .catch((error) => {
        if (cancelled) return
        if (error?.response?.status !== 404) {
          console.error('Failed to load master access', error)
        }
        setEnabled(false)
        setGrants([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [httpClient, active])

  const value = useMemo<MasterAccessState>(() => {
    if (!active) return PERMISSIVE
    const list = systems ?? []
    if (loading) {
      return {
        loading: true,
        enabled: false,
        systems: list,
        canRead: () => true,
        canWrite: () => false,
        writableSystems: [],
      }
    }
    if (!enabled) {
      return { ...PERMISSIVE, systems: list, writableSystems: list }
    }
    return {
      loading: false,
      enabled: true,
      systems: list,
      canRead: (s, code) => canAccess(grants, s, code, 'read'),
      canWrite: (s, code) => canAccess(grants, s, code, 'write'),
      writableSystems: getWritableSystems(list, grants),
    }
  }, [active, systems, loading, enabled, grants])

  return (
    <MasterAccessContext.Provider value={value}>
      {children}
    </MasterAccessContext.Provider>
  )
}

export function useMasterAccess(): MasterAccessState {
  return useContext(MasterAccessContext)
}
