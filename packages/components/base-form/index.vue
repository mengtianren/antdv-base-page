<template>
    <a-form v-bind="form" ref="formRef" :model="formData" :disabled="disabled">
        <GcFormItem v-model:value="formData" :fields="fields" :fieldPath="[]" :disabled="disabled" />
    </a-form>
</template>

<script setup lang="ts">
import { ref, computed, } from 'vue'
import { Form as AForm } from 'ant-design-vue'
import GcFormItem from './base-item.vue'
import { omit } from 'lodash-es'


import type { IModalFormPropsConfig } from '@/types'
import type { FormExpose } from 'ant-design-vue/es/form/Form'


defineOptions({
    name: "BaseForm"
})

const formData = defineModel('formData', {
    type: Object,
    default: () => ({})
})
/**
 * @param options.config 弹窗表单配置项
 * @param options.fields 弹窗表单字段配置项
 */
const props = withDefaults(defineProps<{ options: IModalFormPropsConfig, disabled?: boolean }>(), {
    options: () => ({
        config: {
            labelCol: { span: 2 }
        },
        fields: []
    }),
    disabled: false
})

const form = computed(() => (omit(props.options, "fields") || {}))
const fields = computed(() => props.options.fields || [])
const formRef = ref<FormExpose>()
// 验证表单
const validateFields = async () => {
    if (formRef.value) {
        return formRef.value.validateFields()
    }
}
// 清除表单数据
const resetFields = () => {
    if (formRef.value) {
        formRef.value.resetFields()

    }
}
defineExpose({
    validateFields,
    resetFields
})

</script>

<style scoped lang="less"></style>