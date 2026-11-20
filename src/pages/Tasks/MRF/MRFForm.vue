<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, reactive, toRefs, watch } from "vue";
import {
  natureOfEmploymentChoices,
  purposeChoices,
  genderChoices,
  levelOfEmploymentChoices,
} from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import JDPopUp from "./components/JDPopUp.vue";
import JDAddPopup from "./components/JDAddPopup.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const options = reactive({
  emp: { main: [], dup: [] },
  branch: { main: [], dup: [] },
  dept: { main: [], dup: [] },
  pos: { main: [], dup: [] },
  exec: { main: [], dup: [] },
});

const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.title =
    "Before you proceed, have you reviewed the job description for this position? Please make sure you double checked the role requirements and responsibilities before submitting.";
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDetails = async () => {
  const emp = await utilityStore.getActiveEmployees();
  options["emp"].dup = options["emp"].main = emp;

  const br = await utilityStore.getAllBranches("all");
  options["branch"].dup = options["branch"].main = br;

  const dept = await utilityStore.getDepartments();
  options["dept"].dup = options["dept"].main = dept;

  const pos = await utilityStore.getPositions();
  options["pos"].dup = options["pos"].main = pos;

  const exec = await utilityStore.getExecutives();
  options["exec"].dup = options["exec"].main = exec;
};

const filterFn = (val, update, abort, type, key) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options[type].main = options[type].dup.filter(
      (v) => v[key].toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

watch(
  () => data.value.department,
  (newVal, oldVal) => {
    switch (newVal) {
      case "Finance":
        data.value.chkby = "TIMBOL, MARVIN CRUZ";
        break;
      case "MIS":
        data.value.chkby = "COBEROS, GEOFFREY CALDINO";
        break;
      case "Purchasing":
        data.value.chkby = "CONTI, LILIA CABRERA";
        break;
      case "HRMD":
        data.value.chkby = "MOJICA, EVAN ROJALES";
        break;
      case "Legal":
        data.value.chkby = "OCO, ALEXIS SAN ROQUE";
        break;
      case "Marketing":
        data.value.chkby = "RIVERA, JOSE ANTONIO VICENCIO";
        break;
      case "Operations":
        data.value.chkby = "SAYCO, NIÑ0 SORIANO";
        break;
      case "Engineering and Park Operations":
        data.value.chkby = "SAYCO, NIÑO SORIANO";
        break;
    }
  }
);

watch(
  () => data.value.branch,
  (newVal, oldVal) => {
    switch (newVal) {
      case "KIA - Batangas":
        data.value.recapp = "RIVERA, JOSE ANTONIO VICENCIO";
        data.value.approveby = "RODRIN, NUMERIANO BOBADILLA";
        break;
      default:
        data.value.recapp = "CABANGON, DANNICA NICOLE A.";
        data.value.approveby = "RODRIN, NUMERIANO BOBADILLA";
        break;
    }
  }
);

const jdDialogDetails = reactive({
  show: false,
  data: {},
  title: "Job Description",
  icon: "info",
  label: "Close",
});

const jdModifyDialog = reactive({
  show: false,
  data: {
    PosID: "",
    Positn: "",
    Division: "",
  },
  title: "Modification of Job Description",
  icon: "info",
  label: "Close",
});

const handlePositionChange = async (e) => {
  const selectedPosition = options["pos"].dup.find((pos) => pos.Positn === e);

  if (selectedPosition) {
    try {
      const response = await utilityStore.getJobDescription(
        selectedPosition.PosID
      );
      //add data to dialog
      jdDialogDetails.data = response.data;
      data.value.PosID = response?.data?.position?.PosID;
      jdModifyDialog.data.PosID = response?.data?.position?.PosID;
      jdModifyDialog.data.Positn = response?.data?.position?.Positn;

      jdModifyDialog.show = true;
    } catch (error) {
      jdDialogDetails.data = [];
      data.value.PosID = null;
      jdModifyDialog.data.PosID = "";
      jdModifyDialog.data.Positn = "";
      console.error("Error fetching job description:", error);
    }
  }

  return;
};

onMounted(async () => {
  await getDetails();

  if (data.value.position != "") {
    await handlePositionChange(data.value.position);
  }
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Basic Information</p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['branch'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'branch', 'brloc');
            }
          "
          label="Select Branch"
          v-model="data.branch"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['dept'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'dept', 'DeptName');
            }
          "
          label="Select Department"
          v-model="data.department"
          option-label="DeptName"
          option-value="DeptName"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['pos'].main"
          use-input
          fill-input
          hide-selected
          @update:model-value="handlePositionChange"
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'pos', 'Positn');
            }
          "
          label="Select Position"
          v-model="data.position"
          option-label="Positn"
          option-value="Positn"
          emit-value
          map-options
        >
          <template v-if="data.position != ''" v-slot:prepend>
            <q-btn
              class="q-mr-xs"
              round
              dense
              flat
              color="primary"
              icon="info"
              @click.stop="jdDialogDetails.show = true"
            >
              <q-tooltip>See Job Description</q-tooltip></q-btn
            >
          </template>

          <template v-if="data.position != ''" v-slot:append>
            <q-btn
              class="q-mr-xs"
              round
              dense
              color="primary"
              icon="add"
              @click.stop="jdModifyDialog.show = true"
            >
              <q-tooltip>Modify Job Description</q-tooltip></q-btn
            >
          </template>
        </q-select>
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="natureOfEmploymentChoices"
          label="Nature of Employment"
          v-model="data.nature"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          type="number"
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="No. of Personnel"
          v-model="data.noofpersonnel"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="purposeChoices"
          label="Purpose"
          v-model="data.purpose"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Salary Range  *From - To"
          mask="##### - #####"
          v-model="data.salaryRange"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="genderChoices"
          label="Gender"
          v-model="data.gender"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Age Range  *From - To"
          mask="## - ##"
          v-model="data.age"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="levelOfEmploymentChoices"
          label="Level of Employment"
          v-model="data.levelOfEmployement"
          option-label="label"
          option-value="label"
          emit-value
          map-options
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Additional Details</p>

      <div class="row">
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Academic Background"
          v-model="data.academic"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Work Experience"
          v-model="data.workexp"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Contractual"
          v-model="data.contractual"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Replacement"
          v-model="data.replace"
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Signatories</p>

      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['emp'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'emp', 'wname');
            }
          "
          label="Requested By"
          v-model="data.requestby"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['emp'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'emp', 'wname');
            }
          "
          label="Noted By"
          v-model="data.chkby"
          option-label="wname"
          option-value="wname"
          emit-value
          use-inputmap-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['emp'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'emp', 'wname');
            }
          "
          label="Recommending Approval"
          v-model="data.chkby1"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />

        <!-- <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['exec'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'exec', 'wname');
            }
          "
          label="Recommending Approval"
          v-model="data.recapp"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        /> -->
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options['exec'].main"
          use-input
          fill-input
          hide-selected
          @filter="
            (val, update, abort) => {
              filterFn(val, update, abort, 'exec', 'wname');
            }
          "
          label="Approved By"
          v-model="data.approveby"
          option-label="wname"
          option-value="wname"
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
    <JDPopUp :dialog="jdDialogDetails" />
    <JDAddPopup :dialog="jdModifyDialog" />
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
