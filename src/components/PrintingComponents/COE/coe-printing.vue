<script setup>
import { toRefs, ref } from "vue";

const props = defineProps({
  data: Object,
  reportType: String,
});

const { data, reportType } = toRefs(props);
const { coe, employee } = data.value;

const getBusinessName = (brName) => {
  var branch = brName;

  if (branch == "Eternal Chapels - Batangas") {
    return "Eternal Chapels and Mortuary Corporation - Batangas";
  } else if (branch == "Eternal Chapels - Divisoria") {
    return "Eternal Chapels and Mortuary Corporation - Divisoria";
  } else if (branch == "Eternal Chapels - Naga") {
    return "Eternal Chapels and Mortuary Corporation - Naga";
  } else if (branch == "Eternal Chapels - Cagayan De Oro") {
    return "Eternal Chapels and Mortuary Corporation - Cagayan De Oro";
  } else if (branch == "Eternal Chapels - Cabuyao") {
    return "Eternal Chapels and Mortuary Corporation - Cabuyao";
  } else if (branch == "Eternal Chapels - Cabanatuan") {
    return "Eternal Chapels and Mortuary Corporation - Cabanatuan";
  } else if (branch == "Eternal Chapels - Head Office") {
    return "Eternal Chapels and Mortuary Corporation - Head Office";
  } else if (branch == "KIA - Batangas") {
    return "Prime Legacy Motors Inc.";
  } else if (branch == "Batangas Ventures") {
    return "Batangas Ventures Properties and Management Corporation";
  } else if (branch == "Eternal Crematory - Head Office") {
    return "Eternal Crematory Corporation - Head Office";
  } else if (branch == "Eternal Crematory - Baesa") {
    return "Eternal Crematory Corporation - Baesa";
  } else if (branch == "Eternal Crematory - Balagtas") {
    return "Eternal Crematory Corporation - Balagtas";
  } else if (branch == "Eternal Crematory - Binan") {
    return "Eternal Crematory Corporation - Binan";
  } else if (branch == "Eternal Crematory - Cabanatuan") {
    return "Eternal Crematory Corporation - Cabanatuan";
  } else if (branch == "Eternal Crematory - Cagayan De Oro") {
    return "Eternal Crematory Corporation - Cagayan De Oro";
  } else if (branch == "Eternal Crematory - Dagupan") {
    return "Eternal Crematory Corporation - Dagupan";
  } else if (branch == "Eternal Crematory - Lipa") {
    return "Eternal Crematory Corporation - Lipa";
  } else if (branch == "Eternal Crematory - Naga") {
    return "Eternal Crematory Corporation - Naga";
  } else if (branch == "Eternal Crematory - Sta. Rosa") {
    return "Eternal Crematory Corporation - Sta. Rosa";
  } else if (branch == "Eternal Construction - Baesa") {
    return "Eternal Construction - Baesa";
  } else if (branch == "Eternal Construction - Batangas") {
    return "Eternal Construction - Batangas";
  } else if (branch == "Eternal Construction - Binan") {
    return "Eternal Construction - Binan";
  } else if (branch == "Eternal Construction - Cabanatuan") {
    return "Eternal Construction - Cabanatuan";
  } else if (branch == "Eternal Construction - Cabuyao") {
    return "Eternal Construction - Cabuyao";
  } else if (branch == "Eternal Construction - Cagayan De Oro") {
    return "Eternal Construction - Cagayan De Oro";
  } else if (branch == "Eternal Construction - Concepcion") {
    return "Eternal Construction - Concepcion";
  } else if (branch == "Eternal Construction - Dagupan") {
    return "Eternal Construction - Dagupan";
  } else if (branch == "Eternal Construction - Lipa") {
    return "Eternal Construction - Lipa";
  } else if (branch == "Eternal Construction - Naga") {
    return "Eternal Construction - Naga";
  } else if (branch == "Eternal Construction - Sta. Rosa") {
    return "Eternal Construction - Sta. Rosa";
  } else if (branch == "Eternal Gardens - Head Office") {
    return "Eternal Gardens Memorial Park Corporation - Head Office";
  } else if (branch == "Eternal Gardens - Baesa") {
    return "Eternal Gardens Memorial Park Corporation - Baesa";
  } else if (branch == "Eternal Gardens - Sta. Rosa") {
    return "Eternal Gardens Memorial Park Corporation - Sta. Rosa";
  } else if (branch == "Eternal Gardens - Dagupan") {
    return "Eternal Gardens Memorial Park Corporation - Dagupan";
  } else if (branch == "Eternal Gardens - Batangas") {
    return "Eternal Gardens Memorial Park Corporation - Batangas";
  } else if (branch == "Eternal Gardens - Lipa") {
    return "Eternal Gardens Memorial Park Corporation - Lipa";
  } else if (branch == "Eternal Gardens - Cabanatuan") {
    return "Eternal Gardens Memorial Park Corporation - Cabanatuan";
  } else if (branch == "Eternal Gardens - Binan") {
    return "Eternal Gardens Memorial Park Corporation - Binan";
  } else if (branch == "Eternal Gardens - Naga") {
    return "Eternal Gardens Memorial Park Corporation - Naga";
  } else if (branch == "Eternal Gardens - Concepcion") {
    return "Eternal Gardens Memorial Park Corporation - Concepcion";
  } else if (branch == "Eternal Gardens - Cabuyao") {
    return "Eternal Gardens Memorial Park Corporation - Cabuyao";
  } else if (branch == "Eternal Gardens - Cagayan De Oro") {
    return "Eternal Gardens Memorial Park Corporation - Cagayan De Oro";
  } else if (branch == "Eternal Gardens - Opol, Misamis Oriental") {
    return "Eternal Gardens Memorial Park Corporation - Opol, Misamis Oriental";
  } else if (branch == "Eternal Gardens - Pacol") {
    return "Eternal Gardens Memorial Park Corporation - Pacol";
  }
};

const DateDisplayFormat = (date, type = "long") => {
  const newDate = new Date(date);

  const data = newDate.toLocaleDateString("en-US", {
    month: type,
    day: "2-digit",
    year: "numeric",
  });

  return data;
};

const ParseCurrency = (num) => {
  if (
    typeof num === undefined ||
    num === NaN ||
    num === "" ||
    num === undefined ||
    typeof num === NaN
  )
    return `0.00`;

  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "PHP",
  });

  return formatter.format(num);
};

const fullName = `${employee.prefixName} ${employee.fname.trim()} ${
  employee.mname.trim() != "" ? employee.mname.trim().substring(0, 1) + "." : ""
} ${employee.lname.trim()}`;

let daySup = "";
const newDate = new Date();
const month = newDate.toLocaleString("en-US", { month: "long" });
const date = `${newDate.getDate()}`;
const year = newDate.getFullYear();

const lastDigitDate = date.substring(-1);
if (+lastDigitDate == 1) {
  daySup = "st";
} else if (+lastDigitDate == 2) {
  daySup = "nd";
} else if (+lastDigitDate == 3) {
  daySup = "rd";
} else {
  daySup = "th";
}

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
} else if (coe.type == 5 || coe.type == 1) {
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
    <p class="q-pr-xl text-bold text-uppercase">MS. EVAN ROJALES-MOJICA</p>
    <div class="q-pr-xl">
      <p class="q-pr-xl">HRMD MANAGER</p>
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
