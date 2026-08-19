<script setup>
import { checkLogo } from "src/hooks/companyLogos";
import { ParseCurrency } from "src/hooks/peso-formatter";
import { questions } from "./constants/questions";
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

const language = data?.value.language ? data.value.language : "ENGLISH";

const levels = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
  4.1: "Consultant",
};
</script>
<template>
  <div class="row col-12 q-pt-md q-px-sm" style="word-wrap: break-word">
    <div class="q-px-sm col-12">
      <!-- LOGO -->
      <div class="row justify-start">
        <div class="col-12" style="height: 100px; max-width: 330px">
          <q-img
            :src="checkLogo(data?.Division)"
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
              style="font-size: x-small"
            >
              {{ language == "ENGLISH" ? "Name of Employee:" : "Pangalan:" }}
              {{ data?.Wname }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{ language == "ENGLISH" ? "Branch:" : "Sangay:" }}
              {{ data?.Division }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH" ? "Entry Position:" : "Unang Posisyon:"
              }}
              {{ data?.entry_position }}
            </div>

            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH"
                  ? "Date Hired:"
                  : "Araw ng pagkakatanggap:"
              }}
              {{ data?.dHired }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH"
                  ? "Years in Service:"
                  : "Taon sa Serbisyo:"
              }}
              {{ data?.lengthofservice }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH"
                  ? "Salary Upon Entry:"
                  : "Panimulang Sahod:"
              }}
              {{ ParseCurrency(+data?.entry_salary) }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              Immediate Supervisor: {{ data?.Supervisor }}
            </div>
            <div
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              Email Address: {{ data?.email }}
            </div>
          </div>
        </div>

        <div class="col-6">
          <div style="text-align: left; text-justify: inter-word">
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{ language == "ENGLISH" ? "Gender:" : "Kasarian:" }}
              {{ data?.Sex }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH" ? "Position Level:" : "Antas ng posisyon:"
              }}
              {{ levels[data?.levelid] }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{ language == "ENGLISH" ? "Department:" : "Departamento:" }}
              {{ data?.Department }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH" ? "Exit Position:" : "Huling Posisyon:"
              }}
              {{ data?.Positn }}
            </span>

            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH" ? "Separation Date:" : "Araw ng pagliban:"
              }}
              {{ data?.separation }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              {{
                language == "ENGLISH" ? "Salary Upon Leaving:" : "Huling Sahod:"
              }}
              {{ ParseCurrency(+data?.bsamt) }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              Manager:{{ data?.Manager }}
            </span>
            <span
              class="row q-px-sm sub-header text-weight-bold"
              style="font-size: x-small"
            >
              Contact Number:{{ data?.contact_number }}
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
              language == "ENGLISH" ? "I. Interview Notes" : "I. MGA KATANUNGAN"
            }}
          </div>
          <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
        </div>
      </div>
      <!-- QUESTIONS -->
      <div class="row q-pt-sm col-12 q-pa-md">
        <!-- 1 -->
        <div class="col-12 q-pt-sm">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][1].question
          }}</span>
          <div class="row">
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 1"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Heatlh reason/s
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 5"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Further Studies
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 2"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Another Job/s
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 6"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Transportation Difficulties
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 3"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Retirement
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 7"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Dissatisfied with pay
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 4"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Lack of promotion
            </div>
            <div class="col-6 text-center">
              <q-avatar
                v-if="data?.check1 == 8"
                icon="done"
                color="green"
                text-color="white"
                size="24px"
              />
              Others: Please Specify
            </div>
          </div>
          <div class="row">
            <span class="col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question1 }}
            </span>
          </div>
        </div>

        <!-- 2 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][2].question
          }}</span>
          <!-- NEW COMPANY DETAILS -->
          <div class="row">
            <span class="q-pt-sm col-3 q-pa-lg text-weight-bold text-italic">
              {{ data?.company }}
            </span>

            <span class="q-pt-sm col-3 q-pa-lg text-weight-bold text-italic">
              {{ data?.address }}
            </span>
            <span class="q-pt-sm col-3 q-pa-lg text-weight-bold text-italic">
              {{ data?.job }}
            </span>
            <span class="q-pt-sm col-3 q-pa-lg text-weight-bold text-italic">
              {{ data?.rate }}
            </span>
          </div>
        </div>
        <!-- 3 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][3].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question3 }}
            </span>
          </div>
        </div>
        <!-- 4 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][4].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question4 }}
            </span>
          </div>
        </div>
        <!-- 5 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][5].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question5 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--6 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][6].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question6 }}
            </span>
          </div>
        </div>
        <!-- 7 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][7].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio7 }}
            </span>
          </div>
        </div>
        <!-- 8 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][8].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio8 }}
            </span>
          </div>
        </div>
        <!-- 9 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][9].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio9 + ", " + data?.question9 }}
            </span>
          </div>
        </div>
        <!--10 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][10].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question10 }}
            </span>
          </div>
        </div>
        <!--11 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][11].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio11 }}
            </span>
          </div>
        </div>
        <!--12 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][12].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio12 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--13 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][13].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio13 }}
            </span>
          </div>
        </div>
        <!--14 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][14].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio14 }}
            </span>
          </div>
        </div>
        <!--15 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][15].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question15 }}
            </span>
          </div>
        </div>
        <!--16 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][16].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question16 }}
            </span>
          </div>
        </div>
        <!--17 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][17].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio17 }}
            </span>
          </div>
        </div>
        <!--18 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][18].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question18 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--19 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][19].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio19 }}
            </span>
          </div>
        </div>
        <!--20 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][20].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio20 + ", " + data?.question20 }}
            </span>
          </div>
        </div>
        <!--21 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][21].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio21 }}
            </span>
          </div>
        </div>
        <!--22 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][22].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio22 + ", " + data?.question22 }}
            </span>
          </div>
        </div>
        <!--23 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][23].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question23 }}
            </span>
          </div>
        </div>
        <!--24 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][24].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio24 + ", " + data?.question24 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--25 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][25].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio25 }}
            </span>
          </div>
          <div class="q-pa-sm text-weight-bold">
            {{
              language == "ENGLISH"
                ? "How would you rate your immediate supervisor/officer in terms of the following:"
                : "Paano mo susukatin ang iyong superior tungkol sa mga sumusunod:"
            }}
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Job Knowledge:"
                      : "Kaalaman sa Trabaho:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.job25 == 'Very Good' || data?.job25 == 'Labis'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Very Good" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.job25 == 'Adequate' || data?.job25 == 'Sapat'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.job25 == 'Lacking' || data?.job25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Concern for Work:"
                      : "Malasakit sa Trabaho:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.work25 == 'High' || data?.work25 == 'Labis'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "High" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.work25 == 'Adequate' || data?.work25 == 'Sapat'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.work25 == 'Poor' || data?.work25 == 'Poor'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Poor" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Human Relations Skills:"
                      : "Kakayahan sa Pakikisama:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.skills25 == 'Very Good' || data?.skills25 == 'Labis'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Very Good" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.skills25 == 'Adequate' || data?.skills25 == 'Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.skills25 == 'Lacking' ||
                      data?.skills25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Concern for Workers:"
                      : "Malasakit sa Empleyado"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="data?.worker25 == 'High' || data?.worker25 == 'Labis'"
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "High" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.worker25 == 'Adequate' || data?.worker25 == 'Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.worker25 == 'Lacking' ||
                      data?.worker25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Leadership Skills:"
                      : "Kakayahan sa Pamumuno:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.leader25 == 'Very Good' || data?.leader25 == 'Labis'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Very Good" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.leader25 == 'Adequate' || data?.leader25 == 'Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.leader25 == 'Lacking' ||
                      data?.leader25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Supervisory Skills:"
                      : "Kakayahan sa Pangangasiwa:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.super25 == 'Very Good' || data?.super25 == 'Labis'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Very Good" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.super25 == 'Adequate' || data?.super25 == 'Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.super25 == 'Lacking' ||
                      data?.super25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>
          <div
            class="row q-pa-sm rounded-borders q-gutter-md flex justify-start"
          >
            <div class="col-12">
              <div class="row">
                <div class="col-3 q-px-sm text-weight-bold">
                  {{
                    language == "ENGLISH"
                      ? "Administration Skills:"
                      : "Kakayahan sa Pamamahala:"
                  }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.admin25 == 'Very Good' || data?.admin25 == 'Labis'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Very Good" : "Labis" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.admin25 == 'Adequate' || data?.admin25 == 'Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Adequate" : "Sapat" }}
                </div>
                <div class="col-2 text-center">
                  <q-avatar
                    v-if="
                      data?.admin25 == 'Lacking' ||
                      data?.admin25 == 'Hindi Sapat'
                    "
                    icon="done"
                    color="green"
                    text-color="white"
                    size="24px"
                  />
                  {{ language == "ENGLISH" ? "Lacking" : "Hindi Sapat" }}
                </div>
              </div>
            </div>
          </div>

          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question25 }}
            </span>
          </div>
        </div>
        <!--26 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][26].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio26 }}
            </span>
          </div>
        </div>
        <!--27 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][27].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio27 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--28 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][28].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio28 }}
            </span>
          </div>
        </div>
        <!--29 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][29].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question29 }}
            </span>
          </div>
        </div>
        <!--30 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][30].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio30 }}
            </span>
          </div>
        </div>
        <!--31 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][31].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio31 }}
            </span>
          </div>
        </div>
        <!--32 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][32].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio32 + ", " + data?.question32 }}
            </span>
          </div>
        </div>
        <!--33 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][33].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question33 }}
            </span>
          </div>
        </div>
        <!--34 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][34].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question34 }}
            </span>
          </div>
        </div>
        <!-- REPEATING HEADER -->
        <div class="col-12 break-after">
          <q-separator />
        </div>
        <!-- LOGO -->
        <div class="col-12">
          <div style="height: 100px; max-width: 330px">
            <q-img
              :src="checkLogo(data?.Division)"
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
        <!-- REPEATING HEADER -->
        <!--35 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][35].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio35 + ", " + data?.question35 }}
            </span>
          </div>
        </div>
        <!--36 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][36].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio36 + ", " + data?.question36 }}
            </span>
          </div>
        </div>
        <!--37 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][37].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.radio37 + ", " + data?.question37 }}
            </span>
          </div>
        </div>
        <!--38 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][38].question
          }}</span>
          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question38 }}
            </span>
          </div>
        </div>
        <!--39 -->
        <div class="col-12 q-pt-md">
          <span class="text-weight-bold" style="font-size: medium">{{
            questions[language][39].question
          }}</span>

          <div class="row">
            <span class="q-px-sm col-12 q-pa-lg text-weight-bold text-italic">
              {{ data?.question39 }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.break-after {
  page-break-after: always;
}
</style>
