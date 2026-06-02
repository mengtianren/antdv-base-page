export * from './search.type'
export * from './table.type'
export * from './modal.type'

import type { ISearchProps } from './search.type'
import type { ITableProps } from './table.type'
import type { IModalProps } from './modal.type'

export type Imethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export interface IUrl {
    method: Imethod
    url: string
}

export interface IApi {
    page: IUrl
    detail?: IUrl
    add: IUrl
    edit: IUrl
    remove: IUrl
}




export interface IBaseProps<T = any> {
    api: IApi
    search: ISearchProps
    table: ITableProps<T>
    modal: IModalProps
}