<script setup>
import { computed } from "vue";
import { newDateTime } from "src/hooks/dateTimeFormatter";

const props = defineProps({
  dateLabel: {
    type: String,
    default: "",
  },
  emptyLabel: {
    type: String,
    default: "--:--",
  },
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["confirm", "update:modelValue"]);

const fieldValue = computed({
  get: () => props.modelValue ?? "",
  set: (value) => emit("update:modelValue", value),
});
</script>

<template>
  <q-chip>
    <q-avatar icon="edit" />
    {{ fieldValue ? newDateTime(fieldValue) : emptyLabel }}
  </q-chip>

  <q-popup-edit v-model="fieldValue">
    <div class="row q-pa-md">
      <q-chip class="col-12" color="white">
        <q-avatar icon="event" />
        {{ dateLabel }}
      </q-chip>
      <q-input
        outlined
        readonly
        class="col-12"
        :placeholder="emptyLabel"
        v-model="fieldValue"
      >
        <template #prepend>
          <q-icon name="event" class="cursor-pointer">
            <q-popup-proxy
              cover
              transition-show="scale"
              transition-hide="scale"
            >
              <div class="q-gutter-md row items-start">
                <q-date
                  v-model="fieldValue"
                  mask="YYYY-MM-DD HH:mm"
                  color="primary"
                />
                <q-time
                  v-model="fieldValue"
                  mask="YYYY-MM-DD HH:mm"
                  color="primary"
                />
              </div>
            </q-popup-proxy>
          </q-icon>
        </template>
      </q-input>
    </div>
    <div align="center">
      <q-btn label="Cancel" color="primary" flat v-close-popup />
      <q-btn flat label="Change" color="primary" @click="emit('confirm')" />
    </div>
  </q-popup-edit>
</template>
