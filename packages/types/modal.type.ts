import type {Component} from 'vue'
import type { ModalProps } from 'ant-design-vue/es/modal'
import type { FormProps } from 'ant-design-vue/es/form'
import type { FormItemProps } from 'ant-design-vue/es/form/FormItem'

import type { InputProps, TextAreaProps } from 'ant-design-vue/es/input'
import type { InputNumberProps } from 'ant-design-vue/es/input-number'
import type { SelectProps } from 'ant-design-vue/es/select'
import type { SwitchProps } from 'ant-design-vue/es/switch'
import type { TreeSelectProps } from 'ant-design-vue/es/tree-select'
import type { DatePickerProps } from 'ant-design-vue/es/date-picker'

// 表单控件类型枚举
export type TFormItemType = 
  | 'input' 
  | 'textarea' 
  | 'number' 
  | 'select' 
  | 'switch' 
  | 'datepicker' 
  | 'rangepicker' 
  | 'treeselect' 
  | 'component' 
  | 'object' 
  | 'array'

// 弹窗配置（继承弹窗属性）
export interface IModalPropsConfig extends ModalProps {}

// 表单项配置：区分控件类型 + 对应组件配置
export type IModalFormItemPropsConfig = FormItemProps & (
  | { type: 'input'; config?: InputProps }
  | { type: 'textarea'; config?: TextAreaProps }
  | { type: 'number'; config?: InputNumberProps }
  | { type: 'select'; config?: SelectProps }
  | { type: 'switch'; config?: SwitchProps }
  | { type: 'datepicker'; config?: DatePickerProps }
  | { type: 'rangepicker'; config?: DatePickerProps }
  | { type: 'treeselect'; config?: TreeSelectProps }
  | { type: 'component'; component: Component; config?: Record<string, any> }
  | { type: 'object'; fields: IModalFormItemPropsConfig[] }
  | { type: 'array'; fields: IModalFormItemPropsConfig[] }
) & {
  name: string
  label?: string
  defaultValue?: any
  disabled?: boolean
  span?: number
  dependsOn?: {
    path: string[]
    value: string
  }
  callback?: (formData: Record<string, any>, field: IModalFormItemPropsConfig, oldValue?: any, newValue?: any) => void
  watch?: {
    key: string[]
    callback: (value: any) => void
  }
}

// 表单配置（继承 Form 属性，新增 fields 表单项数组）
export interface IModalFormPropsConfig extends FormProps {
  fields: IModalFormItemPropsConfig[]
}

// 整体弹窗+表单结构
export interface IModalProps {
  config: IModalPropsConfig
  form: IModalFormPropsConfig
}