<template>
  <div class="search-editor">
    <a-card size="small" title="搜索栏设置" style="margin-bottom:16px">
      <a-row :gutter="16">
        <a-col :span="6">
          <a-form-item label="栅格宽度(span)" :colon="false">
            <a-input-number v-model:value="local.span" :min="1" :max="24" @update:value="emitChange" style="width:100%" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="新增按钮" :colon="false">
            <a-switch v-model:checked="local.enableCreate" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="导入按钮" :colon="false">
            <a-switch v-model:checked="local.enableImport" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
        <a-col :span="6">
          <a-form-item label="导出按钮" :colon="false">
            <a-switch v-model:checked="local.enableExport" @update:checked="emitChange" />
          </a-form-item>
        </a-col>
      </a-row>
    </a-card>

    <a-card size="small" title="搜索字段">
      <a-button type="dashed" block @click="addField" style="margin-bottom:12px">+ 添加搜索字段</a-button>
      <div v-for="(field, idx) in local.searchOptions" :key="idx" class="field-block">
        <a-space style="float:right;margin-bottom:4px">
          <a-button size="small" @click="moveField(idx, -1)" :disabled="idx===0" type="text">↑</a-button>
          <a-button size="small" @click="moveField(idx, 1)" :disabled="idx===local.searchOptions.length-1" type="text">↓</a-button>
          <a-button size="small" danger type="text" @click="removeField(idx)">删除</a-button>
        </a-space>
        <SearchFieldEdit :field="field" @update:field="(f: any) => updateField(idx, f)" />
      </div>
      <a-empty v-if="!local.searchOptions.length" description="暂无搜索字段" style="margin-top:24px" />
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import type { ISearchProps, TSearchOption } from '@/types'
import SearchFieldEdit from './SearchFieldEdit.vue'

const props = defineProps<{ search: ISearchProps }>()
const emit = defineEmits<{ 'update:search': [ISearchProps] }>()

const local = reactive<ISearchProps>(JSON.parse(JSON.stringify(props.search)))

watch(() => props.search, (v) => {
  Object.assign(local, JSON.parse(JSON.stringify(v)))
}, { deep: true })

function emitChange() {
  emit('update:search', JSON.parse(JSON.stringify(local)))
}

function addField() {
  local.searchOptions.push({ type: 'string', name: '', label: '', span: 6 } as any)
  emitChange()
}

function removeField(idx: number) {
  local.searchOptions.splice(idx, 1)
  emitChange()
}

function moveField(idx: number, dir: number) {
  const target = idx + dir
  if (target < 0 || target >= local.searchOptions.length) return;
  [local.searchOptions[idx], local.searchOptions[target]] = [local.searchOptions[target], local.searchOptions[idx]]
  emitChange()
}

function updateField(idx: number, field: TSearchOption) {
  local.searchOptions[idx] = field as any
  emitChange()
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
