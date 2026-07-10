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
    label: "Yes",
    value: "1",
  },
  {
    label: "No",
    value: "2",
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
          <p class="header text-h5">9 Box Tool Evaluation</p>
          <p class="sub-header text-subtitle1">
            {{ data.period }} of {{ data.year }}
          </p>
        </div>

        <div
          class="q-pa-md col-12"
          style="text-align: justify; text-justify: inter-word"
        >
          <span class="sub-header" style="font-size: medium"
            >Dear {{ data.evaluator }},</span
          >
          <q-space />
          <span class="instructions">
            Please select the answer that best represents your staff Mr/Ms
            {{ data.evaluee_name }}.</span
          >
        </div>

        <!-- ASSESSMENT -->
        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Performance Over Time </span> <q-space />
              <span>( YES = 1 ) &nbsp; ( NO = 0)</span>
            </div>
          </div>
          <!-- GROUP 1 -->
          <div class="row justify-start">
            <!-- Q1 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span
                >In the last 3 years, did the employee consistently get at the
                very minimum a PAR of Exceeds or Expectations?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q2 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span
                >Despite job changes or unforeseen circumstances, was his/her
                performance superior?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q3 -->

            <div
              class="div-border row col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span
                >Can you identify atleast 2 critical incidents indicating
                significant results under his/her name?</span
              >
              <q-input
                class="col-12 q-pa-sm q-ma-sm"
                type="textarea"
                outlined
                dense
                debounce="300"
                v-model="data.G1Q3P2"
                placeholder="Answer"
              >
                <template v-slot:prepend>
                  <q-icon name="edit" />
                </template>
              </q-input>
            </div>
            <div
              class="div-border col-2 item-center blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q4 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span
                >Compared to results delivered by his/her peers, were his/her
                results superior?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q5 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span
                >Despite a challenging environment, were the results produced
                still superior?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q6 -->

            <div
              class="div-border row col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">6.</span>
              <span
                >Can you site atleast one core value and one leadership
                competency that he/she applied in achieving superior
                results?</span
              >
              <q-input
                class="col-12 q-pa-sm q-ma-sm"
                type="textarea"
                outlined
                dense
                debounce="300"
                v-model="data.G1Q6P2"
                placeholder="Answer"
              >
                <template v-slot:prepend>
                  <q-icon name="edit" />
                </template>
              </q-input>
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q6"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q7 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">7.</span>
              <span
                >Does his/her current competencies match or exceed the desired
                competencies of his/her job?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q7"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q8 -->

            <div
              class="div-border row col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">8.</span>
              <span
                >Can you provide at least one critical wherein his/her results
                significantly impacted the business (ex. product pipeline,
                earnings, cost, contributions to strategy)?</span
              >
              <q-input
                class="col-12 q-pa-sm q-ma-sm"
                type="textarea"
                outlined
                dense
                debounce="300"
                v-model="data.G1Q8P2"
                placeholder="Answer"
              >
                <template v-slot:prepend>
                  <q-icon name="edit" />
                </template>
              </q-input>
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q8"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q9 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">9.</span>
              <span
                >Was he/she able to contribute significantly to the development
                of others in the organization?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q9"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q10 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">10.</span>
              <span
                >Is he/she continuously doing his best in terms of his/her
                performance?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G1Q10"
                :options="options"
                color="primary"
                inline
              />
            </div>
          </div>
        </div>

        <div class="q-px-md q-pt-sm col-12">
          <div class="row justify-center">
            <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
              <span>Potential</span> <q-space />
              <span>( YES = 1 ) &nbsp; ( NO = 0)</span>
            </div>
          </div>
          <!-- GROUP 2 -->
          <div class="row justify-start">
            <!-- Q1 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">1.</span>
              <span
                >In the last 3 years, To date, when placed in a different
                position or given more responsibilities, could the employee
                perform at a higher level (consider the person's ability only,
                not whether there is a position available to support this
                growth)?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q1"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q2 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">2.</span>
              <span
                >In the next 3 years, when placed in a different position or
                given more responsibilities, could the employee perform at a
                higher level (consider the person's ability only, not whether
                there is a position available to support his growth)?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q2"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q3 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">3.</span>
              <span
                >Can you envision this employee performing two levels above
                his/her current position in the next five to six years?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q3"
                :options="options"
                color="primary"
                inline
              />
            </div>
            <!-- Q4 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">4.</span>
              <span
                >Is the organization likely to value growth of the skills and
                competencies of this employee over the next several years?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q4"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q5 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">5.</span>
              <span
                >Can the employee acquire the required competencies needed to
                perform at a higher level within 1-2 years?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q5"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q6 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">6.</span>
              <span
                >By showing initiative and vision, delivering on promised
                results, communicating effectively, and taking appropriate
                risks, does the employee demonstrate leadership?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q6"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q7 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">7.</span>
              <span
                >Does the employee demonstrate an ability to comfortably
                interact with people who are his superiors or in different
                areas?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q7"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q8 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">8.</span>
              <span
                >Does the employee demonstrate comfort with a broader company
                perspective than what is currently required in his/her
                job?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q8"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q9 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">9.</span>
              <span
                >Does the employee demonstrate flexibility and motivation to
                move into a job that might be different or currently does not
                exist (i.e new function, new position, new department)?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q9"
                :options="options"
                color="primary"
                inline
              />
            </div>

            <!-- Q10 -->

            <div
              class="div-border col-10 blue-grey-13 q-pa-md text-weight-bolder"
            >
              <span class="text-weght-bold">10.</span>
              <span
                >Does the employee welcome opportunities for learning and
                development?</span
              >
            </div>
            <div
              class="div-border col-2 blue-grey-13 q-pa-sm text-weight-bolder"
            >
              <q-option-group
                v-model="data.G2Q10"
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
          v-if="data.evaluee_id == data.current_user"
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
