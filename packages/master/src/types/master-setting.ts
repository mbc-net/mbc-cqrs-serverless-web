import { SearchPropsBase } from './pagination'

export type SearchPropsMasterSetting = SearchPropsBase & {
  xTenantCode?: any
  systemId?: string
  code?: string
  name?: string
  keyword?: string
  isDeleted?: boolean
  orderBys?: string[]
}
