<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { useCFDStore } from "src/stores/Tasks/CFD/cfd-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const options = ref([]);
const cfdStore = useCFDStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getEmployees = async () => {
  const response = await cfdStore.getCFMembers();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = await getEmployees();
  options.value = employees.value;
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Request Details</p>
      <div class="row">
        <q-select
          :readonly="data.is_hr == 0 ? true : false"
          use-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          label="Employee"
          v-model="data.empId"
          @filter="filterFn"
          option-label="wname"
          option-value="EmpID"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-input
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          type="date"
          label="Effectivity Date"
          v-model="data.effectivityDate"
          lazy-rules
          :rules="[(val) => (val && val.length > 0) || 'Date is Required']"
        />

        <q-input
          outlined
          type="textarea"
          class="col-12 q-py-md q-px-md q-pb-md"
          label="Reason"
          v-model="data.reason"
        />
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
