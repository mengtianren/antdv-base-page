import { reactive, onMounted, toRefs, inject, unref } from 'vue'
import { isArray, isString, isNumber } from 'lodash-es'
import { callApi } from '@/utils/http'
import type {
  Param,
  GetTree,
  ChildState,
  UseTableTreeRes,
  Records,
  IUrl
} from '@/types'

/**
 * 树形/无分页表格 Hook
 * @param getData 列表/树形接口函数
 * @param init 挂载是否自动请求
 * @param param 初始固定参数
 */
export const useTable = <T = Records>(
  getDataUrl: IUrl,
  init = true,
  param: Param = null
): UseTableTreeRes<T> => {
  const callBack = inject('callBack', (data: any[]): void => console.log(data))

  const state = reactive<ChildState<T>>({
    search: {},
    tableData: [],
    selectedRowKeys: [],
    rowSelection: {
      checkStrictly: true,
      onChange: (keys: Array<string | number>) => {
        state.selectedRowKeys = keys
      }
    }
  })

  const onGetTableData = (): void => {
    const params: Param = isString(param) || isNumber(param) ? param : { ...param, ...state.search }

    if (!getDataUrl.url) return
    const { url, method } = getDataUrl
    callApi(url, method, params).then((res) => {
      if (!res) {
        state.tableData = [] as any
      } else if (isArray(res)) {
        state.tableData = res as any
      } else {
        state.tableData = [res] as any
      }
      callBack(unref(state.tableData))
    })
  }

  const onSearch = (data: Record<string, any> = {}): void => {
    state.search = data
    onGetTableData()
  }

  const onReset = (obj: Record<string, any> = {}): void => {
    state.search = { ...obj }
    onGetTableData()
  }

  const onSetParam = (para: Param, ...args: Param[]): void => {
    param = para
    onSearch(...(args as unknown as [Record<string, any>]))
  }

  onMounted(() => {
    if (init) onGetTableData()
  })

  return {
    ...(toRefs(state) as any),
    onSearch,
    onReset,
    onSetParam,
    pagination: false
  } as UseTableTreeRes<T>
}

export default useTable