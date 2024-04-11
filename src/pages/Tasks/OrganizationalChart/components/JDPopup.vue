<script setup>
import { toRefs } from "vue";
import CardContainer from "src/components/CardContainer.vue";
const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
</script>
<template>
  <!--Confirmation Dialog-->
  <q-dialog v-model="dialog.show">
    <CardContainer>
      <ul>
        <li>Sample</li>
        <li>Sample</li>
        <li>Sample</li>
        <li>Sample</li>
        <li>Sample</li>
        <li>Sample</li>
        <li>Sample</li>
      </ul>
    </CardContainer>
  </q-dialog>
</template>
