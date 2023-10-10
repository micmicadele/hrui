<script setup>
import { toRefs, ref } from "vue";
import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import ConstructionLogo from "src/assets/egcdc_logo.jpg";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  data: Object,
  reportType: String,
});

const { data, reportType } = toRefs(props);

const logos = {
  Chapels: ChapelsLogo,
  KIA: PLMLogo,
  Ventures: VenturesLogo,
  Gardens: GardensLogo,
  Crematory: CrematoryLogo,
  Construction: ConstructionLogo,
};

const checkLogo = (brName) => {
  var branch = brName;

  if (branch == "Eternal Chapels - Batangas") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Divisoria") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Naga") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cagayan De Oro") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cabuyao") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Cabanatuan") {
    return logos["Chapels"];
  } else if (branch == "Eternal Chapels - Head Office") {
    return logos["Chapels"];
  } else if (branch == "KIA - Batangas") {
    return logos["KIA"];
  } else if (branch == "Batangas Ventures") {
    return logos["Ventures"];
  } else if (branch == "Eternal Crematory - Head Office") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Baesa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Balagtas") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Binan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Cabanatuan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Cagayan De Oro") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Dagupan") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Lipa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Naga") {
    return logos["Crematory"];
  } else if (branch == "Eternal Crematory - Sta. Rosa") {
    return logos["Crematory"];
  } else if (branch == "Eternal Construction - Baesa") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Batangas") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Binan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cabanatuan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cabuyao") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Cagayan De Oro") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Concepcion") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Dagupan") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Lipa") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Naga") {
    return logos["Construction"];
  } else if (branch == "Eternal Construction - Sta. Rosa") {
    return logos["Construction"];
  } else {
    return logos["Gardens"];
  }
};
</script>

<template>
  <div class="col-12 q-pa-sm">
    <!--HEADER OF FORM-->
    <div class="q-px-md q-pt-sm col-12">
      <div class="row justify-start">
        <div class="col-1 bg-grey-8 q-pa-sm"></div>

        <div class="col-11 bg-grey-5 q-pa-sm text-weight-bolder">
          APPLICANT INFORMATION
        </div>
      </div>
    </div>
    <!-- LOGO and BRANCH ADDRESS -->
    <div class="q-px-md col-12">
      <div class="row justify-start">
        <div class="col-6 q-pa-sm" style="height: 80px; max-width: 300px">
          <q-img
            :src="checkLogo(data.branch)"
            style="height: 80px; max-width: 300px"
            fit="scale-down"
          />
        </div>
        <q-space />
        <!-- RS NUMBER AND DATE -->
        <div class="q-px-md q-pt-xs col-6">
          <div class="row justify-start col-12">
            <div class="col-7"></div>
            <q-space />
            <div class="col-5 text-weight-bolder">
              <table class="table" style="border: 1px solid black; width: 100%">
                <tr>
                  <th class="q-pa-xs bg-black text-white">MRF No:</th>
                  <th class="q-pa-xs">{{ data.mrfID }}</th>
                </tr>
                <tr>
                  <th class="q-pa-xs bg-black text-white">Applicant No:</th>
                  <th class="q-pa-xs">{{ data.id }}</th>
                </tr>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- INFO -->

    <!-- General Information -->
    <div class="q-px-md q-pt-md col-12">
      <div class="row justify-start">
        <div class="col-4 bg-grey-7 q-pa-sm text-center">
          <span class="text-bold">GENERAL INFORMATION </span>
        </div>
        <div class="col-8 q-pt-xs"></div>
        <div class="q-px-md col-12" style="border-style: solid">
          <!-- FName -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Full Name </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.firstName +
                    " " +
                    (data?.middleName ? data.middleName : "") +
                    " " +
                    data.lastName
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- Position -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Position Applied for</span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.position }}</span>
              </span>
            </div>
          </div>
          <!-- Branch -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Branch</span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.branch }}</span>
              </span>
            </div>
          </div>
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Salary</span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{ data?.salary ? data.salary : "NO INDICATED SALARY" }}</span
                >
              </span>
            </div>
          </div>
          <!-- REMARKS -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Additional Remarks</span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data?.remarks ? data.remarks : "NO REMARKS" }}</span
                >
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Application Status -->
    <div class="q-px-md q-pt-md col-12">
      <div class="row justify-start">
        <div class="col-4 bg-grey-7 q-pa-sm text-center">
          <span class="text-bold">APPLICATION STATUS </span>
        </div>
        <div class="col-8 q-pt-xs"></div>
        <div class="q-px-md col-12" style="border-style: solid">
          <!-- Sex -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">HR Interview </span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data.hrInterview }}</span
                >
              </span>
            </div>
          </div>
          <!-- Interview -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">HR Interview Date </span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.interviewDate
                      ? makeDateReadable(data.interviewDate)
                      : ""
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- Dep head -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Department Head Interview </span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data.deptHeadInterview }}</span
                >
              </span>
            </div>
          </div>
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Department Head Interview Date</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.deptHeadInterviewDate
                      ? makeDateReadable(data.deptHeadInterviewDate)
                      : ""
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- President -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">President Approval Date </span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.presidentApprovalDate
                      ? makeDateReadable(data.presidentApprovalDate)
                      : ""
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- Pre Emp -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Pre-Employment Date</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.preEmpDate ? makeDateReadable(data.preEmpDate) : ""
                  }}</span
                >
              </span>
            </div>
          </div>

          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Pre-Employment Status</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data.preEmpStatus }}</span
                >
              </span>
            </div>
          </div>
          <!-- BI -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Background Investigation Status</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.BIreport }}</span>
              </span>
            </div>
          </div>
          <!-- Hiring -->
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Target Hiring Date</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.targetHiringdate
                      ? makeDateReadable(data.targetHiringdate)
                      : ""
                  }}</span
                >
              </span>
            </div>
          </div>
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">Date Hired</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data.dateHired ? makeDateReadable(data.dateHired) : ""
                  }}</span
                >
              </span>
            </div>
          </div>
          <div class="row justify-start">
            <div class="col-5 q-pt-xs text-left">
              <span class="text-bold">No. of days the position was filled</span>
            </div>
            <div class="col-7 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data?.no_of_days
                      ? data.no_of_days +
                        (data?.no_of_days >= 2 ? " Days" : "Day")
                      : ""
                  }}</span
                >
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped>
table,
th,
td {
  border: 1px solid black;
  border-collapse: collapse;
}
</style>
