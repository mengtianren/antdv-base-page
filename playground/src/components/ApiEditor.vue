<template>
  <div class="api-editor">
    <a-form :colon="false" layout="vertical">
      <a-row :gutter="16">
        <a-col :span="12" v-for="item in apiItems" :key="item.key">
          <a-card size="small" :title="item.title" style="margin-bottom:12px">
            <a-space direction="vertical" style="width:100%">
              <a-form-item label="Method" style="margin-bottom:8px">
                <a-select
                  :value="item.data.method"
                  @update:value="(v: string) => emitUpdate(item.key, { method: v, url: item.data.url })"
                  :options="methodOptions"
                  style="width:100%"
                />
              </a-form-item>
              <a-form-item :label="item.required ? 'URL *' : 'URL'" :validate-status="item.required && !item.data.url ? 'error' : ''" :help="item.required && !item.data.url ? '必填' : ''" style="margin-bottom:4px">
                <a-input
                  :value="item.data.url"
                  @update:value="(v: string) => emitUpdate(item.key, { method: item.data.method, url: v })"
                  :placeholder="`请输入${item.title}接口地址`"
                />
              </a-form-item>
            </a-space>
          </a-card>
        </a-col>
      </a-row>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { IApi, IUrl } from '@/types'
import { HTTP_METHODS } from '../types'

const props = defineProps<{ api: IApi }>()
const emit = defineEmits<{ 'update:api': [IApi] }>()

const methodOptions = HTTP_METHODS.map(m => ({ value: m, label: m }))

interface ApiItem {
  key: keyof IApi
  title: string
  required: boolean
  data: IUrl
}

const apiItems = computed<ApiItem[]>(() => [
  { key: 'page',   title: '分页列表', required: true,  data: props.api.page ?? { method: 'POST', url: '' } },
  { key: 'detail', title: '详情',     required: false, data: props.api.detail ?? { method: 'GET', url: '' } },
  { key: 'add',    title: '新增',     required: true,  data: props.api.add ?? { method: 'POST', url: '' } },
  { key: 'edit',   title: '编辑',     required: true,  data: props.api.edit ?? { method: 'PUT', url: '' } },
  { key: 'remove', title: '删除',     required: true,  data: props.api.remove ?? { method: 'DELETE', url: '' } },
])

function emitUpdate(key: keyof IApi, val: IUrl) {
  emit('update:api', { ...props.api, [key]: val })
}
</script>
