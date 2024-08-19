<script setup>
import GardensLogo from "src/assets/eg_logo.png";
import moment from "moment";
import { toRefs, ref } from "vue";
import { questions } from "src/pages/Employee/EntryInterview/InterviewForm/constants/questions";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

function countWhiteSpaces(str) {
  // Use a regular expression to match white spaces (spaces, tabs, and line breaks)
  const whiteSpaceMatches = str.match(/\s/g);
  // If there are matches, return the count; otherwise, return 0

  return whiteSpaceMatches?.length > 0 ? whiteSpaceMatches.length : 0;
}

const checkIfNegative = (value) => {
  if (value < 0) {
    return 0;
  }

  return value;
};
</script>
<template>
  <div class="row col-12 q-pt-md q-px-md" style="word-wrap: break-word">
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
        {{
          data.language == "english"
            ? "All opinions, comments and suggestions will be treated with utmost respect and confidentiality."
            : "Ang lahat ng opinyon, komento at suhestiyon ay mananatiling lihim at bibigyan respeto."
        }}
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
    <!-- 1 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][1].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q1?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q1.length - countWhiteSpaces(data.Q1)))
          )
        }}
      </p>
    </div>
    <!-- 2 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][2].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q2?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q2.length - countWhiteSpaces(data.Q2)))
          )
        }}
      </p>
    </div>
    <!-- 3 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][3].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q3?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q3.length - countWhiteSpaces(data.Q3)))
          )
        }}
      </p>
    </div>
    <!-- 4 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][4].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q4?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q4.length - countWhiteSpaces(data.Q4)))
          )
        }}
      </p>
    </div>
    <!-- 5 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][5].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q5?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q5.length - countWhiteSpaces(data.Q5)))
          )
        }}
      </p>
    </div>
    <div class="col-12 break-after">
      <q-separator />
    </div>
    <!-- 6 -->
    <div class="col-12 q-pt-xl q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][6].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q6?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q6.length - countWhiteSpaces(data.Q6)))
          )
        }}
      </p>
    </div>
    <!-- 7 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][7].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q7?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q7.length - countWhiteSpaces(data.Q7)))
          )
        }}
      </p>
    </div>
    <!-- 8 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][8].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q8?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q8.length - countWhiteSpaces(data.Q8)))
          )
        }}
      </p>
    </div>
    <!-- 9 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][9].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q9?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(255 - (data.Q9.length - countWhiteSpaces(data.Q9)))
          )
        }}
      </p>
    </div>
    <!-- 10 -->
    <div class="col-12 q-pt-md q-px-md">
      <span class="text-weight-bold" style="font-size: medium">{{
        questions[data.language][10].question
      }}</span>
      <p style="font-size: small; text-decoration: underline">
        {{
          data.Q10?.trim() +
          " &nbsp;".repeat(
            checkIfNegative(
              255 - (data.Q10.length - countWhiteSpaces(data.Q10))
            )
          )
        }}
      </p>
    </div>
  </div>
  <!-- ASSESSMENT -->
  <div class="row col-12 q-pt-xl">
    <div class="q-px-lg col-8" align="left">
      <p class="text-italic text-weight-bold">
        Date Posted:
        {{ moment(data.updated_at).format("dddd, MMMM Do YYYY") }}
      </p>
    </div>
    <div class="q-px-lg col-4">
      <p class="text-italic text-weight-bold">Interviewed By:</p>
      &nbsp; &nbsp; &nbsp;&nbsp;
      <div class="text-center" align="right">
        <q-separator />
        <p>Signature over printed name</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.break-after {
  page-break-after: always;
}
</style>
