
// 搜索框类型
type TSearchFieldType = 'number' | 'string' | 'datapicker' | 'rangepicker' | 'select' | 'treeselect'

/**
 * 默认的选项
 */
interface ISearchBaseField {
    type: TSearchFieldType
    label: string
    span?: number
    name: string
}
/**数字输入框 */
interface ISearchNumberField extends ISearchBaseField {
    type: 'number'
}
/** 普通输入框 */
interface ISearchStringField extends ISearchBaseField {
    type: 'string'
}


export type ISearchDatePicker = 'hour' | 'date' | 'month' | 'year'
/** 日期选择框 */
export interface ISearchDataPickerField extends ISearchBaseField {
    type: 'datapicker',
    picker: ISearchDatePicker
}
/** 时间区间选择框 */
export interface ISearchRangePickerField extends ISearchBaseField {
    type: 'rangepicker',
    picker: ISearchDatePicker,
    config: { startKey: string, endKey: string }
}
/** 选择框 */
export interface ISearchSelectField extends ISearchBaseField {
    type: 'select' | 'treeselect'
    options: Array<{ value: string | number; label: string }>
}
/**
 * 搜索框可选类型
 */
export type TSearchOption = ISearchNumberField | ISearchStringField | ISearchDataPickerField | ISearchRangePickerField | ISearchSelectField




// 搜索框传值
export interface ISearchQueryParam {
    [key: string]: any
}


interface ISearchEvent {
    onSetParam: () => void
    onSearch: (type?: boolean) => void
    onReset: () => void
    onCreate: () => void
    onImport: () => void
    onExport: () => void
}



export interface ISearchProps {
    searchOptions: TSearchOption[]
    enableExport?: boolean
    enableImport?: boolean
    enableCreate?: boolean

    span?: number
}

export {}