<script setup>
import { computed, inject } from "vue";
import {
  questions,
  ENGLISH,
  TAGALOG,
  ENG_CHOICES,
  ENG_CHOICES_2,
  ENG_CHOICES_3,
  TAG_CHOICES,
  TAG_CHOICES_2,
  TAG_CHOICES_3,
} from "../constants/questions";

const props = defineProps({
  language: String,
});

const formData = inject("exitInterviewFormData");

const isEnglish = computed(() => props.language === "ENGLISH");
const reasonOptions = computed(() => (isEnglish.value ? ENGLISH : TAGALOG));

const standardChoices = computed(() =>
  isEnglish.value ? ENG_CHOICES : TAG_CHOICES
);
const trainingChoices = computed(() =>
  isEnglish.value ? ENG_CHOICES_2 : TAG_CHOICES_2
);
const workloadChoices = computed(() =>
  isEnglish.value ? ENG_CHOICES_3 : TAG_CHOICES_3
);
const answerPlaceholder = computed(() =>
  isEnglish.value ? "Answer here." : "Ilagay ang sagot dito."
);

const textareaQuestionIds = [
  3, 4, 5, 6, 10, 15, 16, 18, 23, 29, 33, 34, 38, 39,
];

const radioQuestionConfigs = [
  { id: 7, model: "radio7", options: "standard" },
  { id: 8, model: "radio8", options: "standard" },
  { id: 11, model: "radio11", options: "workload" },
  { id: 12, model: "radio12", options: "standard" },
  { id: 13, model: "radio13", options: "standard" },
  { id: 14, model: "radio14", options: "standard" },
  { id: 17, model: "radio17", options: "standard" },
  { id: 19, model: "radio19", options: "standard" },
  { id: 21, model: "radio21", options: "standard" },
  { id: 26, model: "radio26", options: "standard" },
  { id: 27, model: "radio27", options: "standard" },
  { id: 28, model: "radio28", options: "standard" },
  { id: 30, model: "radio30", options: "standard" },
  { id: 31, model: "radio31", options: "standard" },
];

const radioWithTextareaConfigs = [
  { id: 9, radioModel: "radio9", textModel: "question9", options: "training" },
  {
    id: 20,
    radioModel: "radio20",
    textModel: "question20",
    options: "standard",
  },
  {
    id: 22,
    radioModel: "radio22",
    textModel: "question22",
    options: "standard",
  },
  {
    id: 24,
    radioModel: "radio24",
    textModel: "question24",
    options: "standard",
  },
  {
    id: 32,
    radioModel: "radio32",
    textModel: "question32",
    options: "standard",
  },
  {
    id: 35,
    radioModel: "radio35",
    textModel: "question35",
    options: "standard",
  },
  {
    id: 36,
    radioModel: "radio36",
    textModel: "question36",
    options: "standard",
  },
  {
    id: 37,
    radioModel: "radio37",
    textModel: "question37",
    options: "standard",
  },
];

const orderedQuestionSections = computed(() =>
  [
    ...textareaQuestionIds.map((id) => ({
      id,
      kind: "textarea",
      textModel: `question${id}`,
    })),
    ...radioQuestionConfigs.map((question) => ({
      ...question,
      kind: "radio",
    })),
    ...radioWithTextareaConfigs.map((question) => ({
      ...question,
      kind: "radio-text",
    })),
    { id: 25, kind: "supervisor" },
  ].sort((left, right) => left.id - right.id)
);

const supervisorRatings = computed(() => [
  {
    label: isEnglish.value ? "Job Knowledge:" : "Kaalaman sa Trabaho",
    model: "job25",
    options: isEnglish.value
      ? [
          { label: "Very Good", value: "Very Good" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value ? "Concern for Work:" : "Malasakit sa Trabaho:",
    model: "work25",
    options: isEnglish.value
      ? [
          { label: "High", value: "High" },
          { label: "Adequate", value: "Adequate" },
          { label: "Poor", value: "Poor" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value
      ? "Human Relations Skills:"
      : "Kakayahan sa Pakikisama:",
    model: "skills25",
    options: isEnglish.value
      ? [
          { label: "Very Good", value: "Very Good" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value ? "Concern for Workers:" : "Malasakit sa Empleyado",
    model: "worker25",
    options: isEnglish.value
      ? [
          { label: "High", value: "High" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value ? "Leadership Skills:" : "Kakayahan sa Pamumuno:",
    model: "leader25",
    options: isEnglish.value
      ? [
          { label: "Very Good", value: "Very Good" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value
      ? "Supervisory Skills:"
      : "Kakayahan sa Pangangasiwa:",
    model: "super25",
    options: isEnglish.value
      ? [
          { label: "Very Good", value: "Very Good" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
  {
    label: isEnglish.value
      ? "Administration Skills:"
      : "Kakayahan sa Pamamahala:",
    model: "admin25",
    options: isEnglish.value
      ? [
          { label: "Very Good", value: "Very Good" },
          { label: "Adequate", value: "Adequate" },
          { label: "Lacking", value: "Lacking" },
        ]
      : [
          { label: "Labis", value: "Labis" },
          { label: "Sapat", value: "Sapat" },
          { label: "Hindi Sapat", value: "Hindi Sapat" },
        ],
  },
]);

const resolveOptions = (type) => {
  switch (type) {
    case "training":
      return trainingChoices.value;
    case "workload":
      return workloadChoices.value;
    default:
      return standardChoices.value;
  }
};
</script>

<template>
  <div class="row q-pt-lg col-12 q-pa-md">
    <div class="col-12 q-pt-md">
      <span class="text-weight-bold" style="font-size: medium">
        {{ questions[language][1].question }}
      </span>
      <q-option-group
        class="q-pt-md text-weight-bold"
        style="font-size: large"
        v-model="formData.check1"
        :options="reasonOptions"
        color="primary"
        inline
      />
      <q-input
        v-if="formData.check1 == 14"
        class="q-pt-sm col-3 q-pa-sm text-italic"
        v-model="formData.question1"
        :placeholder="
          language == 'ENGLISH'
            ? 'If Others, please specify.'
            : 'Ilagay ang sagot dito.'
        "
        outlined
        type="text"
        minlength="10"
        maxlength="255"
      />
    </div>

    <div class="col-12 q-pt-md">
      <span class="text-weight-bold" style="font-size: medium">
        {{ questions[language][2].question }}
      </span>
      <div class="row">
        <q-input
          class="q-pt-sm col-3 q-pa-sm text-italic"
          v-model="formData.company"
          :placeholder="language == 'ENGLISH' ? 'Company.' : 'Kumpanya.'"
          outlined
          type="text"
          maxlength="255"
        />
        <q-input
          class="q-pt-sm col-3 q-pa-sm text-italic"
          v-model="formData.address"
          :placeholder="language == 'ENGLISH' ? 'Address.' : 'Lugar.'"
          outlined
          type="text"
          maxlength="255"
        />
        <q-input
          class="q-pt-sm col-3 q-pa-sm text-italic"
          v-model="formData.job"
          :placeholder="
            language == 'ENGLISH' ? 'Job Title/Rank.' : 'Katungkulan.'
          "
          outlined
          type="text"
          maxlength="255"
        />
        <q-input
          class="q-pt-sm col-3 q-pa-sm text-italic"
          v-model="formData.rate"
          :placeholder="language == 'ENGLISH' ? 'New Rate.' : 'Sahod.'"
          outlined
          type="number"
          maxlength="155"
        />
      </div>
    </div>

    <div
      v-for="question in orderedQuestionSections"
      :key="`question-${question.id}`"
      class="col-12 q-pt-md"
    >
      <span class="text-weight-bold" style="font-size: medium">
        {{ questions[language][question.id].question }}
      </span>

      <q-input
        v-if="question.kind === 'textarea'"
        class="q-pt-sm col-12 text-italic"
        v-model="formData[question.textModel]"
        :placeholder="answerPlaceholder"
        outlined
        type="textarea"
        maxlength="255"
      />

      <q-option-group
        v-else-if="question.kind === 'radio'"
        class="q-pt-md text-weight-bold"
        style="font-size: large"
        v-model="formData[question.model]"
        :options="resolveOptions(question.options)"
        type="radio"
        :name="question.model"
        color="primary"
        inline
      />

      <template v-else-if="question.kind === 'radio-text'">
        <q-option-group
          class="q-pt-md text-weight-bold"
          style="font-size: large"
          v-model="formData[question.radioModel]"
          :options="resolveOptions(question.options)"
          type="radio"
          :name="question.radioModel"
          color="primary"
          inline
        />
        <q-input
          class="q-pt-sm col-12 text-italic"
          v-model="formData[question.textModel]"
          :placeholder="answerPlaceholder"
          outlined
          type="textarea"
          maxlength="255"
        />
      </template>

      <template v-else-if="question.kind === 'supervisor'">
        <q-option-group
          class="q-pt-md text-weight-bold"
          style="font-size: large"
          v-model="formData.radio25"
          :options="standardChoices"
          type="radio"
          name="radio25"
          color="primary"
          inline
        />
        <div class="q-pa-sm text-weight-bold">
          {{
            language == "ENGLISH"
              ? "How would you rate your immediate supervisor/officer in terms of the following:"
              : "Paano mo susukatin ang iyong superior tungkol sa mga sumusunod:"
          }}
        </div>
        <div
          v-for="rating in supervisorRatings"
          :key="rating.model"
          class="q-pa-sm rounded-borders q-gutter-md flex justify-start"
        >
          <div class="q-pa-sm text-weight-bold">{{ rating.label }}</div>
          <q-option-group
            v-model="formData[rating.model]"
            :options="rating.options"
            type="radio"
            :name="rating.model"
            color="primary"
            inline
          />
        </div>
        <q-input
          class="q-pt-sm col-12"
          v-model="formData.question25"
          :placeholder="
            language == 'ENGLISH'
              ? 'Other impressions, if any.'
              : 'Ilagay ang sagot dito.'
          "
          outlined
          type="text"
          maxlength="255"
        />
      </template>
    </div>
  </div>
</template>
