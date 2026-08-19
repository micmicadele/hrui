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
      <p class="text-subtitle2">ILO, Accident Types Profiling</p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          :options="[
            { type: 'Occupational Accident/Injury', value: 0 },
            { type: 'Accident Types', value: 0 },
          ]"
          label="Type"
          v-model="data.type"
          option-label="type"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Code"
          v-model="data.code"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Code is Required']"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Description"
          v-model="data.accident_type"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Description must be defined',
          ]"
        />
      </div>
      <div class="row">
        <q-input
          type="textarea"
          outlined
          class="col-12 q-pa-md"
          label="Remarks"
          v-model="data.remarks"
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
