<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useRouter } from "vue-router";
import { onMounted } from "vue";

const router = useRouter();

onMounted(async () => {
  await sessionStorage.setItem(
    "hr_emp_id",
    router.currentRoute.value.params.empid
  );
  router.push({ name: "hr-home-index" });
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
  </PageWrapper>
</template>
