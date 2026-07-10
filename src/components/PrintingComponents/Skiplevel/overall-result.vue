<script setup>
import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";

import { toRefs, ref } from "vue";
import moment from "moment";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);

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
    <div class="text-center col-12">
      <p class="header text-h5">SKIP LEVEL ASSESSMENT</p>
      <p class="sub-header text-subtitle2">
        {{ data.period }} of {{ data.year }}
      </p>
    </div>

    <div align="left">
      <div style="text-align: center; text-justify: inter-word">
        <span
          class="q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          EVALUATEE:
          {{ data.evaluee_name }}</span
        >
        <p class="text-overline">{{ data.positn }}</p>
      </div>
    </div>

    <!-- ASSESSMENT -->
    <div class="q-px-sm col-12">
      <div class="row justify-center">
        <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
          <span>As a Manager</span> <q-space />
          <span
            >A - Does this very well. &nbsp; B - Being done. &nbsp; C - Needs
            more of this.</span
          >
        </div>
      </div>
      <!-- GROUP 1 -->
      <div class="row justify-start">
        <!-- Question 1 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q1_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q1_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q1_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">1.</span>
          <span
            >Communicates clearly what i should do and what is expected.</span
          >
        </div>
        <!-- 2 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q2_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q2_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q2_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">2.</span>
          <span>Does not over delegate or under delegate.</span>
        </div>
        <!-- 3-->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q3_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q3_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q3_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">3.</span>
          <span>Meets us regularly and runs meetings productively.</span>
        </div>
        <!-- 4 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q4_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q4_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q4_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">4.</span>
          <span>Asks for our opinion and concerns on our job.</span>
        </div>
        <!-- 5 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q5_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q5_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q5_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">5.</span>
          <span
            >Rewards good performance and points out bad performance as it
            is.</span
          >
        </div>
        <!--6 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G1Q6_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G1Q6_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G1Q6_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">6.</span>
          <span>Decisive in making decisions.</span>
        </div>
      </div>
    </div>
    <!-- part 2 -->
    <div class="q-px-sm col-12">
      <div class="row justify-center">
        <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
          <span>As a Leader</span> <q-space />
          <span
            >A - Does this very well. &nbsp; B - Being done. &nbsp; C - Needs
            more of this.</span
          >
        </div>
      </div>
      <!-- GROUP 2 -->
      <div class="row justify-start">
        <!-- Question 1 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G2Q1_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G2Q1_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G2Q1_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">1.</span>
          <span>His/her style or method motivates me to perform well.</span>
        </div>
        <!-- 2 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G2Q2_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G2Q2_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G2Q2_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">2.</span>
          <span>Checks every now and then on how I am doing as a person.</span>
        </div>
        <!-- 3-->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G2Q3_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G2Q3_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G2Q3_count_C }}
            </div>
          </div>
        </div>
        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">3.</span>
          <span>Ensures good relationships among team members.</span>
        </div>
        <!-- 4 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G2Q4_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G2Q4_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G2Q4_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">4.</span>
          <span
            >Shares personal growth experience or strategies for our
            growth.</span
          >
        </div>
        <!-- 5 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G2Q5_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G2Q5_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G2Q5_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">5.</span>
          <span>An example of a hard working employee.</span>
        </div>
      </div>
    </div>

    <!-- part 3 -->
    <div class="q-px-sm col-12">
      <div class="row justify-center">
        <div class="col-12 bg-blue-8 q-pa-sm text-weight-bolder text-white">
          <span>As a Person</span> <q-space />
          <span
            >A - Does this very well. &nbsp; B - Being done. &nbsp; C - Needs
            more of this.</span
          >
        </div>
      </div>
      <!-- GROUP 1 -->
      <div class="row justify-start">
        <!-- Question 1 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G3Q1_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G3Q1_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G3Q1_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">1.</span>
          <span>Considerate of employees personal concerns/situations.</span>
        </div>
        <!-- 2 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G3Q2_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G3Q2_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G3Q2_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">2.</span>
          <span>Fair in dealing with each employee.</span>
        </div>
        <!-- 3-->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G3Q3_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G3Q3_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G3Q3_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">3.</span>
          <span>Can be approached for personal concerns.</span>
        </div>
        <!-- 4 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G3Q4_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G3Q4_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G3Q4_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">4.</span>
          <span>Likeable, mingles with us employees.</span>
        </div>
        <!-- 5 -->
        <div class="div-border col-3 blue-grey-13 q-pa-sm text-weight-bolder">
          <div class="row">
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>A:</span>
              {{ data.G3Q5_count_A }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>B:</span>
              {{ data.G3Q5_count_B }}
            </div>
            <div
              class="div-border text-center col-4 blue-grey-13 text-weight-bolder"
            >
              <span>C:</span>
              {{ data.G3Q5_count_C }}
            </div>
          </div>
        </div>

        <div class="div-border col-9 blue-grey-13 q-pa-sm text-weight-bolder">
          <span class="text-weght-bold">5.</span>
          <span>Treats us with respect.</span>
        </div>
      </div>
      <p class="text-italic text-weight-bold">
        Date Posted:
        {{ moment(data.updated_at).format("dddd, MMMM Do YYYY") }}
      </p>
    </div>
  </div>
</template>

<style scoped>
div {
  font-size: small;
}
.div-border {
  border: 1px solid;
}
</style>
