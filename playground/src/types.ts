import type { IBaseProps } from '@/types'

export interface PageConfig {
  name: string
  config: IBaseProps
}

export const STORAGE_KEY = 'base-editor-pages'

export const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const

export const SEARCH_FIELD_TYPES = [
  { value: 'string', label: '文本输入' },
  { value: 'number', label: '数字输入' },
  { value: 'datapicker', label: '日期选择' },
  { value: 'rangepicker', label: '日期区间' },
  { value: 'select', label: '下拉选择' },
  { value: 'treeselect', label: '树形选择' },
] as const

export const FORM_FIELD_TYPES = [
  { value: 'input', label: '文本输入' },
  { value: 'textarea', label: '多行文本' },
  { value: 'number', label: '数字输入' },
  { value: 'select', label: '下拉选择' },
  { value: 'switch', label: '开关' },
  { value: 'datepicker', label: '日期选择' },
  { value: 'rangepicker', label: '日期区间' },
  { value: 'treeselect', label: '树形选择' },
  { value: 'component', label: '自定义组件' },
  { value: 'object', label: '对象' },
  { value: 'array', label: '数组' },
] as const

export const DATE_PICKER_OPTIONS = [
  { value: 'hour', label: '日期+时间' },
  { value: 'date', label: '日期' },
  { value: 'month', label: '月份' },
  { value: 'year', label: '年份' },
] as const

export const ALIGN_OPTIONS = [
  { value: 'left', label: '左对齐' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '右对齐' },
] as const

export const FIXED_OPTIONS = [
  { value: '', label: '不固定' },
  { value: 'left', label: '固定左侧' },
  { value: 'right', label: '固定右侧' },
] as const
