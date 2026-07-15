<script setup>
import { ref } from "vue";

const postDatePopup = ref(null);

defineProps({
  form: {
    type: Object,
    required: true,
  },
  modelValue: {
    type: Boolean,
    default: false,
  },
  posting: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["close-popup", "save", "update-form", "update:modelValue"]);
</script>

<template>
  <q-dialog
    :model-value="modelValue"
    persistent
    @update:model-value="(value) => emit('update:modelValue', value)"
  >
    <q-card style="min-width: 360px">
      <q-card-section>
        <div class="text-h6">Post Evaluation</div>
        <div class="text-caption text-grey-7">
          Select the Post Date for this evaluation.
        </div>
      </q-card-section>

      <q-card-section>
        <q-input
          :model-value="form.postdate"
          outlined
          dense
          readonly
          label="Post Date"
        >
          <template #append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                ref="postDatePopup"
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  :model-value="form.postdate"
                  mask="YYYY-MM-DD"
                  @update:model-value="
                    (value) => {
                      emit('update-form', 'postdate', value);
                      emit('close-popup', postDatePopup);
                    }
                  "
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn v-close-popup flat label="Cancel" no-caps />
        <q-btn
          color="primary"
          icon="publish"
          label="Post"
          no-caps
          :loading="posting"
          @click="emit('save')"
        />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
