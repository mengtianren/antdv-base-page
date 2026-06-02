<template>
  <div class="preview-wrapper">
    <a-alert
      message="预览模式"
      description="数据为 Mock 生成，仅用于预览布局效果"
      type="info"
      show-icon
      closable
      style="margin-bottom:12px"
    />
    <div class="preview-page">
      <BasePage ref="pageRef" :options="previewConfig" :type="1">
        <template #bodyCell="{ column, record, text, index }">
          <template v-if="column.dataIndex === 'index'">
            {{ index + 1 }}
          </template>
        </template>
      </BasePage>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { BasePage, requestFn } from '@/index'
import { message } from 'ant-design-vue'
import { useStore } from '../store'
import type { IBaseProps } from '@/types'

const store = useStore()

const previewConfig = computed<IBaseProps>(() => {
  const config = store.selectedPage.value?.config
  if (!config) return {} as IBaseProps

  // Add index column if missing
  const hasIndex = config.table.columns?.some(c => c.dataIndex === 'index')
  const columns = hasIndex
    ? [...(config.table.columns || [])]
    : [
        { title: '序号', dataIndex: 'index', width: 60, align: 'center' },
        ...(config.table.columns || []),
      ]

  // Add action column if there are actions defined
  const actionCols = (config.table as any)?.actions?.length > 0
    ? [...columns]
    : columns
  if (actionCols.length && (config.table as any)?.actions?.length > 0) {
    const hasAction = actionCols.some(c => c.dataIndex === 'action' || c.key === 'action')
    if (!hasAction) {
      actionCols.push({ title: '操作', dataIndex: 'action', key: 'action', width: 160, fixed: 'right' })
    }
  }

  return {
    ...config,
    table: {
      ...config.table,
      columns: actionCols,
      init: true,
    },
  } as IBaseProps
})

// Mock request function
requestFn(async ({ method, url, data }) => {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 200))

  // Page request: return mock data
  if (url.includes('page') || method === 'POST') {
    const cols = previewConfig.value.table?.columns || []
    const pageSize = data?.page?.size || 10
    const total = 25
    const mockRows = Array.from({ length: Math.min(pageSize, total) }, (_, i) => {
      const row: Record<string, any> = { id: i + 1 }
      cols.forEach(col => {
        const key = col.dataIndex || col.key
        if (!key || key === 'action' || key === 'index') return
        // Generate mock value based on column title
        const title = col.title || key
        if (key === 'status') {
          row[key] = i % 2 === 0 ? '启用' : '禁用'
        } else if (key.includes('time') || key.includes('Time') || key.includes('date')) {
          row[key] = '2024-01-' + String(15 + i).padStart(2, '0')
        } else if (key.includes('id') && key !== 'id') {
          row[key] = Math.floor(Math.random() * 100)
        } else {
          row[key] = title + '-' + (i + 1)
        }
      })
      return row
    })
    return {
      records: mockRows,
      total,
    }
  }

  // Detail request
  if (url.includes('detail')) {
    const cols = previewConfig.value.table?.columns || []
    const row: Record<string, any> = { id: 1 }
    cols.forEach(col => {
      const key = col.dataIndex || col.key
      if (!key || key === 'action' || key === 'index') return
      row[key] = 'Mock-' + (col.title || key)
    })
    return row
  }

  // Add / Edit / Remove: return success
  message.success('Mock 操作成功')
  return { success: true }
})

onMounted(() => {
  // Give BasePage time to mount and call requestFn with fresh mock data
})
</script>

<style scoped>
.preview-wrapper { height: 100%; display: flex; flex-direction: column; }
.preview-page { flex: 1; overflow: auto; }
</style>
