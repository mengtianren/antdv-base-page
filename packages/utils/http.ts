import type { IUrl, Imethod } from '@/types'


// 通用请求配置
interface RequestConfig extends IUrl {
    data?: any
    params?: any
}

type RequestFunc = (cfg: RequestConfig) => Promise<any>

// 全局请求实例
let request: RequestFunc | null = null

// 注入请求函数
export const requestFn = (f: RequestFunc | null = null): void => {
    request = f
}

/**
 * 根据 IApi 配置发起请求
 * @param url 请求url地址
 * @param method 接口标识 page /detail/ add / edit / remove
 * @param data 请求体/参数
 */
export const callApi = async <T = any>(
    url: string,
    method: Imethod,
    data?: number | string | Record<string, any>
): Promise<T> => {
    if (!request) {
        throw new Error('请先通过 requestFn 注入请求实例')
    }
    if (!url || !method) {
        throw new Error(`url 或method 不存在`)
    }
    return request({ method, url, data })
}