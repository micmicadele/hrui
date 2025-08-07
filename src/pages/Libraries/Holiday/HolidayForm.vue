<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, toRefs } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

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

const branches = reactive({ options: [] });

const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");
  branches.options = response;
  return;
};

onMounted(async () => {
  await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Holiday Information</p>
      <div class="row">
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          label="Holiday"
          v-model="data.CalDesc"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Holiday Name is Required',
          ]"
        />

        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          type="date"
          label="Date"
          v-model="data.CalDate"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="[{ Type: 'Legal' }, { Type: 'Special' }]"
          label="Holiday Type"
          v-model="data.HolType"
          option-label="Type"
          option-value="Type"
          emit-value
          map-options
          lazy-rules
          :rules="[
            (val) =>
              (val !== null && val !== undefined && val !== '') ||
              'Holiday Type is Required',
          ]"
        />
        <q-input
          list="branches"
          id="branches"
          name="branches"
          class="col-12 q-pa-md"
          outlined
          label="Select Branch"
          v-model="data.Branch"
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

    <datalist id="branches">
      <option
        v-for="branch in branches.options"
        :key="branch.brcode"
        :value="branch.brloc"
      ></option>
    </datalist>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
