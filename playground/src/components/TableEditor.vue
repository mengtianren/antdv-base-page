<template>
  <div class="table-editor">
    <a-card size="small" title="表格设置" style="margin-bottom:16px">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="rowKey" :colon="false">
            <a-input v-model:value="local.rowKey" @update:value="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="边框" :colon="false">
            <a-switch v-model:checked="local.bordered" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="挂载自动请求" :colon="false">
            <a-switch v-model:checked="local.init" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="scroll.x" :colon="false">
            <a-input v-model:value="localScrollX" @update:value="updateScroll" placeholder="如: 1200 或 max-content" />
          </a-form-item>
        </a-col>
      </a-row>
      <a-row :gutter="16">
        <a-col :span="12">
          <a-form-item label="initParam (JSON)" :colon="false">
            <a-textarea v-model:value="initParamStr" @update:value="updateInitParam" placeholder='{"key":"value"}' :rows="2" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-card>

    <a-card size="small" title="表格列" style="margin-bottom:16px">
      <a-button type="dashed" block @click="addColumn" style="margin-bottom:12px">+ 添加列</a-button>
      <div v-for="(col, idx) in local.columns" :key="idx" class="field-block">
        <a-space style="float:right;margin-bottom:4px">
          <a-button size="small" @click="moveColumn(idx, -1)" :disabled="idx===0" type="text">↑</a-button>
          <a-button size="small" @click="moveColumn(idx, 1)" :disabled="idx===local.columns.length-1" type="text">↓</a-button>
          <a-button size="small" danger type="text" @click="removeColumn(idx)">删除</a-button>
        </a-space>
        <a-row :gutter="12">
          <a-col :span="6">
            <a-form-item label="dataIndex" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="col.dataIndex" @update:value="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="6">
            <a-form-item label="title" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="col.title" @update:value="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="宽度" :colon="false" style="margin-bottom:8px">
              <a-input-number v-model:value="col.width" @update:value="emitChange" size="small" :min="0" style="width:100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="对齐" :colon="false" style="margin-bottom:8px">
              <a-select v-model:value="col.align" @update:value="emitChange" size="small" :options="alignOpts" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="固定" :colon="false" style="margin-bottom:8px">
              <a-select v-model:value="col.fixed" @update:value="emitChange" size="small" :options="fixedOpts" />
            </a-form-item>
          </a-col>
        </a-row>
      </div>
      <a-empty v-if="!local.columns.length" description="暂无列配置" style="margin-top:24px" />
    </a-card>

    <a-card size="small" title="操作列按钮">
      <a-button type="dashed" block @click="addAction" style="margin-bottom:12px">+ 添加操作按钮</a-button>
      <div v-for="(act, idx) in local.actions" :key="idx" class="field-block">
        <a-space style="float:right;margin-bottom:4px">
          <a-button size="small" danger type="text" @click="removeAction(idx)">删除</a-button>
        </a-space>
        <a-row :gutter="12">
          <a-col :span="4">
            <a-form-item label="key" :colon="false" style="margin-bottom:8px">
              <a-input-number v-model:value="act.key" @update:value="emitChange" size="small" :min="0" style="width:100%" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="label" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="act.label" @update:value="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="显示文字" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="act.labelShow" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="className" :colon="false" style="margin-bottom:8px">
              <a-input v-model:value="act.className" @update:value="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="本地模式" :colon="false" style="margin-bottom:8px">
              <a-switch v-model:checked="act.local" @update:checked="emitChange" size="small" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="条件key" :colon="false" style="margin-bottom:8px">
              <a-input :value="actConfigKey(idx)" @update:value="(v: string) => updateActConfig(idx, v, actConfigVal(idx))" size="small" placeholder="字段名" />
            </a-form-item>
          </a-col>
          <a-col :span="4">
            <a-form-item label="条件value" :colon="false" style="margin-bottom:8px">
              <a-input :value="actConfigVal(idx)" @update:value="(v: any) => updateActConfig(idx, actConfigKey(idx), v)" size="small" placeholder="字段值" />
            </a-form-item>
          </a-col>
        </a-row>
      </div>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, ref, watch } from 'vue'
import type { ITableProps } from '@/types'
import { ALIGN_OPTIONS, FIXED_OPTIONS } from '../types'

const props = defineProps<{ table: ITableProps<any> }>()
const emit = defineEmits<{ 'update:table': [ITableProps<any>] }>()

const local = reactive<ITableProps<any>>(JSON.parse(JSON.stringify(props.table)))
const alignOpts = ALIGN_OPTIONS.map(o => ({ value: o.value || '', label: o.label }))
const fixedOpts = FIXED_OPTIONS.map(o => ({ value: o.value || '', label: o.label }))

const localScrollX = ref((props.table as any).scroll?.x ?? '')
const initParamStr = ref(props.table.initParam ? JSON.stringify(props.table.initParam) : '')

watch(() => props.table, (v) => {
  Object.assign(local, JSON.parse(JSON.stringify(v)))
  localScrollX.value = (v as any).scroll?.x ?? ''
  if (v.initParam && typeof v.initParam === 'object') {
    const formatted = JSON.stringify(v.initParam, null, 2)
    if (initParamStr.value) {
      try {
        const current = JSON.parse(initParamStr.value)
        if (JSON.stringify(current) !== JSON.stringify(v.initParam)) {
          initParamStr.value = formatted
        }
      } catch {
        // user is typing invalid JSON — don't overwrite
      }
    } else {
      initParamStr.value = formatted
    }
  } else if (!v.initParam && (initParamStr.value === '{}' || !initParamStr.value)) {
    initParamStr.value = ''
  }
}, { deep: true })

function emitChange() {
  emit('update:table', JSON.parse(JSON.stringify(local)))
}

function updateScroll() {
  (local as any).scroll = { x: localScrollX.value || undefined, y: (local as any).scroll?.y }
  emitChange()
}

function updateInitParam() {
  try {
    const parsed = JSON.parse(initParamStr.value || '{}')
    if (typeof parsed === 'object') {
      local.initParam = parsed
    }
  } catch {
    // invalid JSON while typing — keep existing initParam
  }
  emitChange()
}

function addColumn() {
  local.columns.push({ dataIndex: '', title: '', width: 120, align: 'center' })
  emitChange()
}

function removeColumn(idx: number) {
  local.columns.splice(idx, 1)
  emitChange()
}

function moveColumn(idx: number, dir: number) {
  const target = idx + dir
  if (target < 0 || target >= local.columns.length) return;
  [local.columns[idx], local.columns[target]] = [local.columns[target], local.columns[idx]]
  emitChange()
}

function addAction() {
  if (!local.actions) local.actions = []
  local.actions.push({ key: local.actions.length + 1, label: '', labelShow: false, className: '', local: false, config: undefined } as any)
  emitChange()
}

function removeAction(idx: number) {
  local.actions?.splice(idx, 1)
  emitChange()
}

function actConfigKey(idx: number): string {
  return local.actions?.[idx]?.config?.key ?? ''
}

function actConfigVal(idx: number): any {
  return local.actions?.[idx]?.config?.value ?? ''
}

function updateActConfig(idx: number, key: string, value: any) {
  if (local.actions?.[idx]) {
    if (key || value !== undefined) {
      (local.actions[idx] as any).config = { key, value }
    } else {
      (local.actions[idx] as any).config = undefined
    }
    emitChange()
  }
}
</script>

<style scoped>
.field-block {
  border: 1px solid #f0f0f0;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 12px;
}
</style>
