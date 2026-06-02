import type { toRefs } from 'vue'
import type { TableProps, TablePaginationConfig } from "ant-design-vue/es/table/Table";


export { }

/** 通用请求参数 */
export type Param = Record<string, any> | string | number | null

/** 表格行基础类型 */
export type Records = Record<string, any>

/** 分页字段映射配置 */
export interface IPageKey {
  page: string
  size: string
  records?: string
  total?: string
}

/** 分页版 - 接口请求体 */
export interface IPageRequest {
  page: Record<string, number>
  param: Param
}

export type GetPageUrl = string
/** 分页列表请求函数类型 */
export type GetPage<T = Records[]> = (params: IPageRequest) => Promise<Record<string, any>>

/** 树形/无分页列表请求函数类型 */
export type GetTree<T = Records[]> = (params: Param) => Promise<T | T[] | null>

/** 无分页/树形表格 State */
export interface ChildState<T = Records> {
  search: Record<string, any>
  tableData: T[]
  selectedRowKeys: (string | number)[]
  rowSelection: {
    checkStrictly: boolean
    onChange: (selectedRowKeys: (string | number)[]) => void
  }
}

/** 分页表格 State */
export interface TableState<T = Records> {
  search: Record<string, any>
  tableData: T[]
  selectedRowKeys: (string | number)[]
  pagination?: TablePaginationConfig
  rowSelection: {
    checkStrictly: boolean
    onChange: (selectedRowKeys: (string | number)[]) => void
  }
}

/** 分页 useTable 返回类型 */
export interface UseTablePageRes<T = Records> {
  search: ReturnType<typeof toRefs<TableState<T>>>['search']
  tableData: ReturnType<typeof toRefs<TableState<T>>>['tableData']
  selectedRowKeys: ReturnType<typeof toRefs<TableState<T>>>['selectedRowKeys']
  rowSelection: ReturnType<typeof toRefs<TableState<T>>>['rowSelection']
  pagination: TableState<T>['pagination']
  onSearch: (data?: Record<string, any>, reset?: boolean) => void
  onReset: (obj?: Record<string, any>) => void
  onSetParam: (para: Param, ...args: Param[]) => void
}

/** 树形/无分页 useTable 返回类型 */
export interface UseTableTreeRes<T = Records> {
  search: ReturnType<typeof toRefs<ChildState<T>>>['search']
  tableData: ReturnType<typeof toRefs<ChildState<T>>>['tableData']
  selectedRowKeys: ReturnType<typeof toRefs<ChildState<T>>>['selectedRowKeys']
  rowSelection: ReturnType<typeof toRefs<ChildState<T>>>['rowSelection']
  pagination: false
  onSearch: (data?: Record<string, any>) => void
  onReset: (obj?: Record<string, any>) => void
  onSetParam: (para: Param, ...args: Param[]) => void
}



export interface ITableArr { }
export interface ITableTree { }

export interface ITableAction {
  key: number
  label: string
  labelShow?: boolean
  className?: string
  config?: { key: string, value: any }
  local?: boolean
  callback?: (item: any) => void
}



export interface ITableProps<T> extends TableProps {
  init?: boolean
  initParam?: Records
  actions?: ITableAction[]
}