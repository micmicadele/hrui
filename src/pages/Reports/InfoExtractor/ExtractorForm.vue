<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import BranchSelector from "src/components/Selectors/BranchSelector.vue";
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
      <p class="text-subtitle2">Extraction Details</p>
      <p>
        <span class="text-caption text-red text-italic">Dont select a branch if you want to extract data for all
          branches</span>
      </p>
      <div class="row">
        <BranchSelector :data="data" :isRange="false" :css="'col-xs-12 col-md-4 q-pa-md'" />

        <q-select outlined fill-input class="col-xs-12 col-md-4 q-pa-md"
          :options="[{ value: 'With Salary' }, { value: 'Without Salary' }]" label="Additional Parameters"
          v-model="data.params" option-label="value" option-value="value" emit-value map-options>
        </q-select>

        <q-select outlined fill-input class="col-xs-12 col-md-4 q-pa-md"
          :options="[{ value: 'Active' }, { value: 'Inactive' }]" label="Employee Status" v-model="data.active"
          option-label="value" option-value="value" emit-value map-options>
        </q-select>
      </div>

      <div align="right">
        <q-btn :label="dialog.label" :icon="dialog.icon" color="primary" @click="showDialog" :loading="submitting" />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
