<script setup>
import { toRefs, ref, onMounted } from "vue";

import { SessionStorage, useQuasar } from "quasar";
import { useExtractDtrFetch } from "src/stores/Utility/Evaluator/Extraction/extraction-dtr-store";
import loadingGif from "src/assets/snail_loading.gif";
import moment from "moment";

const props = defineProps({
  data: Object,
  rows: Array,
  is_finalized: Number,
  mainClick: Function,
});

const { data, rows } = toRefs(props);
const evaluatorStore = useExtractDtrFetch();
const $q = useQuasar();
const userLoggedIn = SessionStorage.getItem("auth-store");
const disabled = ref(false);
const loadingState = ref(false);
const isLoading = ref(false);
const currentRow = ref("");
const currentColumn = ref("");

// const saveNewLog = async () => {
//   isLoading.value = true;
//   const formData = {
//     logs: data.value.rows,
//     UserID: userLoggedIn,
//   };

//   console.log(formData.logs);
//   isLoading.value = false;
//   return;
//   try {
//     const response = await evaluatorStore.updateMassLogs(formData);

//     $q.notify({
//       type: "positive",
//       message: `${response.data.message}`,
//     });
//   } catch (error) {
//     $q.notify({
//       type: "negative",
//       message: `${error.response.data.message}`,
//     });
//   }
//   isLoading.value = false;
//   currentColumn.value = "";
//   currentRow.value = "";
// };

// const extractedDtr = await fetchDTR(
//         data.value.rows[edit].empid,
//         data.value.rows[edit].month,
//         data.value.rows[edit].year
//       );
// if (extractedDtr.rows.length > 0) {
//         rows.value = extractedDtr.rows;
//         is_finalized.value = extractedDtr.is_finalized;
//       }

const OldTimeLog = ref();
const registerTime = (timekey, label) => {
  OldTimeLog.value = data.value.rows[timekey].in1;
};

const highlightInput = async (edit, label) => {
  loadingState.value = true;
  disabled.value = true;

  if (label == "In1") {
    const formData = {
      EmpID: data.value.rows[edit].empid,
      UserID: data.value.rows[edit].UserID,
      trdate: data.value.rows[edit].trdate,
      new_log:
        data.value.rows[edit].in1 == "" ||
        data.value.rows[edit].in1 == null ||
        data.value.rows[edit].in1.substr(10, 2) == "hh"
          ? null
          : data.value.rows[edit].in1,
      old_log:
        OldTimeLog.value == "" ||
        OldTimeLog.value == null ||
        OldTimeLog.value.substr(10, 2) == "hh"
          ? null
          : OldTimeLog.value,
      column: "in1",
    };

    try {
      const response = await evaluatorStore.updateLogs(formData);
      console.log(response);
      loadingState.value = false;
      disabled.value = false;
      data.value.rows[edit].editedin1 = true;
    } catch (error) {
      console.log(error);
    }
  }
  if (label == "Out1") {
    const formData = {
      EmpID: data.value.rows[edit].empid,
      UserID: data.value.rows[edit].UserID,
      trdate: data.value.rows[edit].trdate,
      new_log:
        data.value.rows[edit].out1 == "" ||
        data.value.rows[edit].out1 == null ||
        data.value.rows[edit].out1.substr(10, 2) == "hh"
          ? null
          : data.value.rows[edit].out1,
      old_log:
        OldTimeLog.value == "" ||
        OldTimeLog.value == null ||
        OldTimeLog.value.substr(10, 2) == "hh"
          ? null
          : OldTimeLog.value,
      column: "out1",
    };

    try {
      const response = await evaluatorStore.updateLogs(formData);
      console.log(response);
      loadingState.value = false;
      disabled.value = false;
      data.value.rows[edit].editedout1 = true;
    } catch (error) {
      console.log(error);
    }
  }
  if (label == "In2") {
    const formData = {
      EmpID: data.value.rows[edit].empid,
      UserID: data.value.rows[edit].UserID,
      trdate: data.value.rows[edit].trdate,
      new_log:
        data.value.rows[edit].in2 == "" ||
        data.value.rows[edit].in2 == null ||
        data.value.rows[edit].in2.substr(10, 2) == "hh"
          ? null
          : data.value.rows[edit].in2,
      old_log:
        OldTimeLog.value == "" ||
        OldTimeLog.value == null ||
        OldTimeLog.value.substr(10, 2) == "hh"
          ? null
          : OldTimeLog.value,
      column: "in2",
    };

    try {
      const response = await evaluatorStore.updateLogs(formData);
      console.log(response);
      loadingState.value = false;
      disabled.value = false;
      data.value.rows[edit].editedin2 = true;
    } catch (error) {
      console.log(error);
    }
  }
  if (label == "Out2") {
    const formData = {
      EmpID: data.value.rows[edit].empid,
      UserID: data.value.rows[edit].UserID,
      trdate: data.value.rows[edit].trdate,
      new_log:
        data.value.rows[edit].out2 == "" ||
        data.value.rows[edit].out2 == null ||
        data.value.rows[edit].out2.substr(10, 2) == "hh"
          ? null
          : data.value.rows[edit].out2,
      old_log:
        OldTimeLog.value == "" ||
        OldTimeLog.value == null ||
        OldTimeLog.value.substr(10, 2) == "hh"
          ? null
          : OldTimeLog.value,
      column: "out2",
    };

    try {
      const response = await evaluatorStore.updateLogs(formData);
      console.log(response);
      loadingState.value = false;
      disabled.value = false;
      data.value.rows[edit].editedout2 = true;
    } catch (error) {
      console.log(error);
    }
  }
};
</script>
<template>
  <q-dialog v-model="data.show" persistent full-width>
    <q-card>
      <div class="row">
        <div class="col q-pa-md text-bold text-h6" align="left">
          Editing of Time Logs
        </div>
        <div class="col q-pa-md text-bold text-h6" align="right">
          <q-btn
            color="primary"
            icon="close"
            @click="data.show = false"
          ></q-btn>
        </div>
      </div>

      <q-card-section>
        <div
          class="row q-pa-xs justify-center bg-primary text-black text-weight-bolder text-h6"
        >
          <div class="col-1 q-pa-xs">#</div>
          <div class="col q-pa-xs" align="center">IN</div>
          <div class="col q-pa-xs" align="center">OUT</div>
          <div class="col q-pa-xs" align="center">IN</div>
          <div class="col q-pa-xs" align="center">OUT</div>
        </div>

        <div class="row q-pa-xs" v-for="(row, index) in data.rows" :key="index">
          <div class="col-1 q-pa-xs text-black text-weight-bolder" align="left">
            <span>{{ moment(row.trdate).format("Do ddd") }}</span>
          </div>
          <div class="col q-pa-xs">
            <q-input
              outlined
              :class="{ edited: row.editedin1 }"
              label="IN"
              :loading="loadingState"
              :disable="disabled"
              v-model="row.in1"
              mask="####-##-## xx:xx XM"
              @focus="registerTime(index, 'In1')"
              @keydown.enter="highlightInput(index, 'In1')"
            >
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input
              outlined
              label="OUT"
              :loading="loadingState"
              :disable="disabled"
              :class="{ edited: row.editedout1 }"
              v-model="row.out1"
              mask="####-##-## xx:xx XM"
              @keydown.enter="highlightInput(index, 'Out1')"
            >
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input
              outlined
              label="IN"
              :loading="loadingState"
              :disable="disabled"
              :class="{ edited: row.editedin2 }"
              v-model="row.in2"
              mask="####-##-## xx:xx XM"
              @keydown.enter="highlightInput(index, 'In2')"
            >
            </q-input>
          </div>
          <div class="col q-pa-xs">
            <q-input
              outlined
              label="OUT"
              :loading="loadingState"
              :disable="disabled"
              :class="{ edited: row.editedout2 }"
              v-model="row.out2"
              mask="####-##-## xx:xx XM"
              @keydown.enter="highlightInput(index, 'Out2')"
            >
            </q-input>
          </div>
        </div>
      </q-card-section>
      <!-- <div class="q-pa-md text-bold text-h6" align="right">
        <q-btn color="primary" icon="save" @click="saveNewLog">Save</q-btn>
      </div> -->
    </q-card>
    <q-inner-loading :showing="isLoading">
      <q-img
        :src="loadingGif"
        style="height: 150px; max-width: 150px"
        fit="scale-down"
      />
    </q-inner-loading>
  </q-dialog>
</template>
<style scoped>
.edited {
  background-color: rgba(
    0,
    255,
    106,
    0.63
  ); /* Change to whatever color you want */
}
</style>
