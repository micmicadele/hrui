<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { ref, toRefs } from "vue";
import { checkLogo } from "src/hooks/companyLogos";
import { ParseCurrency } from "src/hooks/peso-formatter";
import {
  questions,
  ENGLISH,
  TAGALOG,
  ENG_CHOICES,
  ENG_CHOICES_2,
  ENG_CHOICES_3,
  TAG_CHOICES,
  TAG_CHOICES_2,
  TAG_CHOICES_3,
} from "./constants/questions";
import {
  makeDateReadable,
  makeDateReadableBasic,
} from "src/hooks/dateTimeFormatter";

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

const levels = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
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
                :src="checkLogo(data.Division)"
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
                  {{
                    language == "ENGLISH" ? "Name of Employee:" : "Pangalan:"
                  }}
                  {{ data.Wname }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{ language == "ENGLISH" ? "Branch:" : "Sangay:" }}
                  {{ data.Division }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Entry Position:"
                      : "Unang Posisyon:"
                  }}
                  {{ data.entry_position }}
                </div>

                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Date Hired:"
                      : "Araw ng pagkakatanggap:"
                  }}
                  {{ makeDateReadableBasic(data.dHired) }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Years in Service:"
                      : "Taon sa Serbisyo:"
                  }}
                  {{ data.lengthofservice }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Salary Upon Entry:"
                      : "Panimulang Sahod:"
                  }}
                  {{ ParseCurrency(+data.entry_salary) }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Immediate Supervisor: {{ data.Supervisor }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Email Address: {{ data.email }}
                </div>
              </div>
            </div>

            <div class="col-6">
              <div style="text-align: left; text-justify: inter-word">
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{ language == "ENGLISH" ? "Gender:" : "Kasarian:" }}
                  {{ data.Sex }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Position Level:"
                      : "Antas ng posisyon:"
                  }}
                  {{ levels[data.levelid] }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{ language == "ENGLISH" ? "Department:" : "Departamento:" }}
                  {{ data.Department }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Exit Position:"
                      : "Huling Posisyon:"
                  }}
                  {{ data.Positn }}
                </span>

                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Separation Date:"
                      : "Araw ng pagliban:"
                  }}
                  {{ makeDateReadableBasic(data.separation) }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  {{
                    language == "ENGLISH"
                      ? "Salary Upon Leaving:"
                      : "Huling Sahod:"
                  }}
                  {{ ParseCurrency(+data.bsamt) }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Manager:{{ data.Manager }}
                </span>
                <span
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Contact Number:{{ data.contact_number }}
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
                {{
                  language == "ENGLISH"
                    ? "I. Interview Notes"
                    : "I. MGA KATANUNGAN"
                }}
              </div>
              <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
            </div>
          </div>
          <!-- QUESTIONS -->
          <div class="row q-pt-lg col-12 q-pa-md">
            <!-- 1 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][1].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.check1"
                :options="language == 'ENGLISH' ? ENGLISH : TAGALOG"
                color="primary"
                inline
              />
              <q-input
                v-if="data.check1 == 8"
                class="q-pt-sm col-3 q-pa-sm text-italic"
                v-model="data.question1"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'If Others, please specify.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="text"
                minlength="10"
                maxlength="255"
              />
            </div>

            <!-- 2 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][2].question
              }}</span>
              <!-- NEW COMPANY DETAILS -->
              <div class="row">
                <q-input
                  class="q-pt-sm col-3 q-pa-sm text-italic"
                  v-model="data.company"
                  :placeholder="
                    language == 'ENGLISH' ? 'Company.' : 'Kumpanya.'
                  "
                  outlined
                  type="text"
                  maxlength="255"
                />

                <q-input
                  class="q-pt-sm col-3 q-pa-sm text-italic"
                  v-model="data.address"
                  :placeholder="language == 'ENGLISH' ? 'Address.' : 'Lugar.'"
                  outlined
                  type="text"
                  maxlength="255"
                />
                <q-input
                  class="q-pt-sm col-3 q-pa-sm text-italic"
                  v-model="data.job"
                  :placeholder="
                    language == 'ENGLISH' ? 'Job Title/Rank.' : 'Katungkulan.'
                  "
                  outlined
                  type="text"
                  maxlength="255"
                />
                <q-input
                  class="q-pt-sm col-3 q-pa-sm text-italic"
                  v-model="data.rate"
                  :placeholder="language == 'ENGLISH' ? 'New Rate.' : 'Sahod.'"
                  outlined
                  type="number"
                  maxlength="155"
                />
              </div>
            </div>
            <!-- 3 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][3].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question3"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!-- 4 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][4].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question4"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!-- 5 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][5].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question5"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--6 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][6].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question6"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!-- 7 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][7].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio7"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!-- 8 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][8].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio8"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!-- 9 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][9].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio9"
                :options="language == 'ENGLISH' ? ENG_CHOICES_2 : TAG_CHOICES_2"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question9"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--10 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][10].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question10"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--11 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][11].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio11"
                :options="language == 'ENGLISH' ? ENG_CHOICES_3 : TAG_CHOICES_3"
                color="primary"
                inline
              />
            </div>
            <!--12 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][12].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio12"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--13 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][13].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio13"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--14 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][14].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio14"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--15 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][15].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question15"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--16 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][16].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question16"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--17 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][17].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio17"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--18 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][18].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question18"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--19 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][19].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio19"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--20 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][20].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio20"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question20"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--21 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][21].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio21"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--22 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][22].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio22"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question22"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--23 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][23].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question23"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--24 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][24].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio24"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question24"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--25 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][25].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio25"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <div class="q-pa-sm text-weight-bold">
                {{
                  language == "ENGLISH"
                    ? "How would you rate your immediate supervisor/officer in terms of the following:"
                    : "Paano mo susukatin ang iyong superior tungkol sa mga sumusunod:"
                }}
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Job Knowledge:"
                      : "Kaalaman sa Trabaho"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.job25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'Very Good', value: 'Very Good' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Concern for Work:"
                      : "Malasakit sa Trabaho:"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.work25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'High', value: 'High' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Poor', value: 'Poor' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Human Relations Skills:"
                      : "Kakayahan sa Pakikisama:"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.skills25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'Very Good', value: 'Very Good' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Concern for Workers:"
                      : "Malasakit sa Empleyado"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.worker25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'High', value: 'High' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Leadership Skills:"
                      : "Kakayahan sa Pamumuno:"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.leader25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'Very Good', value: 'Very Good' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Supervisory Skills:"
                      : "Kakayahan sa Pangangasiwa:"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.super25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'Very Good', value: 'Very Good' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <div
                class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
              >
                <div class="q-pa-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Administration Skills:"
                      : "Kakayahan sa Pamamahala:"
                  }}
                </div>
                <q-option-group
                  name="accepted_genres"
                  v-model="data.admin25"
                  :options="
                    language == 'ENGLISH'
                      ? [
                          { label: 'Very Good', value: 'Very Good' },
                          { label: 'Adequate', value: 'Adequate' },
                          { label: 'Lacking', value: 'Lacking' },
                        ]
                      : [
                          { label: 'Labis', value: 'Labis' },
                          { label: 'Sapat', value: 'Sapat' },
                          { label: 'Hindi Sapat', value: 'Hindi Sapat' },
                        ]
                  "
                  color="primary"
                  inline
                />
              </div>
              <q-input
                class="q-pt-sm col-12"
                v-model="data.question25"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Other impressions, if any.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="text"
                maxlength="255"
              />
            </div>
            <!--26 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][26].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio26"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--27 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][27].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio27"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--28 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][28].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio28"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--29 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][29].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question29"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--30 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][30].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio30"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--31 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][31].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio31"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
            </div>
            <!--32 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][32].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio32"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question32"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--33 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][33].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question33"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--34 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][34].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question34"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--35 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][35].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio35"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question35"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--36 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][36].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio36"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question36"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--37 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][37].question
              }}</span>
              <q-option-group
                class="q-pt-md text-weight-bold"
                style="font-size: large"
                v-model="data.radio37"
                :options="language == 'ENGLISH' ? ENG_CHOICES : TAG_CHOICES"
                color="primary"
                inline
              />
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question37"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--38 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][38].question
              }}</span>
              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question38"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
              />
            </div>
            <!--39 -->
            <div class="col-12 q-pt-md">
              <span class="text-weight-bold" style="font-size: medium">{{
                questions[language][39].question
              }}</span>

              <q-input
                class="q-pt-sm col-12 text-italic"
                v-model="data.question39"
                :placeholder="
                  language == 'ENGLISH'
                    ? 'Answer here.'
                    : 'Ilagay ang sagot dito.'
                "
                outlined
                type="textarea"
                maxlength="255"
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
