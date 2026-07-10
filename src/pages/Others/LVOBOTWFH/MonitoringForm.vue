<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import LeaveForm from "./components/LeaveForm.vue";
import UTForm from "./components/UTForm.vue";
import OTForm from "./components/OTForm.vue";
import OBTForm from "./components/OBTForm.vue";
import OBLForm from "./components/OBLForm.vue";
import CRDForm from "./components/CRDForm.vue";
import WFHForm from "./components/WFHForm.vue";
import LateArrivalConsiderationForm from "./components/LateArrivalConsiderationForm.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const formComponents = {
  LV: LeaveForm,
  OT: OTForm,
  UT: UTForm,
  OBT: OBTForm,
  OBL: OBLForm,
  CRD: CRDForm,
  WFH: WFHForm,
  LTCONSIDERATION: LateArrivalConsiderationForm,
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <component :is="formComponents[data.type]" :data="data" />

      <div align="right" class="q-px-md">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="action"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
