<template>
  <a-layout class="editor-layout">
    <a-layout-sider width="320" class="editor-sider">
      <PageSidebar />
    </a-layout-sider>
    <a-layout-content class="editor-content">
      <template v-if="store.selectedPage.value">
        <a-page-header :title="store.selectedPage.value.name" style="padding:0 0 12px 0" />
        <a-tabs v-model:activeKey="activeTab" type="card">
          <a-tab-pane key="api" tab="API 配置">
            <ApiEditor
              :api="store.selectedPage.value.config.api"
              @update:api="updateApi"
            />
          </a-tab-pane>
          <a-tab-pane key="search" tab="搜索配置">
            <SearchEditor
              :search="store.selectedPage.value.config.search"
              @update:search="updateSearch"
            />
          </a-tab-pane>
          <a-tab-pane key="table" tab="表格配置">
            <TableEditor
              :table="store.selectedPage.value.config.table"
              @update:table="updateTable"
            />
          </a-tab-pane>
          <a-tab-pane key="modal" tab="弹窗配置">
            <ModalEditor
              :modal="store.selectedPage.value.config.modal"
              @update:modal="updateModal"
            />
          </a-tab-pane>
          <a-tab-pane key="preview" tab="预览">
            <div class="preview-tab">
              <Preview />
            </div>
          </a-tab-pane>
        </a-tabs>
      </template>
      <a-empty v-else description="请从左侧选择或新建一个页面" style="margin-top:120px" />
    </a-layout-content>
  </a-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useStore } from './store'
import PageSidebar from './components/PageSidebar.vue'
import ApiEditor from './components/ApiEditor.vue'
import SearchEditor from './components/SearchEditor.vue'
import TableEditor from './components/TableEditor.vue'
import ModalEditor from './components/ModalEditor.vue'
import Preview from './components/Preview.vue'
import type { IApi, ISearchProps, ITableProps, IModalProps } from '@/types'

const store = useStore()
const activeTab = ref('api')

function updateApi(api: IApi) {
  if (!store.selectedPageName.value) return
  store.updatePageConfig(store.selectedPageName.value, {
    ...store.selectedPage.value!.config,
    api,
  })
}

function updateSearch(search: ISearchProps) {
  if (!store.selectedPageName.value) return
  store.updatePageConfig(store.selectedPageName.value, {
    ...store.selectedPage.value!.config,
    search,
  })
}

function updateTable(table: ITableProps<any>) {
  if (!store.selectedPageName.value) return
  store.updatePageConfig(store.selectedPageName.value, {
    ...store.selectedPage.value!.config,
    table,
  })
}

function updateModal(modal: IModalProps) {
  if (!store.selectedPageName.value) return
  store.updatePageConfig(store.selectedPageName.value, {
    ...store.selectedPage.value!.config,
    modal,
  })
}
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body, #app { height: 100%; }
.editor-layout { height: 100vh; }
.editor-sider { background: #fff; border-right: 1px solid #f0f0f0; overflow-y: auto; }
.editor-content { padding: 16px 24px; overflow-y: auto; }
.preview-tab { height: calc(100vh - 120px); overflow: auto; }
</style>
