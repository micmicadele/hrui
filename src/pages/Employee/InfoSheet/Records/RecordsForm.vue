<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, toRefs } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import EmployeeSelector from "src/components/Selectors/EmployeeSelector.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const option = reactive({
  branches: [],
  branches_options: [],
  department: [],
  department_options: [],
  position: [],
  position_options: [],
});

const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDetails = async () => {
  const response = await utilityStore.getAllBranches("all");
  return response;
};

const filterFn = (val, update, abort, type) => {
  var key = "";

  switch (type) {
    case "branches":
      key = "brloc";
      break;
    case "department":
      key = "DeptName";
      break;

    case "position":
      key = "Positn";
      break;
  }

  update(() => {
    const needle = val.toLocaleLowerCase();

    option[type + "_options"] = option[type].filter(
      (v) => v[key].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <EmployeeSelector
          :readonly="true"
          :data="data"
          :css="'col-xs-12 col-md-4'"
          :customLabel="'Employee'"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Company"
          v-model="data.CoName"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Division"
          v-model="data.division"
          use-input
          :options="option.branches"
          hide-selected
          fill-input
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
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Department"
          v-model="data.Department"
          use-input
          :options="option.department"
          hide-selected
          fill-input
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'department')
          "
          option-label="DeptName"
          option-value="DeptName"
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
          outlined
          class="col-xs-12 col-md-4 q-pa-md"
          label="Position"
          v-model="data.Positn"
          use-input
          :options="option.position"
          hide-selected
          fill-input
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'position')
          "
          option-label="Positn"
          option-value="Positn"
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
          label="Date"
          class="col-xs-12 col-md-4 q-pa-md"
          v-model="data.dFrom"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.dFrom">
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
          class="col-xs-12 col-md-6 q-pa-md"
          label="Salary"
          type="number"
          step="any"
          v-model="data.Salary"
        />
        <q-input
          outlined
          class="col-xs-12 col-md-6 q-pa-md"
          label="Status"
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
