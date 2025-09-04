<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, ref, toRefs } from "vue";
import { medicalAssessment } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import { useQuasar } from "quasar";
import { useAPEStore } from "src/stores/Tasks/APE/ape-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const options = ref([]);
const $q = useQuasar();

const util_data = reactive({
  employees: [],
  employees_opt: [],
  branches: [],
  branches_opt: [],
});

const division = ref("");
const is_selected = ref(false);
const apeStore = useAPEStore();
const utilityStore = useUtilityStore();

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const getEmployeesOfBranch = async (branch) => {
  const formData = {
    branch: branch,
    year: data.value.year,
  };

  const response = await utilityStore.getEmployeeBranch(formData);
  if (response.length > 0) {
    is_selected.value = true;
  }

  util_data.employees = util_data.employees_opt = response;

  return;
};

const getBranches = async () => {
  util_data.branches = util_data.branches_opt =
    await utilityStore.getAllBranches("all");
};

const handleBranchOnchange = async (e) => {
  is_selected.value = false;
  getEmployeesOfBranch(e);
};

const filterFn = (val, update, abort, type, key) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    util_data[type + "_opt"] = util_data[type].filter(
      (v) => v[key].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const confirmAction = async (type) => {
  dialog.value.show = true;
  switch (type) {
    case "save":
      dialog.value.action = action;
      dialog.value.title = "Save New APE?";
      dialog.value.label = "Save";
      break;
    case "generate":
      dialog.value.action = generateForm;
      dialog.value.title = "Generate Form?";
      break;
  }
};

const generateForm = async () => {
  submitting.value = true;
  const formData = {
    empId: data.value.empId,
    year: data.value.year,
  };

  try {
    const print = await apeStore.printNoticeForAPE({
      EmpID: formData.empId,
      year: formData.year,
    });

    const { responseURL } = print?.request;

    if (responseURL) {
      window.open(
        responseURL,
        `NOTICE_OF_FOLLOW_UP_${formData.empId}_${formData.year}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e || "An Error Occured"}`,
      // message: `${e.response.data.message}`,
    });
  }

  submitting.value = false;
};

onMounted(async () => {
  if (data.value.action == "edit") {
    util_data.employees = util_data.employees_opt = await getDetails();
  } else {
    await getBranches();
  }
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <p class="text-subtitle2">Annual Physical Examination Details</p>
        <q-space />
        <q-btn
          :label="'Generate Form'"
          :icon="'print'"
          color="primary"
          v-if="
            data.action == `edit` &&
            data.status == 0 &&
            data.deadlineMedical != ``
          "
          @click="confirmAction('generate')"
          :loading="submitting"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            Generate APE Form
          </q-tooltip></q-btn
        >
      </div>

      <div class="row">
        <q-select
          v-if="data.action == 'save'"
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="util_data.branches_opt"
          label="Select Division"
          v-model="division"
          option-label="brloc"
          option-value="brloc"
          emit-value
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) =>
              filterFn(val, update, abort, 'branches', 'brloc')
          "
          map-options
          @update:model-value="handleBranchOnchange"
        />
        <q-select
          :readonly="is_selected == false"
          use-input
          label="Select Employee"
          outlined
          v-bind:class="data.action == 'save' ? 'col-md-6' : 'col-md-12'"
          class="col-xs-12 q-py-md q-px-md"
          :options="util_data.employees_opt"
          hide-selected
          fill-input
          v-model="data.empId"
          @filter="
            (val, update, abort) =>
              filterFn(val, update, abort, 'employees', 'wname')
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
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[
            { label: +data.year - 1, value: +data.year - 1 },
            { label: +data.year, value: +data.year },
            { label: +data.year + 1, value: +data.year + 1 },
          ]"
          label="APE Year"
          v-model="data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          label="APE Date"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          v-model="data.dateApe"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.dateApe" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="medicalAssessment"
          label="Medical Assessment"
          v-model="data.medical"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          type="textarea"
          outlined
          class="col-12 q-py-md q-px-md q-pb-md"
          label="Clinical Assessment"
          v-model="data.clinical"
        />
        <q-input
          type="textarea"
          outlined
          class="red-label col-12 q-py-md q-px-md q-pb-md"
          label="Clinical Recommendations ( Use `|` (Pipe/Vertical Bar) to separate recommendations )"
          v-model="data.clinicalRecommendations"
        >
          <template v-slot:label>
            <span>Clinical Recommendations</span>
            <span class="text-red">
              ( Use `|` (Pipe/Vertical Bar) to separate recommendations )</span
            >
          </template>
        </q-input>

        <q-input
          outlined
          label="Follow up Date"
          class="col-12 q-py-md q-px-md"
          v-model="data.dateFollowUp"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.dateFollowUp" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
        <q-select
          outlined
          class="col-12 q-py-md q-px-md"
          :options="medicalAssessment"
          label="Follow-up Medical Assessment"
          v-model="data.followUpMedical"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          type="textarea"
          outlined
          class="col-12 q-py-md q-px-md q-pb-md"
          label="Follow-up Clinical Assessment"
          v-model="data.followUpClinical"
        />
        <q-input
          type="textarea"
          outlined
          class="col-12 q-py-md q-px-md q-pb-md"
          label="Follow-up Clinical Recommendations ( Use `|` (Pipe/Vertical Bar) to separate recommendations )"
          v-model="data.followUpRecommendations"
        >
          <template v-slot:label>
            <span>Follow-up Clinical Recommendations</span>
            <span class="text-red">
              ( Use `|` (Pipe/Vertical Bar) to separate recommendations )</span
            >
          </template>
        </q-input>

        <q-input
          outlined
          label="Notice Date"
          class="col-12 q-py-md q-px-md"
          v-model="data.deadlineMedical"
          mask="date"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date v-model="data.deadlineMedical" mask="YYYY-MM-DD">
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="confirmAction('save')"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
