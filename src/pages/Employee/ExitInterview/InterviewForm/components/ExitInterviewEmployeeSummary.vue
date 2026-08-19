<script setup>
import { checkLogo } from "src/hooks/companyLogos";
import { ParseCurrency } from "src/hooks/peso-formatter";
import { makeDateReadableBasic } from "src/hooks/dateTimeFormatter";

defineProps({
  data: Object,
  language: String,
});

const levels = {
  1: "Executive",
  2: "Manager",
  3: "Supervisor",
  4: "Rank & File",
  4.1: "Consultant",
};
</script>

<template>
  <div class="q-px-md col-12">
    <div class="row justify-start">
      <div class="col-12" style="height: 100px; max-width: 330px">
        <q-img
          :src="checkLogo(data.Division)"
          style="height: 100px; max-width: 330px"
          fit="scale-down"
        />
      </div>
    </div>
  </div>

  <div class="q-px-md q-pt-sm col-12">
    <div class="row justify-start">
      <div class="col-1 bg-grey-7 q-pa-sm"></div>
      <div class="col-11 bg-grey-5 q-pa-sm text-weight-bolder">
        EXIT INTERVIEW FORM
      </div>
    </div>
  </div>

  <div class="q-px-md q-pt-sm row col-12">
    <div class="col-6">
      <div style="text-align: left; text-justify: inter-word">
        <div
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{ language == "ENGLISH" ? "Name of Employee:" : "Pangalan:" }}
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
          {{ language == "ENGLISH" ? "Entry Position:" : "Unang Posisyon:" }}
          {{ data.entry_position }}
        </div>
        <div
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{
            language == "ENGLISH" ? "Date Hired:" : "Araw ng pagkakatanggap:"
          }}
          {{ makeDateReadableBasic(data.dHired) }}
        </div>
        <div
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{
            language == "ENGLISH" ? "Years in Service:" : "Taon sa Serbisyo:"
          }}
          {{ data.lengthofservice }}
        </div>
        <div
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{
            language == "ENGLISH" ? "Salary Upon Entry:" : "Panimulang Sahod:"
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
          {{ language == "ENGLISH" ? "Position Level:" : "Antas ng posisyon:" }}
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
          {{ language == "ENGLISH" ? "Exit Position:" : "Huling Posisyon:" }}
          {{ data.Positn }}
        </span>
        <span
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{ language == "ENGLISH" ? "Separation Date:" : "Araw ng pagliban:" }}
          {{ makeDateReadableBasic(data.separation) }}
        </span>
        <span
          class="row q-px-sm sub-header text-weight-bold"
          style="font-size: small"
        >
          {{ language == "ENGLISH" ? "Salary Upon Leaving:" : "Huling Sahod:" }}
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

  <div class="q-px-md q-pt-sm col-12">
    <div class="row justify-start">
      <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
      <div class="col-12 q-pa-sm text-weight-bolder" style="font-size: large">
        {{ language == "ENGLISH" ? "I. Interview Notes" : "I. MGA KATANUNGAN" }}
      </div>
      <div class="col-12 bg-grey-5 q-pa-xs text-weight-bolder"></div>
    </div>
  </div>
</template>
