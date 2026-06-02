<template>
  <div class="sidebar">
    <div class="sidebar-header">
      <h3>页面列表</h3>
    </div>

    <div class="sidebar-actions">
      <a-space direction="vertical" style="width:100%">
        <a-input-search
          placeholder="新建页面名称"
          v-model:value="newPageName"
          @search="onAddPage"
          enter-button="新建"
        />
      </a-space>
    </div>

    <div class="sidebar-list">
      <div
        v-for="page in store.pages.value"
        :key="page.name"
        :class="['page-item', { active: store.selectedPageName.value === page.name }]"
        @click="store.selectPage(page.name)"
      >
        <div class="page-item-content">
          <span v-if="editingName !== page.name" class="page-name">{{ page.name }}</span>
          <a-input
            v-else
            v-model:value="editValue"
            size="small"
            @blur="onRenameConfirm(page.name)"
            @pressEnter="onRenameConfirm(page.name)"
            :ref="(el: any) => editInputRef = el"
          />
          <a-dropdown trigger="click">
            <MoreOutlined class="page-more" @click.stop />
            <template #overlay>
              <a-menu>
                <a-menu-item key="export" @click.stop="store.exportPage(page.name)">
                  <ExportOutlined /> 导出此页
                </a-menu-item>
                <a-menu-item key="rename" @click.stop="onStartRename(page.name)">
                  <EditOutlined /> 重命名
                </a-menu-item>
                <a-menu-item key="delete" danger @click.stop="onDeletePage(page.name)">
                  <DeleteOutlined /> 删除
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </div>

    <div class="sidebar-footer">
      <a-space direction="vertical" style="width:100%">
        <a-button block @click="store.exportAll()">导出 JSON</a-button>
        <a-upload
          :showUploadList="false"
          :beforeUpload="onImportFile"
          accept=".json"
        >
          <a-button block>导入 JSON</a-button>
        </a-upload>
      </a-space>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useStore } from '../store'
import { MoreOutlined, EditOutlined, DeleteOutlined, ExportOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'

const store = useStore()
const newPageName = ref('')
const editingName = ref<string | null>(null)
const editValue = ref('')
const editInputRef = ref<any>(null)

function onAddPage() {
  if (store.addPage(newPageName.value)) {
    newPageName.value = ''
    message.success('页面已创建')
  } else {
    message.warning('页面名称重复或为空')
  }
}

function onDeletePage(name: string) {
  store.deletePage(name)
  message.success('页面已删除')
}

function onStartRename(name: string) {
  editingName.value = name
  editValue.value = name
  nextTick(() => {
    editInputRef.value?.focus?.()
  })
}

function onRenameConfirm(oldName: string) {
  if (store.renamePage(oldName, editValue.value)) {
    editingName.value = null
  } else {
    message.warning('名称重复或为空')
  }
}

function onImportFile(file: File) {
  const reader = new FileReader()
  reader.onload = (e) => {
    const text = e.target?.result as string
    if (store.importFromJson(text)) {
      message.success('导入成功')
    } else {
      message.error('JSON 格式错误')
    }
  }
  reader.readAsText(file)
  return false
}
</script>

<style scoped>
.sidebar { padding: 12px; display: flex; flex-direction: column; height: 100%; }
.sidebar-header { padding: 8px 0 12px; }
.sidebar-header h3 { margin: 0; font-size: 16px; }
.sidebar-actions { margin-bottom: 12px; }
.sidebar-list { flex: 1; overflow-y: auto; }
.page-item { padding: 8px 12px; cursor: pointer; border-radius: 6px; margin-bottom: 4px; transition: background .2s; }
.page-item:hover { background: #f5f5f5; }
.page-item.active { background: #e6f4ff; }
.page-item-content { display: flex; align-items: center; justify-content: space-between; }
.page-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
.page-more { opacity: 0; cursor: pointer; flex-shrink: 0; }
.page-item:hover .page-more { opacity: 1; }
.sidebar-footer { padding-top: 12px; border-top: 1px solid #f0f0f0; }
</style>
