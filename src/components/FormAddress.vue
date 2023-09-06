<script setup>
import { useAddress } from "src/hooks/useAddress";
import CardCointainer from "src/components/CardCointainer.vue";
import { toRefs, ref } from "vue";

const props = defineProps({
  address: Object,
});

const { address } = toRefs(props);

const { data, isFetched, handleCitiesOnChange, handleRegionOnChange } =
  useAddress();
</script>
<template>
  <CardCointainer>
    <p class="text-subtitle2">Address</p>
    <div class="row">
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Blk Lot"
        v-model="address.blk_lot"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Street"
        v-model="address.street"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Village"
        v-model="address.village"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Floor"
        v-model="address.floor"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Building"
        v-model="address.building"
      />
      <q-input
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-py-sm"
        label="Additional"
        v-model="address.additional"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pt-sm"
        :options="data.regions"
        label="Region *"
        v-model="address.region"
        option-value="code"
        emit-value
        map-options
        @update:model-value="handleRegionOnChange"
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Region is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pt-sm"
        :options="data.cities"
        label="City *"
        v-model="address.city"
        option-value="code"
        emit-value
        map-options
        @update:model-value="handleCitiesOnChange"
        :disable="!isFetched.cities"
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'City is Required',
        ]"
      />

      <q-select
        outlined
        class="col-xs-12 col-md-4 q-px-sm q-pt-sm"
        :options="data.barangays"
        label="Barangay *"
        option-value="label"
        v-model="address.barangay"
        emit-value
        map-options
        :disable="!isFetched.barangays"
        lazy-rules
        :rules="[
          (val) =>
            (val !== null && val !== undefined && val !== '') ||
            'Barangay is Required',
        ]"
      />
    </div>
  </CardCointainer>
</template>
