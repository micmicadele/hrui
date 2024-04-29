<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";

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

const options = [
  {
    label: "4",
    value: "4",
  },
  {
    label: "3",
    value: "3",
  },
  {
    label: "2",
    value: "2",
  },
  {
    label: "1",
    value: "1",
  },
];
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <div class="q-px-md col-12">
          <div class="row justify-between">
            <div class="col-2" style="height: 40px; max-width: 150px">
              <q-img
                :src="ChapelsLogo"
                style="height: 40px; max-width: 150px"
                fit="scale-down"
              />
            </div>
            <div class="col-2" style="height: 40px; max-width: 150px">
              <q-img
                :src="CrematoryLogo"
                style="height: 40px; max-width: 150px"
                fit="scale-down"
              />
            </div>
            <div class="col-2" style="height: 40px; max-width: 150px">
              <q-img
                :src="GardensLogo"
                style="height: 40px; max-width: 150px"
                fit="scale-down"
              />
            </div>
            <div class="col-2" style="height: 40px; max-width: 150px">
              <q-img
                :src="VenturesLogo"
                style="height: 40px; max-width: 150px"
                fit="scale-down"
              />
            </div>
            <div class="col-2" style="height: 40px; max-width: 150px">
              <q-img
                :src="PLMLogo"
                style="height: 40px; max-width: 150px"
                fit="scale-down"
              />
            </div>
          </div>
        </div>
        <!-- HEADER -->
        <div class="q-pa-md q-pt-lg col-12">
          <p class="header text-h5">STAFF TO SUPERVISOR ASSESSMENT</p>
          <p class="sub-header text-subtitle1">
            {{ data.period }} of {{ data.year }}
          </p>
        </div>

        <div
          class="q-pa-md col-12"
          style="text-align: justify; text-justify: inter-word"
        >
          <span class="sub-header" style="font-size: medium"
            >Dear {{ data.evaluator_name }},</span
          >
          <q-space />
          <span class="instructions">
            Please select the score that best represents your supervisor Mr/Ms
            {{ data.supervisor_name }}. Please answer based on your OWN
            assessment, not on the collective opinion of your peers.</span
          >
        </div>

        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Supervisory Functions</span> <q-space />
              <span
                >4 - Excellent. &nbsp; 3 - Above Average. &nbsp; 2 - Average.
                &nbsp; 1 - Needs Improvement.</span
              >
            </div>
          </div>
          <!-- GROUP 1 -->
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span>Promotes teamwork and good working relationships.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 2 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span>Recognizes and addresses concerns in a timely manner.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 3-->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Delegates authority appropriately</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 4 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span
                >Encourages and supports my involvement in training and
                development.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- 5 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span
                >Provides a clear sense of purpose and direction, roles and
                responsibilities, for me individually and for our
                department.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
        </div>
        <!-- part 2 -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Effective Communication</span> <q-space />
              <span
                >4 - Excellent. &nbsp; 3 - Above Average. &nbsp; 2 - Average.
                &nbsp; 1 - Needs Improvement.</span
              >
            </div>
          </div>
          <!-- GROUP 2 -->
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span>Seeks input and new ideas from all team members.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 2 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span
                >Keeps me informed on the status of my work and updates in the
                organization.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- 3-->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span
                >Communicates openly and honesty with peers, staff and
                administration.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 4 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Provides open and constructive feedback.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
        </div>

        <!-- part 3 -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Maintains Positive Work Environment</span> <q-space />
              <span
                >4 - Excellent. &nbsp; 3 - Above Average. &nbsp; 2 - Average.
                &nbsp; 1 - Needs Improvement.</span
              >
            </div>
          </div>
          <!-- GROUP 3 -->
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span
                >Recognizes and rewards team-supportive actions and
                behaviors.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 2 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span>Positively motivates employees.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 3-->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Provides a comfortable yet efficient work atmosphere.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 4 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Supports me and helps me achieve results.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 5 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span>Encourages initiative and innovation.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- 6 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">6.</span>
              <span>Effectively deals with conflict.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G3Q6"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
        </div>

        <!-- group 4d -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Knows the Operations of the Department</span> <q-space />
              <span
                >4 - Excellent. &nbsp; 3 - Above Average. &nbsp; 2 - Average.
                &nbsp; 1 - Needs Improvement.</span
              >
            </div>
          </div>
          <!-- GROUP 4 -->
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span>Understands employee workload.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G4Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 2 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span>Is alert to potential problems within the department.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G4Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 3-->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Ensures that department activities are inclusive.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G4Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 4 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Is a role model for continuous improvement.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G4Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
        </div>

        <!-- group 5 -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Work Habits</span> <q-space />
              <span
                >4 - Excellent. &nbsp; 3 - Above Average. &nbsp; 2 - Average.
                &nbsp; 1 - Needs Improvement.</span
              >
            </div>
          </div>
          <!-- GROUP 5 -->
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span>Acknowledges own limitations and mistakes.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 2 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span
                >Uses actions and behaviors that are consistent with his or her
                words.</span
              >
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 3-->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Is tactful and considerate.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 4 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Maintains positive work attitude.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- 5 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span>Uses time efficiently and effectively.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- 6 -->

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">6.</span>
              <span>Demonstrates a good work ethic.</span>
            </div>
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G5Q6"
                :options="options"
                color="primary"
                inline
              />
            </div>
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
          color="primary"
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
