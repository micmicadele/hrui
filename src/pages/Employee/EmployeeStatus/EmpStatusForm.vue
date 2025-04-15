<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Reason"
          v-model="data.reason"
        />
        <q-input
          :readonly="data.exclude != ''"
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Include to Payroll"
          v-model="data.include"
        />
        <q-input
          :readonly="data.include != ''"
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Exclude to Payroll"
          v-model="data.exclude"
        />
        <q-input
          outlined
          type="textarea"
          class="col-12 q-pa-md"
          label="Remarks"
          v-model="data.reason"
        />
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
