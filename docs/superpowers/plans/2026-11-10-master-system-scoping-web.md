# Master Web System Scoping Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On the central master service, offer each user only the systems and actions they are allowed, and let them choose a new setting's system, while host applications that do not opt in see no change.

**Architecture:** A new optional `systems` prop on `AppProviders` turns the feature on. A small provider fetches grants once and exposes `useMasterAccess()`, whose default context allows everything, so screens call it without branching and existing tests keep working.

**Tech Stack:** React 18, Next 14, react-hook-form, zod, axios, Jest with `@swc/jest` and Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-10-master-system-scoping-web-design.md`

## Global Constraints

- Run one test file per command: `npx jest --config packages/master/jest.config.js <path>`. Never run a directory or the whole suite. Where a step says "run each file", run each file under the task's Test list with this command. A failure step passes when the new tests fail for the stated reason. A pass step means every test in the file passes.
- With no `systems` prop: no request to `/master-access`, no new UI, no `systemId` in any request.
- The browser only hides actions. Do not add permission rules beyond the grants from the backend.
- Keep the existing `tenantCode` and `TENANT_SYSTEM_CODE` conditions. New checks are added on top.
- Data rows never send `systemId`.
- UI text is in Japanese, matching the package. The permission message is exactly `この操作を行う権限がありません。`.
- Commits follow Conventional Commits, enforced by commitlint.
- Work on a new branch cut from `docs/master-system-scoping-web-design`.

## Review Focus

- A request to `/master-access` failing with 500 or a network error leaves the screens working as today. Task 1.
- A row with no `systemId` is treated as `shared` for edit and delete. Task 1.
- Clearing the system filter sends no `systemId` at all, not an empty string, which the backend would treat as a value. Task 2.
- A user with no writable system sees no create or import action, and the create form is never left with an empty required select. Task 2 and Task 3.
- A `*` grant with no matching entry in `systems` offers nothing rather than an unnamed option. Task 1.

---

### Task 1: Access state

**Files:**

- Create: `packages/master/src/lib/access/masterAccess.ts`, `packages/master/src/lib/access/MasterAccessProvider.tsx`
- Modify: `packages/master/src/provider.tsx`, `packages/master/src/lib/constants/url.ts`, `packages/master/src/types/index.ts`, `packages/master/src/types/MasterRdsEntity.ts`, `packages/master/src/types/master-setting.ts`, `packages/master/src/types/master-data.ts`
- Test (create): `packages/master/src/lib/access/__tests__/masterAccess.test.ts`, `packages/master/src/lib/access/__tests__/MasterAccessProvider.test.tsx`

**Interfaces:**

- Produces:

```ts
// masterAccess.ts
export type SystemOption = { id: string; label: string }
export type MasterAccessGrant = {
  systemId: string
  settingCode: string
  read: boolean
  write: boolean
}
export const SHARED_SYSTEM_ID = 'shared'
export function canAccess(
  grants: MasterAccessGrant[],
  systemId: string | undefined,
  settingCode: string,
  action: 'read' | 'write'
): boolean
export function getWritableSystems(
  systems: SystemOption[],
  grants: MasterAccessGrant[]
): SystemOption[]
export function systemSearchParam(value?: string): string | undefined // '' becomes undefined
export function getSettingCode(sk: string): string // MASTER_SETTING#X => X, X#A1 => X
export function getAccessErrorMessage(
  error: unknown,
  enabled: boolean
): string | undefined

// MasterAccessProvider.tsx
export type MasterAccessState = {
  loading: boolean
  enabled: boolean
  systems: SystemOption[]
  canRead(systemId: string | undefined, settingCode: string): boolean
  canWrite(systemId: string | undefined, settingCode: string): boolean
  writableSystems: SystemOption[]
}
export function MasterAccessProvider(props: {
  httpClient: AxiosInstance
  systems?: SystemOption[]
  children: ReactNode
}): JSX.Element
export function useMasterAccess(): MasterAccessState
```

Add `systems?: SystemOption[]` to `AppProvidersProps`, and `ACCESS: '/master-access'` to `API_URLS`. Add `systemId?: string` to `SettingDataEntity`, `DataSettingDataEntity`, `MasterRdsEntity`, `SearchPropsMasterSetting` and `SearchPropsMasterData`.

- [ ] **Step 1: Write the failing tests**

```ts
it('treats a missing systemId as shared', () => {
  expect(canAccess([g('shared', '*', false)], undefined, 'X', 'read')).toBe(true)
})
it('lets write imply read', ...)
it('matches * for system and for setting code', ...)
it('denies a setting code outside the grant', ...)
it('lists a system with a write grant on one setting', ...)
it('offers only named systems under a * grant', () => {
  expect(getWritableSystems([{ id: 'lobo', label: 'L' }], [g('*', '*', true)])).toEqual([{ id: 'lobo', label: 'L' }])
})
it('turns an empty search value into undefined', ...)
it('reads the setting code from both key shapes', ...)
it('returns the permission message for 403 when enabled', ...)
it('returns the server message for 400 when enabled', ...)
it('returns undefined when not enabled', ...)
```

```tsx
it('makes no request without systems', ...)
it('allows everything when the backend says enabled false', ...)
it('treats a 404 as not enabled', ...)
it('treats a 500 as not enabled and logs it', ...)
it('exposes grants when enabled', ...)
it('reports loading until the request settles', ...)
it('uses a permissive default outside the provider', ...)
```

- [ ] **Step 2: Run each file to verify failure**

Run: `npx jest --config packages/master/jest.config.js packages/master/src/lib/access/__tests__/masterAccess.test.ts`
Expected: FAIL, module not found.

- [ ] **Step 3: Implement.** The context default is the permissive state. `MasterAccessProvider` receives `httpClient` as a prop to avoid importing `provider.tsx`, and `AppProviders` wraps `children` in it. While loading with `systems` passed, `canWrite` returns `false`.

- [ ] **Step 4: Run each file to verify they pass**

- [ ] **Step 5: Commit** with `feat(master): add access state from backend grants`.

### Task 2: List screens

**Files:**

- Create: `packages/master/src/components/SystemFilter.tsx`
- Modify: `packages/master/src/modules/master-settings/templates/index.tsx`, `packages/master/src/modules/master-data/templates/index.tsx`
- Test (create): `packages/master/src/components/__tests__/SystemFilter.test.tsx`, `packages/master/src/modules/master-settings/templates/__tests__/index.test.tsx`

**Interfaces:**

- Consumes: `useMasterAccess`, `systemSearchParam`, `getSettingCode` from Task 1.
- Produces: `SystemFilter(props: { value?: string; onChange(value: string): void })`, rendering nothing when `enabled` is false, built on `components/ui/select`.

- [ ] **Step 1: Write the failing tests**

Mock `usePagination` to capture `getData`, then call it and assert on `httpClient.get`.

```tsx
it('renders nothing when the feature is off', ...)
it('sends no systemId when the feature is off', async () => {
  await capturedGetData({ page: 1 })
  expect(mockGet.mock.calls[0][1].params).not.toHaveProperty('systemId', expect.anything())
})
it('sends the selected systemId', ...)
it('sends no systemId after the filter is cleared', ...)
it('hides create and import with no writable system', ...)
it('shows create and import when the feature is off', ...)
```

- [ ] **Step 2: Run each file to verify failure**

- [ ] **Step 3: Implement.** Add `systemId` to both search forms and pass `systemSearchParam(data.systemId)` to the list call. Add a system column only when enabled, showing the `systems` label or the raw id, and `shared` for a missing value. On the setting list, show `新規作成` and `AddJsonData` when `writableSystems` is not empty or the feature is off. On the data list, show `AddJsonData` and `新規登録` when `canWrite(currentSetting?.systemId, getSettingCode(currentSetting.sk))`.

- [ ] **Step 4: Run each file to verify they pass**

- [ ] **Step 5: Commit** with `feat(master): filter lists by system and hide create actions`.

### Task 3: Setting form

**Files:**

- Create: `packages/master/src/modules/edit-master-settings/components/SettingSystemField.tsx`
- Modify: `packages/master/src/modules/edit-master-settings/schema.ts`, `packages/master/src/modules/edit-master-settings/components/SettingsForm.tsx`, `packages/master/src/modules/edit-master-settings/components/DeleteButton.tsx`
- Test: `packages/master/src/modules/edit-master-settings/__tests__/schema.test.ts`; create `packages/master/src/modules/edit-master-settings/components/__tests__/SettingSystemField.test.tsx`, `packages/master/src/modules/edit-master-settings/components/__tests__/SettingsForm.test.tsx`

**Interfaces:**

- Consumes: `useMasterAccess`, `getAccessErrorMessage`, `getSettingCode`.
- Produces: `createSettingSchema(httpClient, options?: { requireSystem?: boolean })`. `SettingSystemField(props: { control: Control<any>; editedSystemId?: string; isEdit: boolean; disabled?: boolean })`.

- [ ] **Step 1: Write the failing tests**

```ts
it('does not require systemId by default', ...)
it('requires systemId when requireSystem is true', ...)
it('adds systemId to the dto only when present', () => {
  expect(mapForm2Dto({ ...form }, [])).not.toHaveProperty('systemId')
  expect(mapForm2Dto({ ...form, systemId: 'lobo' }, []).systemId).toBe('lobo')
})
```

```tsx
it('renders nothing when the feature is off', ...)
it('preselects the only option', ...)
it('shows the system read-only when editing', ...)
```

Mock `FieldsTable`, `AddFieldsForm`, `AddJsonData`, the copy buttons, `next/navigation`, `useSubscribeCommandStatus` and `provider`.

```tsx
it('posts systemId on create', ...)
it('does not send systemId on update', ...)
it('hides edit and delete without canWrite', ...)
it('keeps edit hidden for another tenant even with canWrite', ...)
it('disables save when no system can be chosen', ...)
it('shows the permission message on 403', ...)
it('keeps the generic message when the feature is off', ...)
```

- [ ] **Step 2: Run each file to verify failure**

- [ ] **Step 3: Implement.** Extend `settingSchemaObject` with `systemId: z.string().optional()`, adding a required refinement when `requireSystem` is true. Add `...(codeData.systemId && { systemId: codeData.systemId })` to `mapForm2Dto`. Pass `requireSystem: enabled` only on create, and disable `保存` on create when enabled and `writableSystems` is empty. Add `canWrite(editedData?.systemId, getSettingCode(editedData.sk))` to the existing conditions for `編集`, `DeleteButton`, `CopyButton` and `ListCopyButton`. Keep the caught error and use `getAccessErrorMessage(error, enabled)` as the toast description when it returns a value. Do the same in `DeleteButton`, and wrap its request in `try/catch`, because a 403 currently leaves `submitting` true.

- [ ] **Step 4: Run each file to verify they pass**

- [ ] **Step 5: Commit** with `feat(master): choose a system when creating a setting`.

### Task 4: Data form and copy page

**Files:**

- Modify: `packages/master/src/modules/edit-master-data/templates/index.tsx:344-355,588-600`, `packages/master/src/modules/edit-master-data/components/DeleteButton.tsx`, `packages/master/src/modules/edit-master-data/components/RestoreButton.tsx`, `packages/master/src/modules/edit-master-settings/templates/NewCopy.tsx:218-223,562-569`
- Test (create): `packages/master/src/modules/edit-master-data/templates/__tests__/index.test.tsx`, `packages/master/src/modules/edit-master-settings/templates/__tests__/NewCopy.test.tsx`

**Interfaces:**

- Consumes: `useMasterAccess`, `getAccessErrorMessage`, `getSettingCode`.

- [ ] **Step 1: Write the failing tests**

```tsx
it('hides save and edit without canWrite on the row owner', ...)
it('uses the setting owner when creating', ...)
it('never sends systemId for a data row', ...)
it('shows the permission message on 403', ...)
it('hides the copy action without canWrite', ...)
it('shows the copy action when the feature is off', ...)
```

- [ ] **Step 2: Run each file to verify failure**

- [ ] **Step 3: Implement.** In the data form, add `canWrite(isEdit ? resData?.systemId : currentSetting?.systemId, getSettingCode(currentSetting.sk))` to the existing `tenantCode` condition. Apply it to `DeleteButton` and `RestoreButton`, handling errors as in Task 3. In `NewCopy`, hide `コピー登録` unless `canWrite(currentSetting?.systemId, getSettingCode(params.sk))`.

- [ ] **Step 4: Run each file to verify they pass**

- [ ] **Step 5: Commit** with `feat(master): apply access to the data form and copy page`.

### Task 5: Bulk JSON import

**Files:**

- Modify: `packages/master/src/types/bulk-json-mapper.ts`, `packages/master/src/modules/master-settings/components/AddJsonData.tsx:66-80,399-405`
- Test: `packages/master/src/modules/master-settings/components/__tests__/AddJsonData.test.tsx`; create `packages/master/src/types/__tests__/bulk-json-mapper.test.ts`

**Interfaces:**

- Consumes: `getAccessErrorMessage`.
- Produces: `MappedSetting['value'].systemId?: string`, `BulkJsonItem.systemId?: string`.

- [ ] **Step 1: Write the failing tests**

```ts
it('carries systemId for settings', ...)
it('does not carry systemId for data', ...)
it('omits the key when absent', ...)
```

```tsx
it('sends systemId from a setting item', ...)
it('shows the permission message on 403', ...)
```

- [ ] **Step 2: Run each file to verify failure**

- [ ] **Step 3: Implement.** Add `systemId: { type: 'string' }` to the setting branch of the editor schema. Carry it in `mapResultToBulkItem` only for settings and only when present. Prefer `getAccessErrorMessage` for the toast description.

- [ ] **Step 4: Run each file to verify they pass**

- [ ] **Step 5: Commit** with `feat(master): accept systemId in bulk setting import`.

### Task 6: Documentation and final verification

**Files:**

- Modify: `packages/master/README.md`, `README.md`, `CHANGELOG.md`, `packages/master/CHANGELOG.md`, `packages/master/package.json`

- [ ] **Step 1: Document the `systems` prop** in both READMEs: the opt-in, the need to include `shared` if it is offered, the `GET /master-access` endpoint, and that users need read access to `sequence_setting` or the format dropdown is empty.

- [ ] **Step 2: Add changelog entries and bump `packages/master`**, following the repository's release convention.

- [ ] **Step 3: Type-check and build**

Run: `(cd packages/master && npm run lint && npm run build)`
Expected: exit 0.

- [ ] **Step 4: Re-run every test file touched by this plan**, one command per file, and report each result.

- [ ] **Step 5: Commit** with `docs(master): document the systems prop`.
