<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import { toRefs } from "vue";
import GardensLogo from "src/assets/eg_logo.png";
import moment from "moment";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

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
          <div class="row justify-center">
            <div class="col-12" style="height: 100px; max-width: 330px">
              <q-img
                :src="GardensLogo"
                style="height: 100px; max-width: 330px"
                fit="scale-down"
              />
            </div>
          </div>
        </div>
        <!-- HEADER -->
        <div class="text-center col-12">
          <p class="header text-h5" style="text-decoration: underline">
            ENTRY INTERVIEW FORM
          </p>
          <p class="sub-header text-subtitle2">
            All opinions, comments and suggestions will be treated with utmost
            respect and confidentiality.
          </p>
        </div>
        <div class="row col-12">
          <div class="col-6">
            <div style="text-align: left; text-justify: inter-word">
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Name of Employee: {{ data.Wname?.trim() }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Date Hired: {{ moment(data.dHired).format("YYYY-MM-DD") }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Branch: {{ data.Division?.trim() }}
              </div>
              <div
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Department/Branch Head: {{ data.Manager?.trim() }}
              </div>
            </div>
          </div>

          <div class="col-6">
            <div style="text-align: left; text-justify: inter-word">
              <span
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Position: {{ data.Positn?.trim() }}
              </span>
              <span
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Department: {{ data.Department?.trim() }}
              </span>
              <span
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Immediate Supervisor: {{ data.Supervisor?.trim() }}
              </span>
              <span
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small; text-decoration: underline"
              >
                Date: {{ moment().format("YYYY-MM-DD") }}
              </span>
            </div>
          </div>
        </div>
        <!-- ASSESSMENT PART -->
        <div class="row q-pt-lg col-12">
          <!-- 1 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >1. Did your job turn out to be as expected it would be when you
              were being hired? How did the reality differ from your
              expectations when you first joined?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q1"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 2 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >2. What improvements could be made to the way you were oriented
              and trained for your role?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q2"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 3 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >3. What areas would you like additional training or help
              with?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q3"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 4 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >4. Are you getting enough feedback? Are you clear on what’s
              expected of you and how you’re doing?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q4"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 5 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >5. How’s your workload?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q5"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 6 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >6. Are there any policies or rules here that seem silly or
              frustrating to you? Are there any obstacles that make doing your
              job more difficult?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q6"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 7 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >7. Is there anything that would improve your quality of life at
              work?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q7"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 8 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >8. What can you say or how will you describe your immediate
              supervisor, department/branch head and co-employees?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q8"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 9 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >9. How would you rate HRMD in terms of handling employees’
              welfare and benefits? Why?</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q9"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- 10 -->
          <div class="col-12 q-pt-md">
            <span class="text-weight-bold" style="font-size: medium"
              >10. Other comments and suggestions.</span
            >
            <q-input
              class="q-pt-sm col-12"
              v-model="data.Q10"
              placeholder="Answer here"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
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
