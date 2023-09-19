<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useRouter } from "vue-router";

const router = useRouter();

console.log(router.currentRoute.value.params.id);
</script>
<template>
  <PageWrapper>
    <PageTitle />
  </PageWrapper>
</template>
