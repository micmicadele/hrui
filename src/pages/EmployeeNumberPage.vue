<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { api } from "src/boot/axios";

const router = useRouter();
const empid = ref("");
const loading = ref(false);
const errorMsg = ref("");

const enter = async () => {
  const id = String(empid.value || "").trim();
  if (!id || loading.value) return;

  loading.value = true;
  errorMsg.value = "";

  try {
    // Validate the employee number first so an unknown id never
    // reaches the main layout (which reloads the page when login fails).
    const response = await api.get(`/api/init/getUAC/${encodeURIComponent(id)}`);
    if (response?.data?.message == "Log in Success") {
      sessionStorage.setItem("hr_emp_id", id);
      router.push({ name: "hr-home-index" });
    } else {
      errorMsg.value = "Employee number not found or has no access.";
    }
  } catch (e) {
    errorMsg.value = "Cannot reach the server. Please try again.";
  } finally {
    loading.value = false;
  }
};
</script>
<template>
  <div
    class="row justify-center items-center q-pa-xl"
    style="min-height: 100vh"
  >
    <div style="width: 300px">
      <div class="text-h6 q-mb-md">Enter Employee Number</div>
      <q-input
        v-model="empid"
        outlined
        dense
        label="Employee Number"
        autofocus
        :error="!!errorMsg"
        :error-message="errorMsg"
        @keyup.enter="enter"
      />
      <q-btn
        class="full-width q-mt-md"
        color="primary"
        label="Continue"
        :loading="loading"
        :disable="!String(empid).trim()"
        @click="enter"
      />
    </div>
  </div>
</template>
