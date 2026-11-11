import React from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import { AxiosInstance } from 'axios'
import { MasterAccessProvider, useMasterAccess } from '../MasterAccessProvider'

const systems = [{ id: 'a', label: 'A' }]
const makeClient = (get: jest.Mock) => ({ get }) as unknown as AxiosInstance

const setup = (get: jest.Mock, withSystems = true) =>
  renderHook(() => useMasterAccess(), {
    wrapper: ({ children }) => (
      <MasterAccessProvider
        httpClient={makeClient(get)}
        systems={withSystems ? systems : undefined}
      >
        {children}
      </MasterAccessProvider>
    ),
  })

describe('MasterAccessProvider', () => {
  let errorSpy: jest.SpyInstance
  beforeEach(() => {
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => errorSpy.mockRestore())

  it('makes no request without systems', () => {
    const get = jest.fn()
    const { result } = setup(get, false)
    expect(get).not.toHaveBeenCalled()
    expect(result.current.loading).toBe(false)
  })

  it('allows everything when the backend says enabled false', async () => {
    const get = jest
      .fn()
      .mockResolvedValue({ data: { enabled: false, grants: [] } })
    const { result } = setup(get)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(get).toHaveBeenCalledWith('/master-access')
    expect(result.current.enabled).toBe(false)
    expect(result.current.canWrite('a', 'X')).toBe(true)
    expect(result.current.writableSystems).toEqual([])
  })

  it('treats a 404 as not enabled', async () => {
    const get = jest.fn().mockRejectedValue({ response: { status: 404 } })
    const { result } = setup(get)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.enabled).toBe(false)
    expect(result.current.canWrite('a', 'X')).toBe(true)
    expect(result.current.writableSystems).toEqual([])
    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('treats a 500 as not enabled and logs it', async () => {
    const get = jest.fn().mockRejectedValue({ response: { status: 500 } })
    const { result } = setup(get)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.enabled).toBe(false)
    expect(errorSpy).toHaveBeenCalledTimes(1)
  })

  it('exposes grants when enabled', async () => {
    const get = jest.fn().mockResolvedValue({
      data: {
        enabled: true,
        grants: [{ systemId: 'a', settingCode: 'X', read: true, write: true }],
      },
    })
    const { result } = setup(get)
    await waitFor(() => expect(result.current.enabled).toBe(true))
    expect(result.current.canWrite('a', 'X')).toBe(true)
    expect(result.current.canRead('a', 'Y')).toBe(false)
    expect(result.current.writableSystems).toEqual(systems)
  })

  it('reports loading until the request settles', async () => {
    let resolve!: (v: unknown) => void
    const get = jest.fn().mockReturnValue(new Promise((r) => (resolve = r)))
    const { result } = setup(get)
    expect(result.current.loading).toBe(true)
    expect(result.current.enabled).toBe(false)
    expect(result.current.canRead('a', 'X')).toBe(true)
    expect(result.current.canWrite('a', 'X')).toBe(false)
    expect(result.current.writableSystems).toEqual([])
    resolve({ data: { enabled: false, grants: [] } })
    await waitFor(() => expect(result.current.loading).toBe(false))
  })

  it('uses a permissive default outside the provider', () => {
    const { result } = renderHook(() => useMasterAccess())
    expect(result.current).toMatchObject({
      loading: false,
      enabled: false,
      systems: [],
      writableSystems: [],
    })
    expect(result.current.canRead('x', 'y')).toBe(true)
    expect(result.current.canWrite('x', 'y')).toBe(true)
  })
})
