<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import { ref, toRefs } from "vue";
import GardensLogo from "src/assets/eg_logo.png";
import moment from "moment";
import { questions } from "./constants/questions";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
  lang: String,
});

const { data, action, dialog, submitting } = toRefs(props);

const language = ref(data.value.language);

const showDialog = (stat) => {
  dialog.value.show = true;
  dialog.value.action = action;
  dialog.value.is_posting = stat;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <div class="q-px-md col-12">
          <!-- LOGO -->
          <div class="row justify-start">
            <div class="col-12" style="height: 100px; max-width: 330px">
              <q-img
                :src="GardensLogo"
                style="height: 100px; max-width: 330px"
                fit="scale-down"
              />
            </div>
          </div>
          <!-- HEADER -->
          <div class="q-px-md q-pt-sm col-12">
            <div class="row justify-start">
              <div class="col-1 bg-grey-7 q-pa-sm"></div>

              <div class="col-11 bg-grey-5 q-pa-sm text-weight-bolder">
                EXIT INTERVIEW FORM
              </div>
            </div>
          </div>
          <!-- INFO -->
          <div class="q-px-md q-pt-sm row col-12">
            <div class="col-6">
              <div style="text-align: left; text-justify: inter-word">
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Name of Employee:
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Branch:
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Entry Position:
                </div>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  &nbsp;
                </span>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Date Hired:
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Salary Upon Entry:
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Immediate Supervisor:
                </div>
              </div>
            </div>

            <div class="col-6">
              <div style="text-align: left; text-justify: inter-word">
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  &nbsp;
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Department:
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Exit Position:
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  &nbsp;
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Separation Date:
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Salary Upon Leaving:
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Manager:
                </span>
              </div>
            </div>
          </div>
          <!-- QUESTION HEADER -->
          <div class="q-px-md q-pt-sm col-12">
            <div class="row justify-start">
              <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
              <div
                class="col-12 q-pa-sm text-weight-bolder"
                style="font-size: large"
              >
                I. Interview Notes
              </div>
              <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
            </div>
          </div>
          <!-- QUESTIONS -->
        </div>
      </div>

      <div class="q-mt-md" align="right">
        <q-btn
          :label="dialog.posting_label"
          :icon="dialog.posting_icon"
          color="red"
          @click="showDialog(true)"
          :loading="submitting"
          class="q-mr-lg"
        />
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog(false)"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>

<style scoped>
/* Add any custom styles here if needed */

.header {
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
  letter-spacing: 10px;
  text-decoration: underline;
}
.sub-header {
  font-weight: bold;
  text-align: center;
}

.instructions {
  font-size: large;
  letter-spacing: 1px;
  margin-bottom: 5px;
}

.div-border {
  border: 1px solid;
}
</style>
