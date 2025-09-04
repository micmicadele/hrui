<script setup>
import CardContainer from "../CardContainer.vue";
import { toRefs, onMounted, ref } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { medicalAssessment } from "src/pages/Tasks/APE/constants/options";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);

const branches = ref([]);
const options = ref([]);
const employees = ref([]);

const utilityStore = useUtilityStore();

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};
const getBranches = async () => {
  const response = await utilityStore.getAllBranches("all");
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
  branches.value = await getBranches();
  options.value = await getEmployees();
  employees.value = await getEmployees();
});

const groupOptions = [
  {
    label: "All",
    value: "ALL",
  },
  {
    label: "Individual",
    value: "Individual",
  },
  {
    label: "By Division",
    value: "Division",
  },
  {
    label: "By Class",
    value: "Class",
  },
  {
    label: "Division and Class",
    value: "DivClass",
  },
  {
    label: "Not Encoded",
    value: "NotEncoded",
  },
  {
    label: "Due for Follow Up",
    value: "FollowUp",
  },
];
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show" persistent>
    <CardContainer>
      <div class="row">
        <q-card-section class="row items-center">
          <q-avatar :icon="dialog.icon" text-color="black" />
          <span class="q-ml-sm">{{ dialog.title }}</span>
        </q-card-section>
        <div class="col-12 text-center q-pa-lg">
          <q-option-group
            v-model="dialog.data.type"
            :options="groupOptions"
            color="primary"
            inline
          />
        </div>
        <q-select
          v-if="dialog.data.type == 'Class' || dialog.data.type == 'DivClass'"
          outlined
          class="col-12 q-py-md q-px-md"
          :options="medicalAssessment"
          label="Medical Assessment"
          v-model="dialog.data.class"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          v-if="
            dialog.data.type == 'Division' || dialog.data.type == 'DivClass'
          "
          outlined
          class="col-12 q-py-md q-px-md"
          :options="branches"
          label="Select Division"
          v-model="dialog.data.division"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />
        <q-select
          v-if="dialog.data.type == 'Individual'"
          use-input
          outlined
          class="col-12 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          label="Select Employee"
          v-model="dialog.data.empId"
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
        <!-- Year -->
        <q-select
          v-if="dialog.data.type != 'ALL'"
          outlined
          class="col-12 col-md-6 q-py-md q-px-md"
          :options="[
            {
              label: +dialog.data.yearFrom - 1,
              value: +dialog.data.yearFrom - 1,
            },
            { label: +dialog.data.yearFrom, value: +dialog.data.yearFrom },
            {
              label: +dialog.data.yearFrom + 1,
              value: +dialog.data.yearFrom + 1,
            },
          ]"
          label="Year From"
          v-model="dialog.data.yearFrom"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          v-if="dialog.data.type != 'ALL'"
          outlined
          class="col-12 col-md-6 q-py-md q-px-md"
          :options="[
            { label: +dialog.data.yearTo - 1, value: +dialog.data.yearTo - 1 },
            { label: +dialog.data.yearTo, value: +dialog.data.yearTo },
            { label: +dialog.data.yearTo + 1, value: +dialog.data.yearTo + 1 },
          ]"
          label="Year To"
          v-model="dialog.data.yearTo"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <div class="col-12">
          <q-card-actions align="right">
            <q-btn
              dense
              flat
              label="No"
              color="red"
              v-close-popup
              @click="() => (dialog.show = !dialog.show)"
            />
            <q-btn
              dense
              flat
              label="Generate"
              color="primary"
              @click="dialog.action"
              v-close-popup
            />
          </q-card-actions>
        </div>
      </div>
    </CardContainer>
  </q-dialog>
</template>
