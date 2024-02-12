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

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Department Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          label="Department Name"
          v-model="data.DeptName"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Department is Required',
          ]"
        />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[
            { label: 'GARDENS', value: 1 },
            { label: 'CENTRAL', value: 0 },
          ]"
          label="Group"
          v-model="data.EGType"
          option-value="value"
          option-label="label"
          emit-value
          map-options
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
