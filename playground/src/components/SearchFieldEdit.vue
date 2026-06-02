<template>
  <div>
    <a-row :gutter="12">
      <a-col :span="6">
        <a-form-item label="类型" :colon="false" style="margin-bottom:8px">
          <a-select v-model:value="local.type" @update:value="emitChange" :options="typeOpts" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="6">
        <a-form-item label="name" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="local.name" @update:value="emitChange" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="6">
        <a-form-item label="label" :colon="false" style="margin-bottom:8px">
          <a-input v-model:value="local.label" @update:value="emitChange" size="small" />
        </a-form-item>
      </a-col>
      <a-col :span="6">
        <a-form-item label="span" :colon="false" style="margin-bottom:8px">
          <a-input-number v-model:value="local.span" @update:value="emitChange" size="small" :min="1" :max="24" style="width:100%" />
        </a-form-item>
      </a-col>
    </a-row>

    <a-row :gutter="12" v-if="local.type === 'datapicker' || local.type === 'rangepicker'">
      <a-col :span="8">
        <a-form-item label="时间粒度" :colon="false" style="margin-bottom:8px">
          <a-select v-model:value="(local as any).picker" @update:value="emitChange" :options="pickerOpts" size="small" />
        </a-form-item>
      </a-col>
    </a-row>

    <div v-if="local.type === 'rangepicker'">
      <a-row :gutter="12">
        <a-col :span="8">
          <a-form-item label="起始字段名" :colon="false" style="margin-bottom:8px">
            <a-input v-model:value="rangeConfig.startKey" @update:value="updateRangeConfig" size="small" placeholder="startKey" />
          </a-form-item>
        </a-col>
        <a-col :span="8">
          <a-form-item label="结束字段名" :colon="false" style="margin-bottom:8px">
            <a-input v-model:value="rangeConfig.endKey" @update:value="updateRangeConfig" size="small" placeholder="endKey" />
          </a-form-item>
        </a-col>
      </a-row>
    </div>

    <div v-if="local.type === 'select' || local.type === 'treeselect'">
      <a-form-item label="选项列表" :colon="false" style="margin-bottom:8px">
        <div v-for="(opt, oi) in selectOptions" :key="oi" style="margin-bottom:4px">
          <a-space>
            <a-input v-model:value="opt.value" @update:value="updateSelectOptions" size="small" placeholder="value" style="width:120px" />
            <a-input v-model:value="opt.label" @update:value="updateSelectOptions" size="small" placeholder="label" style="width:120px" />
            <a-button size="small" danger type="text" @click="removeSelectOption(oi)">×</a-button>
          </a-space>
        </div>
        <a-button size="small" type="link" @click="addSelectOption">+ 添加选项</a-button>
      </a-form-item>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import type { TSearchOption } from '@/types'
import { SEARCH_FIELD_TYPES, DATE_PICKER_OPTIONS } from '../types'

const props = defineProps<{ field: TSearchOption }>()
const emit = defineEmits<{ 'update:field': [TSearchOption] }>()

const local = reactive<any>(JSON.parse(JSON.stringify(props.field)))
const typeOpts = SEARCH_FIELD_TYPES.map(t => ({ value: t.value, label: t.label }))
const pickerOpts = DATE_PICKER_OPTIONS.map(o => ({ value: o.value, label: o.label }))

const rangeConfig = reactive({
  startKey: (props.field as any)?.config?.startKey ?? '',
  endKey: (props.field as any)?.config?.endKey ?? '',
})

const selectOptions = reactive<Array<{ value: string | number; label: string }>>(
  (props.field as any)?.options ? JSON.parse(JSON.stringify((props.field as any).options)) : []
)

watch(() => props.field, (v) => {
  Object.assign(local, JSON.parse(JSON.stringify(v)))
  rangeConfig.startKey = (v as any)?.config?.startKey ?? ''
  rangeConfig.endKey = (v as any)?.config?.endKey ?? ''
  selectOptions.length = 0
  if ((v as any)?.options) {
    selectOptions.push(...JSON.parse(JSON.stringify((v as any).options)))
  }
}, { deep: true })

function emitChange() {
  const result = { ...local }
  if (local.type === 'rangepicker') {
    ;(result as any).config = { ...rangeConfig }
  }
  if (local.type === 'select' || local.type === 'treeselect') {
    ;(result as any).options = [...selectOptions]
  }
  emit('update:field', result as TSearchOption)
}

function updateRangeConfig() {
  emitChange()
}

function addSelectOption() {
  selectOptions.push({ value: '', label: '' })
  emitChange()
}

function removeSelectOption(idx: number) {
  selectOptions.splice(idx, 1)
  emitChange()
}

function updateSelectOptions() {
  emitChange()
}
</script>
