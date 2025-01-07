<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { toRefs, ref, watch, onMounted } from "vue";
import { gender, civilStatus } from "../../constants/constants";
import { useAddress } from "src/hooks/addressAPI";
import { getImage } from "src/hooks/utilities";
import placeholder from "src/assets/placeholder.png";
import { useInfoSheetStore } from "src/stores/Employee/InfoSheet/infosheet-store";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
});

const {
  address_data,
  component_states,
  handleRegionChange,
  handleProvinceChange,
  handleCityChange,
} = useAddress();

const fields = [
  "unit",
  "lot",
  "street",
  "building",
  "subd",
  "region",
  "province",
  "city",
  "brgy",
];

//able to return back existing provincial address if user cancelled checkbox
const isSameAddress = () => {
  const isSame = data.value.is_same;

  fields.forEach((field) => {
    data.value["p" + field] = isSame ? data.value["h" + field] : "";
  });
};
const { data } = toRefs(props);
const infoSheetStore = useInfoSheetStore();
const $q = useQuasar();

const imgURL = ref(placeholder);
const imageToUpload = ref();

onMounted(async () => {
  await getImage(data.value.EmpID)
    .then((url) => {
      imgURL.value = url;
      return;
    })
    .catch((error) => {
      return "";
    });
});

watch(
  () => data.value.img_src,
  async (newVal, oldVal) => {
    if (data.value.img_src == null) {
      await getImage(data.value.EmpID)
        .then((url) => {
          imgURL.value = url;
          return;
        })
        .catch((error) => {
          imgURL.value = data.value.img_src ? data.value.img_src : placeholder;
          return;
        });
    } else {
      imgURL.value = data.value.img_src ? data.value.img_src : placeholder;
      return;
    }
  }
);

const UploadPhoto = async (event) => {
  const file = event.target.files[0];

  if (file && (file.type === "image/jpeg" || file.type === "image/png")) {
    // Create a preview URL
    imgURL.value = URL.createObjectURL(file);

    const formData = new FormData();
    formData.append("image", file);
    formData.append("EmpID", data.value.EmpID);

    try {
      const response = await infoSheetStore.saveImage(formData);

      $q.notify({
        type: "positive",
        message: `${response.data.message}`,
      });
    } catch (error) {
      $q.notify({
        type: "negative",
        message: `${error.response.data.message}`,
      });
    }
  }
};
</script>
<template>
  <CardContainer>
    <p class="text-subtitle2">Personal Information</p>

    <table class="row items-center">
      <tr class="col-12 row items-center">
        <td class="col-xs-12 col-md-2 q-pa-md">
          <input
            v-if="data.is_editing == true"
            type="file"
            name="uploadEmpIMG"
            id="uploadEmpIMG"
            accept="image/png, image/jpeg"
            :onchange="UploadPhoto"
            style="display: none"
          /><br />
          <label for="uploadEmpIMG" title="Click me to update image">
            <q-img
              class="q-pa-xs"
              :src="imgURL"
              spinner-color="white"
              style="border-radius: 200px; width: 200px; height: 200px"
          /></label>
        </td>
        <td class="col-xs-12 col-md-2 q-pa-md">
          <q-input label="Employee ID" outlined readonly v-model="data.EmpID">
            <template v-slot:prepend>
              <q-icon name="badge" />
            </template>
          </q-input>
        </td>
        <td class="col-xs-12 col-md-2 q-pa-md">
          <q-input
            label="Branch Assignment"
            outlined
            readonly
            v-model="data.TempBranch"
          >
            <template v-slot:prepend>
              <q-icon name="pin_drop" />
            </template>
          </q-input>
        </td>
        <td class="col-xs-12 col-md-2 q-pa-md">
          <q-input label="KTF Equity" outlined readonly v-model="data.KTF">
            <template v-slot:prepend>
              <q-icon name="savings" />
            </template>
          </q-input>
        </td>
        <td class="col-xs-12 col-md-2 q-pa-md">
          <q-input label="Basic Salary" outlined readonly v-model="data.BSAmt">
            <template v-slot:prepend>
              <q-icon name="payments" />
            </template>
          </q-input>
        </td>
        <td class="col-xs-12 col-md-2 q-pa-md">
          <q-input
            label="Length of Service"
            outlined
            readonly
            v-model="data.YearsInService"
          >
            <template v-slot:prepend>
              <q-icon name="date_range" />
            </template>
          </q-input>
        </td>
      </tr>
    </table>

    <!-- info -->
    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="First Name"
        v-model="data.Fname"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Middle Name"
        v-model="data.Mname"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Last Name"
        v-model="data.Lname"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Suffix"
        v-model="data.Suffix"
      />
    </div>

    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Nickname"
        v-model="data.NickN"
      />
      <q-select
        outlined
        class="col-xs-12 col-md-3 q-pa-md"
        :options="gender"
        label="Gender"
        v-model="data.Sex"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Place of Birth"
        v-model="data.POB"
      />

      <q-input
        class="col-xs-12 col-md-3 q-pa-md"
        label="Date of Birth"
        outlined
        v-model="data.DOB"
        mask="date"
      >
        <template v-slot:append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date v-model="data.DOB" mask="YYYY-MM-DD">
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>
    </div>

    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Religion"
        v-model="data.Religion"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Citizenship"
        v-model="data.Citizen"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Height"
        v-model="data.Height"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-3 q-py-md q-px-md"
        label="Weight"
        v-model="data.Weight"
      />
    </div>

    <div class="row items-center">
      <q-select
        outlined
        class="col-xs-12 col-md-4 q-pa-md"
        :options="civilStatus"
        label="Civil Status"
        v-model="data.CStatus"
        option-label="label"
        option-value="value"
        emit-value
        map-options
      />

      <q-input
        class="col-xs-12 col-md-4 q-pa-md"
        label="Date of Marriage"
        outlined
        :readonly="!(data.CStatus == 'Married')"
        v-model="data.dateMe"
        mask="date"
      >
        <template v-slot:append>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <q-date
                :disable="!(data.CStatus == 'Married')"
                v-model="data.dateMe"
                mask="YYYY-MM-DD"
              >
                <div class="row items-center justify-end">
                  <q-btn v-close-popup label="Close" color="primary" flat />
                </div>
              </q-date>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>

      <q-input
        outlined
        :readonly="!(data.CStatus == 'Married')"
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Spouse"
        v-model="data.Spouse"
      />
    </div>
  </CardContainer>
  <!-- Permanent Address -->
  <CardContainer>
    <p class="text-subtitle2">Address</p>
    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="House Number"
        v-model="data.hunit"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Street"
        v-model="data.hstreet"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Lot"
        v-model="data.hlot"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Building"
        v-model="data.hbuilding"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Subdivision"
        v-model="data.hsubd"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.h.region"
        label="Region"
        v-model="data.hregion"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleRegionChange(e, data, 'h')"
        :readonly="component_states.readonly.h.region"
        :loading="component_states.fetching.h.region"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Region is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.h.province"
        label="Province"
        v-model="data.hprovince"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleProvinceChange(e, data, 'h')"
        :readonly="component_states.readonly.h.province"
        :loading="component_states.fetching.h.province"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Province is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.h.city"
        label="City"
        v-model="data.hcity"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleCityChange(e, data, 'h')"
        :readonly="component_states.readonly.h.city"
        :loading="component_states.fetching.h.city"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'City is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.h.brgy"
        label="Barangay"
        v-model="data.hbrgy"
        option-label="label"
        option-value="value"
        :readonly="component_states.readonly.h.brgy"
        :loading="component_states.fetching.h.brgy"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Barangay is Required',
        ]"
      />
    </div>
  </CardContainer>
  <CardContainer>
    <div class="q-gutter-md row items-center">
      <p class="text-subtitle2">Provincial Address</p>
      <q-checkbox
        size="md"
        class="q-pb-md q-mx-md"
        v-model="data.is_same"
        color="black"
        label="Check if the same address as above."
        @update:model-value="isSameAddress()"
      />
    </div>

    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="House Number"
        v-model="data.punit"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Street"
        v-model="data.pstreet"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Lot"
        v-model="data.plot"
      />

      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Building"
        v-model="data.pbuilding"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Subdivision"
        v-model="data.psubd"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.p.region"
        label="Region"
        v-model="data.pregion"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleRegionChange(e, data, 'p')"
        :readonly="component_states.readonly.p.region"
        :loading="component_states.fetching.p.region"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Region is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.p.province"
        label="Province"
        v-model="data.pprovince"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleProvinceChange(e, data, 'p')"
        :readonly="component_states.readonly.p.province"
        :loading="component_states.fetching.p.province"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Province is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.p.city"
        label="City"
        v-model="data.pcity"
        option-label="label"
        option-value="value"
        @update:model-value="(e) => handleCityChange(e, data, 'p')"
        :readonly="component_states.readonly.p.city"
        :loading="component_states.fetching.p.city"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'City is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        :options="address_data.p.brgy"
        label="Barangay"
        v-model="data.pbrgy"
        option-label="label"
        option-value="value"
        :readonly="component_states.readonly.p.brgy"
        :loading="component_states.fetching.p.brgy"
        map-options
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Barangay is Required',
        ]"
      />
    </div>
  </CardContainer>
  <CardContainer>
    <p class="text-subtitle2">Contact Information</p>
    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Mobile Number"
        v-model="data.HTelno"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Telephone Number (Province)"
        v-model="data.PTelno"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Email Address"
        v-model="data.EMailAddress"
      />
    </div>

    <!-- address -->

    <!-- contact -->
    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Contact Person"
        v-model="data.ConPer"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="Occupation"
        v-model="data.ConNum"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-py-md q-px-md"
        label="In Case of Emergency: Contact"
        v-model="data.ConNum"
      />
    </div>

    <div class="row items-center">
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-py-md q-px-md"
        label="Father's Name"
        v-model="data.Father"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-6 q-py-md q-px-md"
        label="Mother's Name"
        v-model="data.Mother"
      />
    </div>
  </CardContainer>
</template>
