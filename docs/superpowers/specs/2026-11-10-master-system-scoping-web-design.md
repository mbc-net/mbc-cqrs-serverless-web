# Master Web: System Scoping and Access UI

Status: draft for owner review. Date: 2026-11-10. The owner chose ownership per master setting, so data rows always follow their setting's system.

Items marked **(author's call)** were settled by the author of this document, not by the owner. Everything else was decided with the owner.

The backend is specified in the `mbc-cqrs-serverless` repository, at `docs/superpowers/specs/2026-11-10-master-system-scoping-design.md`. The parts this package depends on are repeated under "Backend contract", so this document can be planned from on its own.

## Why

Several products (lobo, shoko, ...) share master data edited in one central service, called **the hub** here. A user of one product logs in to the hub and may:

1. Create, read, update and delete shared master data, if permitted.
2. Do the same for their own product's master data.
3. Do the same for another product's master data, if permitted.

The backend is gaining per-system rules. `packages/master` knows nothing about them today: create, import and edit actions are always offered, nothing sends a `systemId`, and failed saves show one generic message.

## Goals

1. On the hub, offer only the systems and actions the user is allowed.
2. Let the user choose which system a new setting belongs to.
3. Show and filter by system on the list screens.
4. Tell the user when they are refused for lack of permission.

## Non-goals

- Enforcing permissions in the browser. The UI only hides actions. The backend decides.
- Sending `systemId` for data rows. The backend takes it from the setting.
- Changing `systemId` after creation. The backend forbids it.
- Switching tenants. Tenant selection stays with the host application's `httpClient`.
- Removing the existing tenant conditions in the forms. The new checks are added on top.
- Merging `common` rows into the list screens. The backend offers an `includeCommon` parameter, and these screens keep today's tenant-only view **(author's call)**.

## Anti-goals

- Any change for a host application that does not opt in, including extra network requests.
- A second place where permission rules are defined.

## Backend contract

`GET /master-access`, relative to the same API base as `/master-setting/list`:

```json
{
  "enabled": true,
  "grants": [
    { "systemId": "lobo", "settingCode": "*", "read": true, "write": true },
    { "systemId": "shared", "settingCode": "*", "read": true, "write": false }
  ]
}
```

- `enabled: false` means the backend has no access rules, and the UI behaves as today.
- `systemId` and `settingCode` may be `*`. `write: true` implies read. Grants are a union.
- `shared` is the reserved system for data every product receives. A row with no `systemId` counts as `shared`.
- Setting and data rows returned by the API carry an optional `systemId`.
- `POST /master-setting`, `POST /master-setting/bulk` and `POST /master-bulk` accept an optional `systemId` on setting items.
- `GET /master-setting/list` and `GET /master-data/list` accept an optional `systemId` that narrows the result. The backend already filters by permission, and `total` is correct.
- A refused request returns HTTP 403. A `systemId` that conflicts with the existing owner returns HTTP 400.

## Backward compatibility

The feature is off unless the host passes the new `systems` prop.

| Host application and backend                         | Result                                                                                                                                                                         |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `systems` not passed                                 | Exactly as today. No request to `/master-access`. No new UI.                                                                                                                   |
| `systems` passed, backend without the endpoint (404) | Treated as `enabled: false`, as today.                                                                                                                                         |
| `systems` passed, `enabled: false`                   | As today.                                                                                                                                                                      |
| `systems` passed, `enabled: true`                    | New UI.                                                                                                                                                                        |
| Old package version, hub with a resolver registered  | Lists still work, filtered by the backend. Creating a setting sends no `systemId`, so it needs write access on `shared`. Upgrade this package before registering the resolver. |

## Access state

Add an optional prop to `AppProviders`, carried on `AppServices`:

```ts
systems?: { id: string; label: string }[]
```

It lists the systems the UI may offer, with display names, and should include `shared` if that is to be offered. It is needed because a `*` grant does not say which systems exist **(author's call)**. Passing it is also the opt-in.

Add a hook `useMasterAccess()`, fetching once per provider and returning:

```ts
{
  loading: boolean
  enabled: boolean
  canRead(systemId: string | undefined, settingCode: string): boolean
  canWrite(systemId: string | undefined, settingCode: string): boolean
  writableSystems: { id: string; label: string }[]
}
```

Rules:

- A missing `systemId` counts as `shared`.
- When not enabled, `canRead` and `canWrite` return `true`, so call sites need no branching.
- While loading, with `systems` passed, write actions are disabled.
- If the request fails for any reason, treat the feature as not enabled and log to the console **(author's call)**. The backend still enforces the rules, so the worst outcome is a button that gets refused.
- `writableSystems` is `systems` filtered to those with any write grant. A grant for one `settingCode` is enough to list the system, and the backend has the final say.

Types and constants:

- Add `systemId?: string` to `SettingDataEntity`, `DataSettingDataEntity`, the `MasterRdsEntity` type, `SearchPropsMasterSetting`, `SearchPropsMasterData`, `MappedSetting['value']` and `BulkJsonItem`.
- Add the access path to `API_URLS` in `lib/constants/url.ts`.

## Changes by screen

All paths are under `packages/master/src/modules/`. Everything below applies only when the feature is enabled.

| Screen               | Files                                                                                                       | Change                                                                                                                                                                                                                                                           |
| -------------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setting list         | `master-settings/templates/index.tsx`                                                                       | Add a system filter that sends `systemId`, and a system column. Show `新規作成` and `AddJsonData` only if `writableSystems` is not empty.                                                                                                                        |
| Data list            | `master-data/templates/index.tsx`, `master-data/components/ActionBar/AddJsonData.tsx`                       | Same filter and column. Create and import actions depend on `canWrite` for the setting being viewed.                                                                                                                                                             |
| Setting form, create | `edit-master-settings/components/SettingsForm.tsx`, `edit-master-settings/schema.ts`                        | Add a required system select from `writableSystems`, and send `systemId` in the POST body. Extend `createSettingSchema` and `mapForm2Dto`, requiring the field only when the feature is enabled. Preselect when there is exactly one option **(author's call)**. |
| Setting form, edit   | Same file                                                                                                   | Show the system read-only. `編集`, `DeleteButton`, `CopyButton` and `ListCopyButton` also require `canWrite`, on top of their existing `tenantCode` and `TENANT_SYSTEM_CODE` conditions.                                                                         |
| Data form            | `edit-master-data/templates/index.tsx`, `edit-master-data/components/DeleteButton.tsx`, `RestoreButton.tsx` | No system field. Save, delete, restore and JSON actions require `canWrite`, using the row's `systemId` when editing and the setting's `systemId` when creating.                                                                                                  |
| Copy pages           | `edit-master-settings/templates/CopyData.tsx`, `NewCopy.tsx`, `DetailCopy.tsx`                              | These are reachable by URL, so apply the same `canWrite` check and offer no copy action without it.                                                                                                                                                              |
| Bulk JSON import     | `master-settings/components/AddJsonData.tsx`, `types/bulk-json-mapper.ts`                                   | Allow an optional `systemId` on setting items in the JSON schema, and carry it through `mapResultToBulkItem`. Data items do not take one.                                                                                                                        |

**Setting code for permission checks.** On a setting it is the second segment of the key (`MASTER_SETTING#<code>`). On a data row it is `masterTypeCode`, or the first segment of the key.

**Format options.** `SettingsForm` loads `sequence_setting` data for its format dropdown. On a hub with rules, users need read access to that setting, or the dropdown is empty. The guide for hub applications should say so.

**Copy buttons.** `CopyButton` and `ListCopyButton` appear only when `user.tenantCode` equals `TENANT_SYSTEM_CODE`, which is hard-coded to `9999`. That value is unrelated to the backend's `commonTenantCode`. This work does not change it.

## Errors

`SettingsForm.onSubmit`, the data form and the delete buttons catch errors and show one generic toast. When the feature is enabled:

- HTTP 403 shows `この操作を行う権限がありません。`.
- HTTP 400 shows the server message through the existing `getErrorMessage` helper.
- Other errors keep today's messages.

When the feature is not enabled, messages do not change.

## Testing

Run one test file per command.

Must be covered:

- `useMasterAccess`: no request without `systems`; 404 and other failures mean not enabled; `*` for system and for setting code; a missing `systemId` counts as `shared`; `write` implies read.
- Setting list and form with the feature off render as today and send no `systemId`.
- Create form: options come from `writableSystems`, one option is preselected, `systemId` is in the POST body.
- Edit form: actions are hidden without `canWrite`, and the existing tenant conditions still apply.
- Filter sends `systemId` to the list endpoints.
- `mapResultToBulkItem` carries `systemId` for settings and not for data.
- 403 shows the permission message.

## Documentation and release

Document the `systems` prop in `packages/master/README.md` and the root `README.md`, add a `CHANGELOG.md` entry, and bump `packages/master`.

Release after the backend, and before a hub registers its resolver.

## Left to the builder

- Where the access state is stored inside the provider.
- The filter and column components, following the existing screens.
- Whether hidden actions are removed or disabled, screen by screen.
- The labels for the new filter, column and select, in the Japanese used elsewhere in the package.
