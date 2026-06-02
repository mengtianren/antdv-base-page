import { reactive, onMounted, inject, unref, toRefs } from 'vue'
import { isString, isNumber } from 'lodash-es'
import { message } from 'ant-design-vue'
import  { callApi } from '@/utils/http'
import type {
  IPageKey,
  Param,
  GetPage,
  TableState,
  UseTablePageRes,
  IPageRequest,
  Records,
  IUrl
} from '@/types'

let tableKey: IPageKey = { page: 'page', size: 'size', records: 'records', total: 'total' }

/** 全局修改分页字段名 */
export const setTablePageKey = (key: IPageKey): void => {
  tableKey.page = key.page || tableKey.page
  tableKey.size = key.size || tableKey.size
  tableKey.records = key.records || tableKey.records
  tableKey.total = key.total || tableKey.total
}

/**
 * 带分页表格 Hook
 * @param getData 列表请求函数
 * @param init 挂载是否自动请求
 * @param param 固定初始参数
 * @param pageKey 分页字段映射
 */
export const useTable = <T = Records>(
  getDataUrl: IUrl,
  init: boolean = true,
  param: Param,
  pageKey: IPageKey = tableKey
): UseTablePageRes<T> => {
  const callBack = inject('callBack', (data: any[]): void => console.log(data))

  const state = reactive<TableState<T>>({
    search: {},
    tableData: [],
    selectedRowKeys: [],
    pagination: {
      size: 'default',
      current: 1,
      pageSize: 10,
      total: 0,
      showSizeChanger: true,
      pageSizeOptions: ['10', '20', '30', '40', '50'],
      showTotal: (total) => `共${total}条数据`,
      onChange: (page, pageSize) => onTableChange(page, pageSize)
    },
    rowSelection: {
      checkStrictly: true,
      onChange: (keys) => {
        state.selectedRowKeys = keys
      }
    }
  })

  const onGetTableData = (): void => {
    const { pagination: { current = 1, pageSize: size = 10 } = {} } = state
    const paramObj: Param = isString(param) || isNumber(param) ? param : { ...param, ...state.search }

    const recordsKey = pageKey.records || 'records'
    const totalKey = pageKey.total || 'total'

    const params: IPageRequest = {
      page: {
        [pageKey.page]: current,
        [pageKey.size]: size
      },
      param: paramObj
    }

    if (!getDataUrl.url) {
      message.error('列表请求函数不存在')
      return
    }
   callApi(getDataUrl.url,getDataUrl.method,params).then((res) => {
      state.tableData = (res?.[recordsKey] ?? []) as any
      if (state.pagination) {
        state.pagination.total = Number(res?.[totalKey] ?? 0)
        state.pagination.current = current
        state.pagination.pageSize = size
      }
      callBack(unref(state.tableData))
    })
  }

  const onSearch = (data: Record<string, any> = {}, reset = true): void => {
    if (reset && state.pagination) {
      state.pagination.current = 1
      state.pagination.pageSize = 10
    }
    state.search = data
    onGetTableData()
  }

  const onReset = (obj: Record<string, any> = {}): void => {
    if (state.pagination) {
      state.pagination.current = 1
      state.pagination.pageSize = 10
    }
    state.search = { ...obj }
    onGetTableData()
  }

  const onSetParam = (para: Param, ...args: Param[]): void => {
    param = para
    onSearch(...(args as unknown as [Record<string, any>, boolean]))
  }

  const onTableChange = (page: number, pageSize: number): void => {
    if (state.pagination) {
      state.pagination.current = page
      state.pagination.pageSize = pageSize
    }
    onGetTableData()
  }

  onMounted(() => {
    if (init) onGetTableData()
  })

  return {
    ...(toRefs(state) as any),
    pagination: state.pagination,
    onSearch,
    onReset,
    onSetParam
  } as UseTablePageRes<T>
}

export default useTable