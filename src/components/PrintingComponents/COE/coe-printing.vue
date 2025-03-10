<script setup>
import { toRefs, ref } from "vue";
import { getBusinessName } from "./hooks/business-name";
import { ParseCurrency } from "../../../hooks/peso-formatter";

const props = defineProps({
  data: Object,
  reportType: String,
});

const { data, reportType } = toRefs(props);
const { coe, employee } = data.value;

const DateDisplayFormat = (date, type = "long") => {
  const newDate = new Date(date);

  const data = newDate.toLocaleDateString("en-US", {
    month: type,
    day: "2-digit",
    year: "numeric",
  });

  return data;
};

const fullName = `${employee.prefixName} ${employee.fname.trim()} ${
  employee.mname.trim() != "" ? employee.mname.trim().substring(0, 1) + "." : ""
} ${employee.lname.trim()}${
  employee.suffix.trim() != "" ? " " + employee.suffix.trim() : ""
}`;

const newDate = new Date();
const date = newDate.getDate();
const lastDigitDate = date % 10;
const daySup =
  date >= 11 && date <= 13
    ? "th"
    : lastDigitDate === 1
    ? "st"
    : lastDigitDate === 2
    ? "nd"
    : lastDigitDate === 3
    ? "rd"
    : "th";

const month = newDate.toLocaleString("en-US", { month: "long" });
const year = newDate.getFullYear();

let amount = 0;
if (employee.payFreq === "Monthly" && +coe.type === 2) {
  amount = +employee.salary;
} else if (employee.payFreq === "Monthly" && +coe.type === 3) {
  amount = +employee.salary * 13;
} else if (employee.payFreq === "Semi-Monthly" && +coe.type === 2) {
  amount = +employee.salary * 26;
} else if (employee.payFreq === "Semi-Monthly" && +coe.type === 3) {
  amount = +employee.salary * 26 * 13;
}

// 1 without salary
// 2 with monthly
// 3 with annually
// 4 uncleared
// 5 cleared
const certificationContent = ref("");

if (coe.type == 2 || coe.type == 3) {
  const variableLine = coe.type == 2 ? "a monthly" : "an annual";
  certificationContent.value = `<div class="q-pl-xl">
  <p class="q-pl-xl"><span class="q-pl-xl">This is to certify that </span> <span class="text-bold text-uppercase">${fullName}</span> is a bonafide employee of
  <span class="text-bold text-uppercase">${getBusinessName(
    employee.busname.trim()
  )}</span>, from
 ${DateDisplayFormat(
   employee.dhired.trim()
 )} up to present as a ${employee.positn.trim()}, with ${variableLine} gross
 income of ${ParseCurrency(amount)}, inclusive of other benefits.</p>
  <p class="q-pl-xl"><span class="q-pl-xl">This certification </span> is being issued upon the request of ${
    employee.prefixName + " " + employee.lname
  } as
 requirement for ${
   employee.sex === "Male" ? "his" : "her"
 } ${coe.reason.toLowerCase()}.</p></div>
`;
} else if (coe.type == 4) {
  certificationContent.value = `<div class="q-pl-xl">
  <p class="q-pl-xl"><span class="q-pl-xl">This is to certify that </span><span class="text-bold text-uppercase">${fullName}</span> is a bonafide employee of
  <span class="text-bold text-uppercase">${getBusinessName(
    employee.busname.trim()
  )}</span>, from
  ${DateDisplayFormat(employee.dhired.trim())} up to ${DateDisplayFormat(
    employee.separatedate
      ? employee.separatedate.trim()
      : `${year}-${month}-${date}`
  )} as a ${employee.positn.trim()}.</p>
  <p class="q-pl-xl"><span class="q-pl-xl">This certification  </span> is being issued upon the request of ${
    employee.prefixName + " " + employee.lname
  }. On going checking of final pay, hence clearance is still on process.</p></div>
`;
} else if (coe.type == 5) {
  certificationContent.value = `<div class="q-pl-xl">
  <p class="q-pl-xl"><span class="q-pl-xl">This is to certify that </span> <span class="text-bold text-uppercase">${fullName}</span> has been employed with
  <span class="text-bold text-uppercase">${getBusinessName(
    employee.busname.trim()
  )}</span>, from ${DateDisplayFormat(employee.dhired.trim())} up to ${
    coe.type == 1
      ? "present"
      : DateDisplayFormat(
          employee.separatedate
            ? employee.separatedate.trim()
            : `${year}-${month}-${date}`
        )
  } as a ${employee.positn.trim()}.</p></div>
`;
} else if (coe.type == 1) {
  certificationContent.value = `<div class="q-pl-xl">
  <p class="q-pl-xl"><span class="q-pl-xl">This is to certify that </span> <span class="text-bold text-uppercase">${fullName}</span> has been employed with
  <span class="text-bold text-uppercase">${getBusinessName(
    employee.busname.trim()
  )}</span>, from ${DateDisplayFormat(employee.dhired.trim())} up to ${
    coe.type == 1
      ? "present"
      : DateDisplayFormat(
          employee.separatedate
            ? employee.separatedate.trim()
            : `${year}-${month}-${date}`
        )
  } as a ${employee.positn.trim()}.</p><p class="q-pl-xl"><span class="q-pl-xl">This certification </span>
    is being issued upon the request of ${
      employee.prefixName + " " + employee.lname
    } as
 requirement for ${
   employee.sex === "Male" ? "his" : "her"
 } ${coe.reason.toLowerCase()}.</p></div>
`;
}
</script>
<template>
  <div class="q-my-md" style="margin-top: 35%">
    <!-- Letter content -->
    <p class="header text-h5">CERTIFICATION</p>
    <div class="q-pl-xl" align="left">
      <p class="q-pl-xl">To Whom May It Concern:</p>
    </div>
    <div
      class="q-pl-sm q-pt-md q-pr-xl"
      align="left"
      style="text-align: justify; text-justify: inter-word"
      v-html="certificationContent"
    ></div>
  </div>
  <div class="q-pl-xl" align="left">
    <div class="q-pl-xl">
      <p class="q-pl-xl">
        <span class="q-pl-sm"
          >Done in Makati City this {{ date }}{{ daySup }} day of {{ month }},
          {{ year }}.</span
        >
      </p>
    </div>
  </div>
  <div class="q-pr-xl q-pt-md" align="right">
    <p class="q-pr-xl text-bold text-uppercase">
      MS. {{ employee.hrmd.trim() }}
    </p>
    <div class="q-pr-xl" style="margin-top: -15px">
      <p class="q-pr-xl">{{ employee.hrmd_pos.trim() }}</p>
    </div>
  </div>
</template>

<style scoped>
/* Add any custom styles here if needed */

.header {
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
  letter-spacing: 10px;
}

.text-bold text-uppercase {
  font-weight: bold;
}
</style>
