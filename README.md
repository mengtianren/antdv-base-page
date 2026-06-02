# antdv-base-page 2.x版本与1.x差别较大

Vue 3 + Ant Design Vue 低代码 CRUD 页面组件库，通过配置即可快速生成带搜索、表格、弹窗表单的标准管理页面。

## 安装

```bash
npm install antdv-base-page
```

### peerDependencies

需要项目中已安装：

```json
{
  "vue": "^3.5.0",
  "ant-design-vue": "^4.2.4",
  "@ant-design/icons-vue": "^7.0.1",
  "lodash-es": "^4.17.0"
}
```

## 快速开始

三步接入：

```ts
// 1. 注入请求函数（main.ts）
import { requestFn } from 'antdv-base-page'
import axios from 'axios'

requestFn(async ({ method, url, data }) => {
  const res = await axios({ method, url, data })
  return res.data
})
```

```vue
<!-- 2. 定义页面配置 -->
<script setup>
const pageOptions = {
  api: {
    page:     { method: 'POST', url: '/api/user/page' },
    detail:   { method: 'GET',  url: '/api/user/detail' },
    add:      { method: 'POST', url: '/api/user/add' },
    edit:     { method: 'PUT',  url: '/api/user/edit' },
    remove:   { method: 'DELETE', url: '/api/user/remove' },
  },
  search: {
    searchOptions: [
      { type: 'string', name: 'username', label: '用户名' },
      { type: 'select', name: 'status', label: '状态', options: [
        { value: 1, label: '启用' }, { value: 0, label: '禁用' }
      ]},
    ],
    enableCreate: true,
  },
  table: {
    rowKey: 'id',
    columns: [
      { dataIndex: 'username', title: '用户名' },
      { dataIndex: 'status', title: '状态' },
    ],
  },
  modal: {
    config: { title: '用户', width: 800 },
    form: {
      fields: [
        { name: 'username', type: 'input', label: '用户名' },
        { name: 'status', type: 'switch', label: '状态' },
      ],
    },
  },
}
</script>

<template>
  <!-- 3. 渲染页面 -->
  <BasePage :options="pageOptions" :type="1" />
</template>
```

## 组件

### BasePage

核心页面组件，集成了搜索、表格、弹窗表单。

| Prop | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `options` | `IBaseProps` | — | 页面完整配置 |
| `type` | `1 \| 2` | `1` | `1`=分页表格，`2`=树形/无分页表格 |

| 插槽 | 参数 | 说明 |
|------|------|------|
| `bodyCell` | `{ column, record, text, index }` | 自定义列渲染 |
| `action` | `{ record }` | 操作列自定义按钮 |
| `actionBefore` | `{ record }` | 操作列前置按钮 |
| `actionAfter` | `{ record }` | 操作列后置按钮 |
| `button` | `{ param }` | 搜索栏额外按钮 |
| `summary` | — | 表格合计行 |

| 事件 | 参数 | 说明 |
|------|------|------|
| `@import` | `data` | 点击导入按钮 |
| `@export` | `data` | 点击导出按钮 |

| 暴露方法 | 说明 |
|----------|------|
| `onCreate()` | 打开新增弹窗 |
| `onSearchRefSearch()` | 刷新表格（保持搜索条件） |
| `onSearchSearch()` | 刷新表格并重置搜索条件 |

### BaseSearch

搜索栏组件。

| Prop | 类型 | 说明 |
|------|------|------|
| `options` | `ISearchProps` | 搜索配置 |

### BaseTable

表格组件。

| Prop | 类型 | 说明 |
|------|------|------|
| `options` | `ITableProps<any>` | 表格配置 |
| `api` | `IApi` | API 配置 |
| `type` | `1 \| 2` | 分页/树形模式 |

### BaseModal

弹窗表单组件。

| Prop | 类型 | 说明 |
|------|------|------|
| `options` | `IModalProps` | 弹窗配置 |
| `open` | `boolean` | 是否打开 |
| `modalMode` | `number` | `1`=编辑，`2`=查看，`3`=新增 |
| `data` | `Record<string, any>` | 表单初始数据 |

### BaseForm / BaseFormItem

动态表单组件，根据 `fields` 配置自动渲染。

| Prop | 类型 | 说明 |
|------|------|------|
| `options` | `IModalFormPropsConfig` | 表单配置（含 fields） |
| `disabled` | `boolean` | 是否全局禁用 |

## 类型参考

### IBaseProps

```ts
interface IBaseProps {
  api: IApi
  search: ISearchProps
  table: ITableProps
  modal: IModalProps
}
```

### IApi

```ts
interface IApi {
  page: IUrl                    // 分页列表接口
  detail?: IUrl                 // 详情接口（可选，无则用行数据填充弹窗）
  add: IUrl                     // 新增接口
  edit: IUrl                    // 编辑接口
  remove: IUrl                  // 删除接口
}

interface IUrl {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'
  url: string
}
```

### ISearchProps

```ts
interface ISearchProps {
  searchOptions: TSearchOption[]
  enableCreate?: boolean        // 显示新增按钮
  enableExport?: boolean        // 显示导出按钮
  enableImport?: boolean        // 显示导入按钮
  span?: number                 // 搜索项栅格宽度（默认 6，24 栅格）
}
```

### TSearchOption — 搜索字段类型

| 类型 | 说明 | 额外属性 |
|------|------|----------|
| `'string'` | 文本输入框 | — |
| `'number'` | 数字输入框 | — |
| `'datapicker'` | 日期选择器 | `picker: 'hour' \| 'date' \| 'month' \| 'year'` |
| `'rangepicker'` | 日期区间选择器 | `picker`, `config: { startKey, endKey }` |
| `'select'` | 下拉选择 | `options: Array<{ value, label }>` |
| `'treeselect'` | 树形选择 | `options: Array<{ value, label }>` |

### ITableProps

```ts
interface ITableProps<T> extends TableProps {
  init?: boolean                // 挂载时自动请求（默认 true）
  initParam?: Record<string, any>  // 固定初始参数
  actions?: IAction[]           // 操作列按钮
}

interface IAction {
  key: number                   // 1=编辑 2=查看 3=删除 其他=自定义
  label: string
  labelShow?: boolean           // 显示文字而非图标
  className?: string
  config?: { key: string, value: any }  // 条件显示（行数据[config.key]===config.value 时显示）
  local?: boolean               // 不使用 detail 接口
  callback?: (item: any) => void  // 自定义按钮回调
}
```

### IModalProps

```ts
interface IModalProps {
  config: IModalPropsConfig     // 继承 ant-design-vue ModalProps
  form: IModalFormPropsConfig   // 表单配置
}
```

### IModalFormItemPropsConfig — 表单字段类型

共有 11 种字段类型：

| 类型 | 说明 | config 类型 |
|------|------|-------------|
| `'input'` | 文本输入 | `InputProps` |
| `'textarea'` | 多行文本 | `TextAreaProps` |
| `'number'` | 数字输入 | `InputNumberProps` |
| `'select'` | 下拉选择 | `SelectProps` |
| `'switch'` | 开关 | `SwitchProps` |
| `'datepicker'` | 日期选择 | `DatePickerProps` |
| `'rangepicker'` | 日期区间 | `DatePickerProps` |
| `'treeselect'` | 树形选择 | `TreeSelectProps` |
| `'component'` | 自定义组件 | `Record<string, any>` + `component: Component` |
| `'object'` | 嵌套对象 | — (`fields` 子字段数组) |
| `'array'` | 动态数组 | — (`fields` 子字段数组) |

**通用字段属性**：

| 属性 | 类型 | 说明 |
|------|------|------|
| `name` | `string` | 字段名（必填） |
| `label` | `string` | 标签 |
| `type` | `TFormItemType` | 控件类型 |
| `defaultValue` | `any` | 默认值 |
| `disabled` | `boolean` | 是否禁用 |
| `span` | `number` | 栅格宽度（24 栅格，默认 24） |
| `dependsOn` | `{ path: string[], value: string }` | 条件显示 |
| `callback` | `(formData, field, oldValue, newValue) => void` | 值变化回调 |
| `watch` | `{ key: string[], callback: (value) => void }` | 监听其他字段变化 |

## Hooks

### `useTable(getDataUrl, init?, param?, pageKey?)` → `UseTablePageRes`

分页表格 Hook，`type=1` 时使用。

```ts
const { tableData, pagination, search, selectedRowKeys, rowSelection,
        onSearch, onReset, onSetParam } = useTable(
  { method: 'POST', url: '/api/list' },  // getDataUrl
  true,                                    // init: 挂载时自动请求
  { status: 1 },                           // param: 固定参数
  { page: 'page', size: 'size', records: 'records', total: 'total' }
)
```

### `useTreeTable(getDataUrl, init?, param?)` → `UseTableTreeRes`

树形/无分页表格 Hook，`type=2` 时使用。返回结构与 `useTable` 类似，但 `pagination` 固定为 `false`。

### `requestFn(f)`

注入全局请求函数。

```ts
requestFn(async ({ method, url, data }) => {
  // 返回 Promise<any>
})
```

### `setTablePageKey(key)`

全局修改分页字段映射（适配不同后端命名）。

```ts
setTablePageKey({ page: 'pageNum', size: 'pageSize', records: 'list', total: 'totalCount' })
```

## 工具函数

### `buildInitialFormData(fields, isCreate?)`

根据字段配置生成初始化表单数据，`isCreate=true` 时填充 `defaultValue`。

### `callApi(url, method, data?)`

调用已注入的请求函数，内部使用。

## 完整示例

```ts
// main.ts
import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import { requestFn } from 'antdv-base-page'
import App from './App.vue'

const app = createApp(App)
app.use(Antd)

requestFn(async ({ method, url, data }) => {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: method !== 'GET' ? JSON.stringify(data) : undefined,
  })
  return res.json()
})

app.mount('#app')
```

```vue
<!-- UserManage.vue -->
<template>
  <BasePage :options="options" :type="1">
    <template #bodyCell="{ column, record, text }">
      <template v-if="column.dataIndex === 'avatar'">
        <a-avatar :src="text" />
      </template>
    </template>
    <template #action="{ record }">
      <a-button type="link" @click="resetPwd(record)">重置密码</a-button>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { BasePage } from 'antdv-base-page'
import type { IBaseProps } from 'antdv-base-page'

const options: IBaseProps = {
  api: {
    page:   { method: 'POST', url: '/api/user/page' },
    add:    { method: 'POST', url: '/api/user' },
    edit:   { method: 'PUT',  url: '/api/user' },
    remove: { method: 'DELETE', url: '/api/user' },
  },
  search: {
    searchOptions: [
      { type: 'string', name: 'keyword', label: '关键字' },
      { type: 'select', name: 'status', label: '状态', options: [
        { value: 1, label: '启用' }, { value: 0, label: '禁用' }
      ]},
      { type: 'rangepicker', name: 'dateRange', label: '创建时间',
        picker: 'date', config: { startKey: 'startTime', endKey: 'endTime' } },
    ],
    enableCreate: true,
    enableExport: true,
  },
  table: {
    rowKey: 'id',
    bordered: true,
    columns: [
      { dataIndex: 'id', title: 'ID', width: 80 },
      { dataIndex: 'username', title: '用户名', width: 120 },
      { dataIndex: 'email', title: '邮箱', width: 200 },
      { dataIndex: 'status', title: '状态', width: 80 },
      { dataIndex: 'createTime', title: '创建时间', width: 180 },
      { dataIndex: 'action', title: '操作', width: 200, fixed: 'right' },
    ],
    actions: [
      { key: 1, label: '编辑' },
      { key: 2, label: '查看' },
      { key: 3, label: '删除' },
    ],
  },
  modal: {
    config: { title: '用户', width: 800 },
    form: {
      config: { labelCol: { span: 4 } },
      fields: [
        { name: 'username', type: 'input', label: '用户名',
          config: { maxlength: 20 } },
        { name: 'email', type: 'input', label: '邮箱' },
        { name: 'status', type: 'switch', label: '状态', defaultValue: 1 },
        { name: 'roleId', type: 'select', label: '角色',
          config: { options: [{ value: 1, label: '管理员' }, { value: 2, label: '普通用户' }] } },
      ],
    },
  },
}

const resetPwd = (record: any) => { /* ... */ }
</script>
```

## Playground 编辑器

项目内置了一个可视化配置编辑器：

```bash
npm run playground
```

左侧管理页面列表，右侧通过表单可视化编辑每个页面的 API、搜索、表格、弹窗配置，配置自动保存到浏览器 localStorage，支持 JSON 导入/导出。
