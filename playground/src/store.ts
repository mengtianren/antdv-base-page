import { ref, watchEffect, computed } from 'vue'
import type { PageConfig } from './types'
import { STORAGE_KEY } from './types'
import type { IBaseProps } from '@/types'

const pages = ref<PageConfig[]>([])
const selectedPageName = ref<string | null>(null)

function load(): void {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      pages.value = JSON.parse(raw)
    }
  } catch {
    pages.value = []
  }
}

function save(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pages.value))
}

let initialLoad = true
watchEffect(() => {
  if (!initialLoad) {
    save()
  }
})

function addPage(name: string): boolean {
  if (!name.trim()) return false
  if (pages.value.some((p) => p.name === name.trim())) return false
  pages.value.push({
    name: name.trim(),
    config: getDefaultConfig(),
  })
  initialLoad = false
  selectedPageName.value = name.trim()
  return true
}

function deletePage(name: string): void {
  pages.value = pages.value.filter((p) => p.name !== name)
  if (selectedPageName.value === name) {
    selectedPageName.value = pages.value[0]?.name ?? null
  }
}

function renamePage(oldName: string, newName: string): boolean {
  if (!newName.trim()) return false
  if (oldName === newName.trim()) return true
  if (pages.value.some((p) => p.name === newName.trim())) return false
  const page = pages.value.find((p) => p.name === oldName)
  if (page) {
    page.name = newName.trim()
    if (selectedPageName.value === oldName) {
      selectedPageName.value = newName.trim()
    }
  }
  return true
}

function getPage(name: string): PageConfig | undefined {
  return pages.value.find((p) => p.name === name)
}

const selectedPage = computed<PageConfig | undefined>(() => {
  if (!selectedPageName.value) {
    if (pages.value.length > 0 && !selectedPageName.value) {
      selectedPageName.value = pages.value[0].name
    }
    return pages.value[0]
  }
  return getPage(selectedPageName.value)
})

function updatePageConfig(name: string, config: IBaseProps): void {
  const page = pages.value.find((p) => p.name === name)
  if (page) {
    page.config = config
  }
}

function selectPage(name: string | null): void {
  selectedPageName.value = name
}

function isIdent(key: string): boolean {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
}

function toJSLiteral(val: any, depth: number): string {
  const pad = '  '.repeat(depth)
  const padIn = '  '.repeat(depth + 1)

  if (val === null || val === undefined) return 'null'
  if (typeof val === 'boolean') return String(val)
  if (typeof val === 'number') return String(val)
  if (typeof val === 'string') {
    // if string looks like a JS code snippet, output it raw
    if (val.startsWith('__JS__')) return val.slice(6)
    return JSON.stringify(val)
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]'
    const items = val.map((v) => `${padIn}${toJSLiteral(v, depth + 1)}`)
    return `[\n${items.join(',\n')}\n${pad}]`
  }
  if (typeof val === 'object') {
    const keys = Object.keys(val)
    if (keys.length === 0) return '{}'
    const entries = keys.map((k) => {
      const key = isIdent(k) ? k : JSON.stringify(k)
      return `${padIn}${key}: ${toJSLiteral(val[k], depth + 1)}`
    })
    return `{\n${entries.join(',\n')}\n${pad}}`
  }
  // function placeholder
  if (typeof val === 'function') {
    return val.toString()
  }
  return JSON.stringify(val)
}

function prepareForExport(obj: any): any {
  if (obj === null || obj === undefined) return obj
  if (typeof obj !== 'object') return obj
  if (Array.isArray(obj)) return obj.map(prepareForExport)

  const result: Record<string, any> = {}
  for (const key of Object.keys(obj)) {
    const val = obj[key]
    // component field in form items: convert string name to JS identifier
    if (key === 'component' && typeof val === 'string' && val.trim()) {
      result[key] = `__JS__${val.trim()}`
    } else if (key === 'customRender' && typeof val === 'string' && val.trim()) {
      // customRender in columns: convert string to JS function expression
      result[key] = `__JS__${val.trim()}`
    } else if (typeof val === 'object' && val !== null) {
      result[key] = prepareForExport(val)
    } else {
      result[key] = val
    }
  }
  // Remove editor-only metadata fields that don't belong in the output config
  delete result.callbackDesc
  if (result.watch && typeof result.watch === 'object') {
    delete result.watch.callbackDesc
  }
  return result
}

function collectApiUrls(obj: any, urls: Set<string>): void {
  if (!obj || typeof obj !== 'object') return
  for (const [key, val] of Object.entries(obj)) {
    if (key === 'url' && typeof val === 'string' && val.startsWith('/')) {
      urls.add(val)
    }
    if (typeof val === 'object') collectApiUrls(val, urls)
  }
}

function generatePageSource(config: Record<string, any>, pageName: string): string {
  const apiUrls = new Set<string>()
  collectApiUrls(config, apiUrls)

  const importComment = apiUrls.size > 0
    ? Array.from(apiUrls).map((u) => {
        const parts = u.substring(1).split('/')
        const funcName = parts[parts.length - 1]
        const apiPath = u.substring(1).split('/').slice(0, -1).join('/')
        return '// import { ' + funcName + " } from '@/api/" + apiPath + "'"
      }).join('\n')
    : '// import {  } from ' + "'@/api/...'"

  const cleaned = prepareForExport(config)
  const body = toJSLiteral(cleaned, 2)

  return `${importComment}
export const useData = () => {
  const pageOptions = computed(() => {
    return ${body}
  })
  return { pageOptions }
}
`
}

function exportPage(name: string): void {
  const page = pages.value.find((p) => p.name === name)
  if (!page) return
  const source = generatePageSource(page.config, name)
  const blob = new Blob([source], { type: 'application/javascript' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${name}.js`
  a.click()
  URL.revokeObjectURL(url)
}

function exportAll(): void {
  const json = JSON.stringify(pages.value, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'base-page-configs.json'
  a.click()
  URL.revokeObjectURL(url)
}

function importFromJson(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr)
    if (!Array.isArray(data)) return false
    pages.value = data
    initialLoad = false
    selectedPageName.value = pages.value[0]?.name ?? null
    return true
  } catch {
    return false
  }
}

function getDefaultConfig(): IBaseProps {
  return {
    api: {
      page: { method: 'POST', url: '' },
      detail: { method: 'GET', url: '' },
      add: { method: 'POST', url: '' },
      edit: { method: 'PUT', url: '' },
      remove: { method: 'DELETE', url: '' },
    },
    search: {
      searchOptions: [],
      enableCreate: true,
      enableExport: false,
      enableImport: false,
      span: 6,
    },
    table: {
      rowKey: 'id',
      bordered: true,
      init: true,
      columns: [],
      actions: [],
    },
    modal: {
      config: { title: '操作', width: 800 },
      form: {
        config: { labelCol: { span: 4 } },
        fields: [],
      },
    },
  }
}

load()

export function useStore() {
  return {
    pages,
    selectedPageName,
    selectedPage,
    addPage,
    deletePage,
    renamePage,
    updatePageConfig,
    selectPage,
    exportPage,
    exportAll,
    importFromJson,
  }
}
