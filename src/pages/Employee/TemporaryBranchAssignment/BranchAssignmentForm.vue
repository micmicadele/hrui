<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const employee_options = ref([]);
const employees = ref([]);
const branch_options = ref([]);
const branch = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const getBranches = async () => {
  const response = await utilityStore.getAllBranches();
  return response;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();
    switch (type) {
      case "employees":
        employees.value = employee_options.value.filter(
          (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "branches":
        branch.value = branch_options.value.filter(
          (v) => v.brloc.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      default:
        break;
    }
  });
};
onMounted(async () => {
  employees.value = await getEmployees();
  employee_options.value = await employees.value;

  branch.value = await getBranches();
  branch_options.value = await branch.value;
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Details</p>
      <div class="row">
        <q-select
          v-if="data.is_editing == false"
          use-input
          label="Select Employee"
          outlined
          class="col q-py-md q-px-md"
          :options="employees"
          hide-selected
          fill-input
          v-model="data.EmpID"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'employees')
          "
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
        <q-select
          use-input
          label="Select Division"
          outlined
          class="col q-py-md q-px-md"
          :options="branch"
          hide-selected
          fill-input
          v-model="data.Division"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'branches')
          "
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>
      <div class="row">
        <q-input
          label="From"
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.From"
          mask="date"
          :rules="['date']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.From" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-input
          label="To"
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.To"
          mask="date"
          :rules="['date']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.To" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div class="row">
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Remarks"
          v-model="data.Remarks"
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
