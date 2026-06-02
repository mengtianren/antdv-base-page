<template>
    <a-modal :width="modal.config?.width || 1200" v-bind="modal.config" :title="title" destroy-on-close @ok="onModalOk"
        :open="open" class="base-modal" @cancel="onModalCancel">
        <BaseForm ref="formRef" v-model:formData="formData" :options="modal.form" :disabled="modalMode === 2" />
    </a-modal>
</template>

<script setup lang="ts">
import BaseForm from "@/components/base-form/index.vue"
import { cloneDeep, isEmpty } from 'lodash-es'
import { ref, watch, computed, nextTick } from 'vue'
import { IModalProps, IModalPropsConfig, IModalFormPropsConfig } from '@/types'
import type { FormExpose } from 'ant-design-vue/es/form/Form'
import type { ModalProps } from 'ant-design-vue/es/modal'
import { buildInitialFormData } from '@/utils'
import {
    Modal as AModal,
} from 'ant-design-vue'
defineOptions({
    name: "BaseModal"
})


/**
 * 弹窗组件
 * @param options 弹窗配置项
 * @returns 弹窗组件实例
 * @description 弹窗组件用于展示弹窗表单，支持文本输入、日期选择、下拉选择等功能。
 * @param options.config 弹窗配置项
 * @param options.config.title 弹窗标题
 * @param options.config.width 弹窗宽度
 * @param options.form 弹窗表单配置项
 * @param options.form.config 弹窗表单配置项
 * @param options.form.fields 弹窗表单字段配置项
 */
const props = withDefaults(defineProps<{ options: IModalProps, open: boolean, modalMode: number, data: Record<string, any> }>(), {
    options: () => ({
        config: {
            title: "操作"
        } as IModalPropsConfig,
        form: {
            config: {
                labelCol: { span: 2 }
            },
            fields: []
        } as IModalFormPropsConfig
    }),
    data: () => ({}),
    open: false,
    modalMode: 1,
})

const modal = computed(() => props.options)


const title = computed(() => {
    let start
    switch (props.modalMode) {
        case 1:
            start = '编辑'
            break
        case 2:
            start = '查看'
            break
        case 3:
            start = '新增'
            break
        default:
            start = ''
            break
    }



    return `${start}${modal.value.config.title}`
})


const formRef = ref<FormExpose>()
const formData = ref<{ [key: string]: any }>({})

const emits = defineEmits<{
    'ok': [Record<string, any>],
    'cancel': []
}>()


const onModalOk = async () => {
    if (formRef.value) {
        try {
            await formRef.value.validateFields()
            emits('ok', formData.value)
        } catch (error) {
            console.log(error)
        }
    }



}
const onModalCancel = () => {
    if (formRef.value) {
        formRef.value.resetFields()
    }
    emits('cancel')
}
watch(() => props.open, (newVal) => {
    if (newVal) {
        formData.value = buildInitialFormData(props.options.form.fields, true)
        nextTick(() => {
            if (!isEmpty(props.data)) {
                formData.value = cloneDeep(props.data)
            }
        })
    }
})

</script>

<style scoped lang="less"></style>