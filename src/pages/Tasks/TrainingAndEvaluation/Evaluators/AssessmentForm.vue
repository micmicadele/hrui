<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import { makeDateTimeReadable } from "src/hooks/dateTimeFormatter";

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
          <p class="header text-h5">EVALUATION AND FEEDBACK FORM</p>
          <p class="sub-header text-subtitle1">
            Seminar Title: {{ data.event_name }}
          </p>
          <p class="sub-header text-subtitle1">Venue: {{ data.location }}</p>
          <p class="sub-header text-subtitle1">
            Date: {{ makeDateTimeReadable(data.event_date_time) }}
          </p>
        </div>

        <div
          class="q-pa-md col-12"
          style="text-align: justify; text-justify: inter-word"
        >
          <span class="instructions">
            Thank you, We appreciate your participation. Please give us your
            feedback using the following criteria:</span
          >
        </div>
        <div
          class="q-pa-md col-12"
          style="
            text-align: left;
            text-justify: inter-word;
            font-weight: bolder;
          "
        >
          <ul>
            <li>Very Much - (8 - 10)</li>
            <li>To Some Extent - (4 - 7)</li>
            <li>Not at all - (1 - 3)</li>
          </ul>
        </div>
        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-start">
            <!-- Question 1 -->

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span>Was the venue conductive to learning?</span>
            </div>
            <q-input
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q1"
              label="Score"
              outlined
              type="number"
              min="1"
              max="10"
            />
          </div>
          <!-- 2 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span>Was the seminar activities organized?</span>
            </div>
            <q-input
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q2"
              label="Score"
              outlined
              type="number"
              min="1"
              max="10"
            />
          </div>
          <!-- Question 3 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">3.</span>
              <span>Were the staffs polite and friendly?</span>
            </div>
            <q-input
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q3"
              label="Score"
              outlined
              type="number"
              min="1"
              max="10"
            />
          </div>
          <!-- Question 4 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">4.</span>
              <span>Did you like the food?</span>
            </div>
            <q-input
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q4"
              label="Score"
              outlined
              type="number"
              min="1"
              max="10"
            />
          </div>
          <!-- Question 5 -->
          <div class="row justify-start">
            <div
              class="div-border col-12 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">5.</span>
              <span>Speaker/Trainor</span>
            </div>
            <ul class="div-border col-12">
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">A. </span>
                    <span>Did he/she competently discuss the topic?</span>
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p1"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">B. </span>
                    <span>Was he/she dynamic and enthusiastic?</span>
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p2"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">C. </span>
                    <span
                      >Did you learn from or appreciate the discussion?</span
                    >
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p3"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">D. </span>
                    <span>Are the methods used appropriate for the topic?</span>
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p4"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">E. </span>
                    <span>Did he/she involve and interact with the group?</span>
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p5"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
              <li>
                <div class="row justify-start">
                  <div
                    class="col-6 blue-grey-13 q-pa-md text-weight-bolder"
                    style="font-size: large"
                  >
                    <span class="text-weght-bold">F. </span>
                    <span>Was his/her overall presentation effective?</span>
                  </div>
                  <q-input
                    class="col-6 blue-grey-13 q-pa-sm text-weight-bolder"
                    v-model="data.q5p6"
                    label="Score"
                    outlined
                    type="number"
                    min="1"
                    max="10"
                  />
                </div>
              </li>
            </ul>
          </div>
          <!-- Question 6 -->
          <div class="row justify-start">
            <div
              class="div-border col-12 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">6.</span>
              <span
                >Give your personal comments about the seminar/trainor/s.</span
              >
            </div>
            <q-input
              class="div-border col-12 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q6"
              label="Comment"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
          <!-- Question 7 -->
          <div class="row justify-start">
            <div
              class="div-border col-12 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">7.</span>
              <span
                >In your Opinion, what other topics for seminar/training will be
                helpful for you/your colleagues?</span
              >
            </div>
            <q-input
              class="div-border col-12 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.q7"
              label="Comment"
              outlined
              type="textarea"
              maxlength="255"
            />
          </div>
        </div>
      </div>

      <div class="q-mt-md" align="right">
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
  text-align: left;
}

.instructions {
  margin-top: 5px;
  font-size: large;
  letter-spacing: 1px;
  margin-bottom: 5px;
}

.div-border {
  border: 1px solid;
}
</style>
