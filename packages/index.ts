// src/index.ts
import type { App } from 'vue';

import BaseSearch from '@/components/base-search/index.vue'
import BaseTable from '@/components/base-table/index.vue'
import BaseModal from '@/components/base-modal/index.vue'
import BaseForm from '@/components/base-form/index.vue'
import BasePage from '@/components/base-page/index.vue'

export { requestFn } from '@/utils/http'
export { setTablePageKey } from '@/hooks/useTable'

declare module 'vue' {
  export interface GlobalComponents {
    BaseSearch: typeof BaseSearch;
    BaseTable: typeof BaseTable;
    BaseModal: typeof BaseModal;
    BaseForm: typeof BaseForm;
    BasePage: typeof BasePage;

  }
}


// 按需导入用
const install = (app: App): App => {
  app.component('BasePage', BasePage)
  app.component('BaseForm', BaseForm)
  app.component('BaseModal', BaseModal)
  return app;
};

export { BasePage, BaseForm, BaseModal };
// 全局导入用
export default {
  install,
};
