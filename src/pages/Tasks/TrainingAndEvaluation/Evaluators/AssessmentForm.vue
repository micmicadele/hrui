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

const options = [
  {
    label: "1",
    value: 1,
  },
  {
    label: "2",
    value: 2,
  },
  {
    label: "3",
    value: 3,
  },
  {
    label: "4",
    value: 4,
  },
  {
    label: "5",
    value: 5,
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
          <p class="header text-h5">EVALUATION AND FEEDBACK FORM</p>
          <p class="sub-header text-subtitle1">
            Event Title: {{ data.event_name }}
          </p>
          <p class="sub-header text-subtitle1">Venue: {{ data.location }}</p>
          <p class="sub-header text-subtitle1">
            Date: {{ makeDateTimeReadable(data.event_date_time) }}
          </p>
        </div>

        <table class="q-pa-md" style="font-size: large" width="100%">
          <tr>
            <td><b>Name: </b> {{ data.Wname }}</td>
            <td><b>Division: </b>{{ data.Division }}</td>
          </tr>
        </table>

        <div
          class="q-pa-md col-12"
          style="text-align: justify; text-justify: inter-word"
        >
          <span class="instructions">
            Thank you for joining our {{ data.event_name }}. Your feedback is
            valuable to us as we strive to improve our future events. Please
            take a few minutes to complete this survey. Your responses will
            remain anonymous. Choose the option corresponding to your
            rate.</span
          >
        </div>

        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>I. OBJECTIVE</span> <q-space />
              <span
                >5 - Excellent. &nbsp; 4 - Very Good. &nbsp; 3 - Good. &nbsp; 2
                - Fair. &nbsp; 1 - Poor.</span
              >
            </div>

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span>
                To what extent did the event achieve its stated
                objectives?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g1q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- 2 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span> Did the event provide valuable experiences? ?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g1q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 3 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">3.</span>
              <span> How relevant was the event to your expectations? </span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g1q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 4 -->
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>II. PROGRAM</span> <q-space />
              <span
                >5 - Excellent. &nbsp; 4 - Very Good. &nbsp; 3 - Good. &nbsp; 2
                - Fair. &nbsp; 1 - Poor.</span
              >
            </div>

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span>
                How would you rate the overall flow and organization of the
                event program?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g2q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 5 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span>
                Were the timing of activities appropriate and well
                managed?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g2q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 6 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">3.</span>
              <span>
                Did the variety of presentations meet your expectations?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g2q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>

          <!-- 3rd g -->
          <!-- Question 4 -->
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>III. HOSTS</span> <q-space />
              <span
                >5 - Excellent. &nbsp; 4 - Very Good. &nbsp; 3 - Good. &nbsp; 2
                - Fair. &nbsp; 1 - Poor.</span
              >
            </div>

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span> How engaging was the host in guiding the event?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g3q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 5 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span>
                Did the host maintain a lively and interactive atmosphere?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g3q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 6 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">3.</span>
              <span>
                How effective was the host in communicating information or
                faciliating program?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g3q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>

          <!-- 4th g -->
          <!-- Question 4 -->
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>IV. VENUE AND ACCOMODATION</span> <q-space />
              <span
                >5 - Excellent. &nbsp; 4 - Very Good. &nbsp; 3 - Good. &nbsp; 2
                - Fair. &nbsp; 1 - Poor.</span
              >
            </div>

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span>
                How would you rate the venue's suitability for the event?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g4q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 5 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span> How comfortable were the venue's amenities?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g4q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 6 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">3.</span>
              <span>
                How would you rate the quality of accomodation provided?</span
              >
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g4q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">4.</span>
              <span> Did the accomodation meet your expectations?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g4q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>

          <!-- 5th -->
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>V. FOOD</span> <q-space />
              <span
                >5 - Excellent. &nbsp; 4 - Very Good. &nbsp; 3 - Good. &nbsp; 2
                - Fair. &nbsp; 1 - Poor.</span
              >
            </div>

            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">1.</span>
              <span> How would you rate the quality of the food provided?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g5q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- Question 5 -->
          <div class="row justify-start">
            <div
              class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span class="text-weght-bold">2.</span>
              <span> How would you rate the service of the caterer?</span>
            </div>
            <div
              class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
              align="center"
            >
              <q-option-group
                v-model="data.g5q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
          <!-- comments -->
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>COMMENTS</span>
            </div>
            <div
              class="div-border col-12 blue-grey-13 q-pa-md text-weight-bolder"
              style="font-size: large"
            >
              <span
                >Please use the space below to provide any additional comments
                or feedback you have about the event.</span
              >
            </div>
            <q-input
              class="div-border col-12 blue-grey-13 q-pa-sm text-weight-bolder"
              v-model="data.comments"
              label="Comments"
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
