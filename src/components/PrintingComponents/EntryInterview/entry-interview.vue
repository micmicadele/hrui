<script setup>
import GardensLogo from "src/assets/eg_logo.png";
import moment from "moment";
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <div class="row">
    <div class="row col-12 q-pa-md">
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

      <!-- 1 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >1. Did your job turn out to be as expected it would be when you were
          being hired? How did the reality differ from your expectations when
          you first joined?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q1 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 2 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >2. What improvements could be made to the way you were oriented and
          trained for your role?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q2 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 3 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >3. What areas would you like additional training or help with?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q3 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 4 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >4. Are you getting enough feedback? Are you clear on what’s expected
          of you and how you’re doing?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q4 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 5 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >5. How’s your workload?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q5 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 6 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >6. Are there any policies or rules here that seem silly or
          frustrating to you? Are there any obstacles that make doing your job
          more difficult?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q6 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 7 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >7. Is there anything that would improve your quality of life at
          work?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q7 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 8 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >8. What can you say or how will you describe your immediate
          supervisor, department/branch head and co-employees?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q8 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 9 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >9. How would you rate HRMD in terms of handling employees’ welfare
          and benefits? Why?</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q9 }}</span
            >
          </p>
        </div>
      </div>
      <!-- 10 -->
      <div class="col-12 q-pa-md">
        <span class="text-weight-bold" style="font-size: medium"
          >10. Other comments and suggestions.</span
        >
        <div>
          <p>
            <span
              style="
                text-decoration: underline;
                font-size: medium;
                word-break: normal;
              "
              >{{ data.Q10 }}</span
            >
          </p>
        </div>
      </div>
    </div>
    <!-- ASSESSMENT -->
    <div class="q-px-lg col-12">
      <p class="text-italic text-weight-bold">
        Date Posted:
        {{ moment(data.updated_at).format("dddd, MMMM Do YYYY") }}
      </p>
    </div>
  </div>
</template>
