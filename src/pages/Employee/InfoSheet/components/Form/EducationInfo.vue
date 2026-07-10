<script setup>
import CardContainer from "src/components/CardContainer.vue";
import { ref, toRefs } from "vue";

const props = defineProps({
  data: Object,
});

const { data } = toRefs(props);
</script>
<template>
  <CardContainer>
    <div class="row items-center">
      <p class="text-subtitle2">Educational History</p>
    </div>
    <!-- elem -->
    <p class="text-subtitle2 q-px-md">Primary Education</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="School"
        v-model="data.ESchool"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="From"
        type="number"
        v-model="data.EFrom"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="To"
        type="number"
        v-model="data.Eto"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Remarks"
        v-model="data.ERemarks"
      />
    </div>
    <!-- hs -->
    <p class="text-subtitle2 q-px-md">Secondary Education</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="School"
        v-model="data.HSchool"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="From"
        type="number"
        v-model="data.HFrom"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="To"
        type="number"
        v-model="data.HTo"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-3 q-pa-xs"
        label="Remarks"
        v-model="data.HRemarks"
      />
    </div>
    <!-- tertiary -->
    <p class="text-subtitle2 q-px-md">Tertiary Education</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="School"
        v-model="data.CSchool"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="From"
        type="number"
        v-model="data.CFrom"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="To"
        type="number"
        v-model="data.CTo"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="Course"
        v-model="data.CCourse"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="PRC License"
        v-model="data.PRCLicense"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="Remarks"
        v-model="data.CRemarks"
      />
    </div>
    <!-- voc -->
    <p class="text-subtitle2 q-px-md">Vocational Course</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="School"
        v-model="data.VSchool"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="From"
        type="number"
        v-model="data.VFrom"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="To"
        type="number"
        v-model="data.VTo"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Course"
        v-model="data.VCourse"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Remarks"
        v-model="data.VRemarks"
      />
    </div>
    <!-- grad schl -->
    <p class="text-subtitle2 q-px-md">Master's Degree</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="School"
        v-model="data.GradSchool1"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="From"
        type="number"
        v-model="data.GradFrom1"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="To"
        type="number"
        v-model="data.GradTo1"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Course"
        v-model="data.GradCourse1"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Remarks"
        v-model="data.GradRemarks1"
      />
    </div>
    <!-- grad schl -->
    <p class="text-subtitle2 q-px-md">Doctor's Degree</p>
    <div class="row items-center">
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="School"
        v-model="data.GradSchool2"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="From"
        type="number"
        v-model="data.GradFrom2"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-4 q-pa-xs"
        label="To"
        type="number"
        v-model="data.GradTo2"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Course"
        v-model="data.GradCourse2"
      />
      <q-input
        dense
        outlined
        class="col-xs-12 col-md-6 q-pa-xs"
        label="Remarks"
        v-model="data.GradRemarks2"
      />
    </div>
  </CardContainer>
</template>
