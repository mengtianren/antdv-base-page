<template>
  <div class="base-page">
    <BaseSearch :options="BaseSearchOptions" :ref="el => BaseSearchRef = el" @search="onBaseSearchSearch"
      @reset="onBaseSearchReset" @create="onBaseSearchCreate" @import="onBaseSearchImport" @export="onBaseSearchExport">
      <template #button="{ param }">
        <slot name="button" :param="param"></slot>
      </template>
    </BaseSearch>
    <BaseTable :type="type" :api="BaseApi" :options="BaseTableOptions" :ref="el => BaseTableRef = el">
      <template #bodyCell="{ column, record, text, index }">
        <slot name="bodyCell" :column="column" :record="record" :text="text" :index="index"></slot>
        <template v-if="column.dataIndex === 'action'">
          <a-space>
            <slot name="actionBefore" :record="record"></slot>
            <template v-for="(item, i) in tableActions" :key="i">
              <a v-if="(!isEmpty(item.config) && record[item.config?.key] === item?.config?.value) || isEmpty(item.config)"
                :title="item.label" :class="['base-table-button', item.key === 3 && 'error', item.className]"
                @click="onActionClick(item, record)">
                <template v-if="!item.labelShow">
                  <EditOutlined v-if="item.key === 1" />
                  <FileSearchOutlined v-else-if="item.key === 2" />
                  <DeleteOutlined v-else-if="item.key === 3" />
                </template>
                <template v-if="item.labelShow">
                  {{ item.label }}
                </template>
              </a>
            </template>
            <slot name="action" :record="record"></slot>
            <slot name="actionAfter" :record="record"></slot>
          </a-space>
        </template>
      </template>
    </BaseTable>
    <template v-if="!isEmpty(modal) && !modalHide">
      <BaseModal :open="modalMode !== 0" :modalMode="modalMode" :options="modalOptions" :data="modalData"
        @ok="onModalOk" @cancel="onModalCancel" />
    </template>
  </div>
</template>

<script setup lang="ts">
import BaseSearch from '@/components/base-search/index.vue'
import BaseTable from '@/components/base-table/index.vue'
import BaseModal from '@/components/base-modal/index.vue'
import type { IBaseProps, IModalProps, IApi, ITableAction } from '@/types'
import { ref, computed, nextTick } from 'vue'
import { cloneDeep, isEmpty } from 'lodash-es'
import { message, Modal as AModal, Space as ASpace } from 'ant-design-vue'
import { EditOutlined, FileSearchOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { buildInitialFormData } from '@/utils'
import { callApi } from '@/utils/http'

defineOptions({
  name: "BaseTablePage"
})

const props = withDefaults(defineProps<{ options: IBaseProps, type: 1 | 2 }>(), {
  options: () => ({}) as IBaseProps,
  type: 1
})

const emits = defineEmits(["import", "export"])

const BaseSearchRef = ref()
const BaseTableRef = ref()
const BaseApi = computed(() => props.options.api)
const BaseSearchOptions = computed(() => props.options.search)
const BaseTableOptions = computed(() => props.options.table)



const tableActions = computed<ITableAction[]>(() => (props.options.table as any)?.actions || [])
const modalMode = ref(0)

const modalData = ref<Record<string, any>>({})

const modal = computed(() => props.options.modal)
const modalHide = computed(() => !!(modal.value as any)?.hide)

const modalOptions = computed<IModalProps>(() => {
  const base = props.options.modal
  const config = base?.config ? { ...base.config } : {}
  if (modalMode.value === 2) {
    config.footer = null
  }
  return { ...base, config } as IModalProps
})



const onBaseSearchSearch = (data: any) => {
  if (BaseTableRef.value) {
    BaseTableRef.value?.onSearch(data)
  }
}

const onBaseSearchReset = () => {
  if (BaseTableRef.value) {
    BaseTableRef.value?.onReset()
  }
}

const onBaseSearchCreate = () => {
  onCreate()
}

const onBaseSearchImport = (data: unknown) => {
  emits('import', data)
}

const onBaseSearchExport = (data: unknown) => {
  emits('export', data)
}

const onBaseTableSearch = (type = true) => {
  if (BaseSearchRef.value) {
    BaseSearchRef.value?.onSearch(type)
  }
}

const getInitData = () => {
  const modalOpts = props.options.modal as any
  if (!isEmpty(modalOpts?.initParam)) {
    return cloneDeep(modalOpts.initParam)
  }
  return {}
}

const onCreate = () => {
  modalData.value = { ...buildInitialFormData(props.options.modal?.form?.fields || [], true), ...getInitData() }
  nextTick(() => {
    modalMode.value = 3

  })
}

const onGetDetail = async (type: 1 | 2, local: boolean, item: Record<string, any>) => {

  if (local || !BaseApi.value.detail) {

    modalData.value = { ...buildInitialFormData(props.options.modal?.form?.fields || []), ...cloneDeep(item), ...getInitData() }
    nextTick(() => {
      modalMode.value = type
    })
    return
  }
  try {
    const { detail: { url, method } } = BaseApi.value
    const res = await callApi(url, method, item)

    modalData.value = { ...buildInitialFormData(props.options.modal?.form?.fields || []), ...res, ...getInitData() }
    nextTick(() => {
      modalMode.value = type
    })
  } catch (error) {
    console.log(error)
  }
}

const onActionClick = (config: ITableAction, item: Record<string, any>) => {
  const { key, local = false } = config
  const callback = 'callback' in config ? config.callback : null

  switch (key) {
    case 1:
      onGetDetail(1, local, item)
      break
    case 2:
      onGetDetail(2, local, item)
      break
    case 3:
      AModal.confirm({
        title: '确定删除吗？',
        content: '删除后不可恢复',
        onOk: async () => {
          if (BaseApi.value.remove) {
            const { remove: { url, method } } = BaseApi.value
            await callApi(url, method, item)
          }
          message.success('删除成功')
          onBaseTableSearch()
        },
      })
      break
    default:
      if (callback && typeof callback === 'function') {
        callback(item)
      }
      break
  }
}

const onModalOk = async (formData: Record<string, any>) => {
  if (modalMode.value === 1 && BaseApi.value.edit) {
    const { edit: { url, method } } = BaseApi.value
    await callApi(url, method, formData)
  } else if (modalMode.value === 3 && BaseApi.value.add) {
    const { add: { url, method } } = BaseApi.value
    await callApi(url, method, formData)
  }
  modalMode.value = 0
  onBaseTableSearch()
  message.success('操作成功')

}

const onModalCancel = () => {
  modalMode.value = 0
}

defineExpose({
  onCreate,
  onSearchRefSearch: onBaseTableSearch,
  onSearchSearch: onBaseSearchSearch,
})
</script>
