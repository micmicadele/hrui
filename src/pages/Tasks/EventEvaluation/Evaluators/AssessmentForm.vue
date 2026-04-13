<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs } from "vue";
import EGGroupLogo from "src/assets/eg_group_new.png";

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

const createOptions = (string) => {
  if (string == "") {
    return [];
  }
  const arr = string.split(",");
  return arr.map((dt) => ({
    label: dt,
    value: dt,
  }));
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <div class="q-px-md col-12">
          <div class="row justify-between">
            <div class="col-12" style="height: 70px">
              <q-img :src="EGGroupLogo" style="height: 70px" fit="scale-down" />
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
            remain anonymous.</span
          >
        </div>
      </div>

      <div class="form-guidelines q-pa-md">
        <!-- TEXT INPUT -->
        <div class="form-group">
          <label>Text Input</label>
          <small>
            • Enter your answer clearly<br />
            • Keep it short and relevant<br />
            • Do not leave blank (if required)
          </small>
        </div>

        <!-- YES / NO RADIO -->
        <div class="form-group">
          <label>Yes / No</label>
          <small>
            • Select one option only<br />
            • Choose the answer that best applies
          </small>
        </div>

        <!-- RATING 1–3 -->
        <div class="form-group">
          <label>Rating (1–3)</label>
          <small>
            • 1 = Low / Poor<br />
            • 2 = Average<br />
            • 3 = High / Good
          </small>
        </div>

        <!-- RATING 1–5 -->
        <div class="form-group">
          <label>Rating (1–5)</label>
          <small>
            • 1 = Very Poor<br />
            • 2 = Poor<br />
            • 3 = Neutral<br />
            • 4 = Good<br />
            • 5 = Excellent
          </small>
        </div>
      </div>
      <div class="row">
        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Please complete this evaluation form.</span>
            </div>
          </div>

          <div v-for="(question, index) in data.question" :key="index">
            <div class="row justify-center" v-if="question.qType == 2">
              <div
                class="div-border col-12 blue-grey-13 q-pa-md text-weight-bolder"
                style="font-size: large"
              >
                <span class="text-weight-bold">{{ index + 1 }}. </span>
                <span> {{ question.question }}</span>
                <div
                  v-for="(sub_question, sub_index) in question.sub_questions"
                  :key="sub_index"
                  class="col-12 row justify-center"
                >
                  <div
                    class="div-border col-7 blue-grey-13 q-pa-md q-pl-xl"
                    style="font-size: large"
                  >
                    <span class="text-weight-bold"
                      >{{ String.fromCharCode(64 + sub_index + 1) }}.
                    </span>
                    <span> {{ sub_question.question }}</span>
                  </div>
                  <div
                    class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
                    align="center"
                  >
                    <q-option-group
                      v-if="sub_question.type != 'text'"
                      v-model="sub_question.answer"
                      :options="createOptions(sub_question.options)"
                      color="primary"
                      inline
                    />

                    <q-input
                      v-else
                      v-model="sub_question.answer"
                      label="Answer"
                      outlined
                      type="text"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div class="row justify-center" v-else-if="question.qType == 1">
              <div
                class="div-border col-7 blue-grey-13 q-pa-md text-weight-bolder"
                style="font-size: large"
              >
                <span class="text-weght-bold">{{ index + 1 }}. </span>
                <span> {{ question.question }}</span>
              </div>
              <div
                class="div-border col-5 blue-grey-13 q-pa-sm text-weight-bolder"
                align="center"
              >
                <q-option-group
                  v-if="question.type != 'text'"
                  v-model="question.answer"
                  :options="createOptions(question.options)"
                  color="primary"
                  inline
                />

                <q-input
                  v-else
                  v-model="question.answer"
                  label="Answer"
                  outlined
                  type="text"
                />
              </div>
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
                or feedback you have about the event/training.</span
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

.form-guidelines {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 16px;
}

.form-group {
  padding: 14px 16px;
  border: 1px solid #dcdcdc;
  border-radius: 10px;
  background: #fafafa;
  box-sizing: border-box;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 15px;
  font-weight: 600;
  color: #222;
}

.form-group small {
  display: block;
  font-size: 13px;
  line-height: 1.6;
  color: #555;
}

@media (max-width: 600px) {
  .form-guidelines {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .form-group {
    padding: 12px 14px;
  }

  .form-group label {
    font-size: 14px;
  }

  .form-group small {
    font-size: 12px;
    line-height: 1.5;
  }
}
</style>
