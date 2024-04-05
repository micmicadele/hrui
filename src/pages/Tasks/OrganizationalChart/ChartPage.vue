<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";

const sampleRow = [{ row: "head" }, { row: "body1" }, { row: "body2" }];

const sampleCol = [
  { row: "head", col: "col1" },
  { row: "head", col: "col2" },
  { row: "body1", col: "col1" },
];
</script>
<template>
  <PageWrapper> <PageTitle /></PageWrapper>
</template>
