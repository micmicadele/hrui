<script setup lang="ts">
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { reactive, ref } from "vue";
import { useCPMCStore } from "src/stores/Utilities/cpmc-store";

const type = ref(0)
const fileInput = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const { uploadEmployee, uploadLogs } = useCPMCStore()

const handleFile = async (event) => {
  const target = event.target;

  const formdata = new FormData();
  formdata.append("file", target.files?.[0])

  if (type.value == 0) { await uploadLogs(formdata) }
  else { await uploadEmployee(formdata) }
}

const handleUpload = (uploadtype) => {
  type.value = uploadtype
  fileInput.value?.click();

}
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <CardContainer>
      <div class="row q-gutter-x-sm">
        <q-btn label="Upload Logs" color="primary" :loading="uploading" @click="handleUpload(0)" />
        <q-btn label="Upload Employees" color="primary" :loading="uploading" @click="handleUpload(1)" />
      </div>

      <input ref="fileInput" accept=".xls, .xlsx, .csv" type="file" class="hidden" @change="handleFile" />
    </CardContainer>
  </PageWrapper>
</template>
