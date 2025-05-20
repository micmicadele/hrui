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
    label: "A",
    value: "A",
  },
  {
    label: "B",
    value: "B",
  },
  {
    label: "C",
    value: "C",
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
          <p class="header text-h5">SKIP LEVEL ASSESSMENT</p>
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
            Please select the checkbox that best represents your Manager
            {{ data.manager_name }}. Please answer based on your OWN assessment,
            not on the collective opinion of your peers.</span
          >
        </div>

        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>As a Manager</span> <q-space />
              <span
                >A - Does this very well. &nbsp; B - Being done. &nbsp; C -
                Needs more of this.</span
              >
            </div>
          </div>
          <!-- GROUP 1 -->
          <div class="row justify-start">
            <!-- Question 1 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span
                >Communicates clearly what i should do and what is expected.
              </span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q1Comment"
                outlined
              />
            </div>
            <!-- 2 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span>Does not over delegate or under delegate.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q2Comment"
                outlined
              />
            </div>
            <!-- 3-->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Meets us regularly and runs meetings productively.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q3Comment"
                outlined
              />
            </div>
            <!-- 4 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Asks for our opinion and concerns on our job.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q4Comment"
                outlined
              />
            </div>
            <!-- 5 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span
                >Rewards good performance and points out bad performance as it
                is.</span
              >
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q5Comment"
                outlined
              />
            </div>
            <!--6 -->
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q6"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">6.</span>
              <span>Decisive in making decisions.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G1Q6Comment"
                outlined
              />
            </div>
          </div>
        </div>
        <!-- part 2 -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>As a Leader</span> <q-space />
              <span
                >A - Does this very well. &nbsp; B - Being done. &nbsp; C -
                Needs more of this.</span
              >
            </div>
          </div>
          <!-- GROUP 2 -->
          <div class="row justify-start">
            <!-- Question 1 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span>His/her style or method motivates me to perform well.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G2Q1Comment"
                outlined
              />
            </div>
            <!-- 2 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span
                >Checks every now and then on how I am doing as a person.</span
              >
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G2Q2Comment"
                outlined
              />
            </div>
            <!-- 3-->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Ensures good relationships among team members.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G2Q3Comment"
                outlined
              />
            </div>
            <!-- 4 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span
                >Shares personal growth experience or strategies for our
                growth.</span
              >
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G2Q4Comment"
                outlined
              />
            </div>
            <!-- 5 -->
            <div
              class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span>An example of a hard working employee.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G2Q5Comment"
                outlined
              />
            </div>
          </div>
        </div>

        <!-- part 3 -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>As a Person</span> <q-space />
              <span
                >A - Does this very well. &nbsp; B - Being done. &nbsp; C -
                Needs more of this.</span
              >
            </div>
          </div>
          <!-- GROUP 1 -->
          <div class="row justify-start">
            <!-- Question 1 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span
                >Considerate of employees personal concerns/situations.</span
              >
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G3Q1Comment"
                outlined
              />
            </div>
            <!-- 2 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span>Fair in dealing with each employee.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G3Q2Comment"
                outlined
              />
            </div>
            <!-- 3-->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span>Can be approached for personal concerns.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G3Q3Comment"
                outlined
              />
            </div>
            <!-- 4 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span>Likeable, mingles with us employees.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G3Q4Comment"
                outlined
              />
            </div>
            <!-- 5 -->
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

            <div
              class="div-border col-9 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span>Treats us with respect.</span>
              <q-input
                class="q-pa-xs"
                dense
                label="Comment"
                v-model="data.G3Q5Comment"
                outlined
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
