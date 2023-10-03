<script setup>
import { toRefs, ref } from "vue";
import ChapelsLogo from "src/assets/chapels.jpg";
import PLMLogo from "src/assets/primelegacy.png";
import VenturesLogo from "src/assets/batven.jpg";
import GardensLogo from "src/assets/eg_logo.png";
import CrematoryLogo from "src/assets/ecc_logo.png";
import ConstructionLogo from "src/assets/egcdc_logo.jpg";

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
          MANPOWER REQUISITION FORM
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
        <div class="col-5 q-pt-lg">
          <span class="text-bold">{{ data.branch }}</span
          ><br />
          <span class="text-weight-light">{{ data.BrAddress }} </span>
        </div>
      </div>
    </div>
    <!-- RS NUMBER AND DATE -->
    <div class="q-px-md q-pt-xs col-12">
      <div class="row justify-start">
        <div class="col-9"></div>
        <q-space />
        <div class="col-3 text-weight-bolder">
          <table class="table" style="border: 1px solid black; width: 100%">
            <tr>
              <th class="q-pa-xs bg-black text-white">No:</th>
              <th class="q-pa-xs">{{ data.rsno }}</th>
            </tr>
            <tr>
              <th class="q-pa-xs bg-black text-white">Date:</th>
              <th class="q-pa-xs">{{ data.rsdate }}</th>
            </tr>
          </table>
        </div>
      </div>
    </div>
    <!-- INFO -->
    <div class="q-px-md q-pb-md col-12">
      <div class="row justify-start">
        <!-- Position -->
        <div class="col-2 q-pt-xs text-left">
          <span class="text-bold">Position </span>
        </div>
        <div class="col-10 q-pt-xs">
          <span class="text-weight-normal"
            ><span class="text-weight-bolder">: {{ data.position }}</span></span
          >
        </div>
        <!-- Dept -->
        <div class="col-2 q-pt-xs text-left">
          <span class="text-bold">Department </span>
        </div>
        <div class="col-10 q-pt-xs">
          <span class="text-weight-normal"
            ><span class="text-weight-bolder"
              >: {{ data.department }}</span
            ></span
          >
        </div>
        <!-- Request for -->
        <div class="col-2 q-pt-xs text-left">
          <span class="text-bold">Request for </span>
        </div>
        <div class="col-10 q-pt-xs">
          <span class="text-weight-normal"
            ><span class="text-weight-bolder">: {{ data.branch }}</span></span
          >
        </div>
        <!-- Purpose -->
        <div class="col-2 q-pt-xs text-left">
          <span class="text-bold">Purpose </span>
        </div>
        <div class="col-10 q-pt-xs">
          <span class="text-weight-normal"
            ><span class="text-weight-bolder">: {{ data.purpose }}</span></span
          >
        </div>
        <!-- Nature -->
        <div class="col-2 q-pt-xs text-left">
          <span class="text-bold">Nature </span>
        </div>
        <div class="col-10 q-pt-xs">
          <span class="text-weight-normal"
            ><span class="text-weight-bolder">: {{ data.nature }}</span></span
          >
        </div>
      </div>
    </div>

    <!-- General Information -->
    <div class="q-px-md q-pt-md col-12">
      <div class="row justify-start">
        <div class="col-4 bg-grey-7 q-pa-sm text-center">
          <span class="text-bold">GENERAL INFORMATION </span>
        </div>
        <div class="col-8 q-pt-xs"></div>
        <div class="q-px-md col-12" style="border-style: solid">
          <!-- Contractual -->
          <div class="row justify-start">
            <div class="col-2 q-pt-xs text-left">
              <span class="text-bold">Contractual </span>
            </div>
            <div class="col-10 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data.contractual }}</span
                >
              </span>
            </div>
          </div>
          <!-- Replacement -->
          <div class="row justify-start">
            <div class="col-2 q-pt-xs text-left">
              <span class="text-bold">Replacement </span>
            </div>
            <div class="col-10 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.replace }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Requirements -->
    <div class="q-px-md q-pt-md col-12">
      <div class="row justify-start">
        <div class="col-4 bg-grey-7 q-pa-sm text-center">
          <span class="text-bold">REQUIREMENTS </span>
        </div>
        <div class="col-8 q-pt-xs"></div>
        <div class="q-px-md col-12" style="border-style: solid">
          <!-- Sex -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Sex </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.gender }}</span>
              </span>
            </div>
          </div>
          <!-- Acad -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Academic Background </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder">: {{ data.academic }}</span>
              </span>
            </div>
          </div>
          <!-- Age Range-->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Age Range </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data?.age1
                      ? data.age1 + " - " + data.age2
                      : "NO AGE INDICATED"
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- Salary Range -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">Salary Range </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >:
                  {{
                    data?.salary
                      ? data.salary1 + " - " + data.salary2
                      : "NO SALARY INDICATED"
                  }}</span
                >
              </span>
            </div>
          </div>
          <!-- No. of Personnel Required -->
          <div class="row justify-start">
            <div class="col-3 q-pt-xs text-left">
              <span class="text-bold">No. of Personnel Required </span>
            </div>
            <div class="col-9 q-pt-xs">
              <span class="text-weight-normal"
                ><span class="text-weight-bolder"
                  >: {{ data.noofpersonnel }}</span
                >
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Work Experience Required  -->
    <div class="q-px-md q-pt-md q-pb-md col-12">
      <div class="row justify-start">
        <div class="col-12 bg-grey-7 q-pa-sm text-center">
          <span class="text-bold">WORK EXPERIENCE REQUIRED </span>
        </div>

        <div class="q-px-md q-pt-lg col-12" style="border-style: solid">
          <!-- Contractual -->
          <div class="row justify-start">
            <div class="col-12 q-pt-xs q-pb-lg">
              <span class="text-weight-normal q-pa-md">{{
                data?.contractual ? data.contractual : "NO DETAILS"
              }}</span>
              <span> <q-space /></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <q-space />
    <!-- SIGNATORIES -->
    <div class="q-px-md q-pt-lg col-12" style="position:bottom: 0; width: 100%">
      <div class="row justify-start">
        <div class="col-12 text-weight-bolder">
          <table
            class="table text-caption"
            style="
              border: 1px solid black;
              width: 100%;
              word-wrap: break-word;
              border-collapse: collapse;
            "
          >
            <tr>
              <th class="q-px-xs q-pb-xl text-center">Requested By:</th>
              <th class="q-px-xs q-pb-xl text-center">Noted By:</th>
              <th class="q-px-xs q-pb-xl text-center">Noted By:</th>
              <th class="q-px-xs q-pb-xl text-center"><q-space /></th>
              <th class="q-px-xs q-pb-xl text-center">
                Recommending Approval:
              </th>
              <th class="q-px-xs q-pb-xl text-center">Approved By:</th>
            </tr>
            <tr style="font-size: x-small">
              <th class="q-pa-xs text-center">
                <div class="name">{{ data.requestby }}</div>
                <div class="position">{{ data.req_by_pos }}</div>
              </th>
              <th class="q-pa-xs text-center">
                <div class="name">{{ data.chkby }}</div>
                <div class="position">{{ data.check_by_pos }}</div>
              </th>
              <th class="q-pa-xs text-center">
                <div class="name">MOJICA, EVAN ROJALES</div>
                <div class="position">HRMD MANAGER</div>
              </th>
              <th class="q-pa-xs text-center">
                <div class="name">{{ data.chkby1 }}</div>
                <div class="position">{{ data.check_by1_pos }}</div>
              </th>
              <th class="q-pa-xs text-center">
                <div class="name">{{ data.recapp }}</div>
                <div class="position">{{ data.recapp_pos }}</div>
              </th>
              <th class="q-pa-xs text-center">
                <div class="name">{{ data.approveby }}</div>
                <div class="position">
                  {{
                    data.approveby == "CABANGON, D. EDGARD A."
                      ? "Chairman and CEO, Eternal Group and Ventures"
                      : "Chairman and CEO, KIA"
                  }}
                </div>
              </th>
            </tr>
          </table>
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
.name {
  font-size: small;
}

.position {
  font-size: xx-small;
  font-style: italic;
}
</style>
