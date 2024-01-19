<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, toRefs, reactive } from "vue";
import { useAddress } from "src/hooks/addressAPI";
import { returnImage } from "src/hooks/checkImage";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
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
const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Information</p>
      <div class="row items-center">
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="First Name"
          v-model="data.Fname"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Middle Name"
          v-model="data.Mname"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Last Name"
          v-model="data.Lname"
          readonly
        />
        <q-input
          outlined
          class="col-xs-12 col-md-3 q-py-md q-px-md"
          label="Suffix"
          v-model="data.Suffix"
          readonly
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

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
