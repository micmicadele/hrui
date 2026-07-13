import { makeDateReadable } from "src/hooks/dateTimeFormatter";

const unassignedEvaluatorLabel = "Not Assigned";
const unresolvedEvaluatorLabel = "N/A";

const cleanValue = (value) => String(value ?? "").trim();

const getForwardTo = (row) =>
  row?.forwardto ?? row?.Forwardto ?? row?.forward_to ?? row?.ForwardTo ?? "";

const getFinalStatus = (row) => Number(row?.Final ?? row?.final ?? 0);

const getEvaluatorName = (row) => {
  if (getFinalStatus(row) === 1) {
    return "";
  }

  const evaluatorName = cleanValue(
    row?.Evaluator ||
      row?.evaluator ||
      row?.EvaluatorName ||
      row?.evaluator_name ||
      row?.CurrentEvaluator ||
      row?.current_evaluator ||
      row?.ForwardToName ||
      row?.forward_to_name ||
      row?.ForwardtoName ||
      row?.forwardto_name ||
      row?.CurrentEvaluatorName ||
      row?.current_evaluator_name ||
      row?.FirstEvaluator ||
      row?.first_evaluator ||
      row?.Evaluator1 ||
      row?.firstEvaluator ||
      row?.SecondEvaluator ||
      row?.second_evaluator ||
      row?.Evaluator2 ||
      row?.secondEvaluator ||
      row?.ThirdEvaluator ||
      row?.third_evaluator ||
      row?.Evaluator3 ||
      row?.thirdEvaluator
  );

  if (evaluatorName) {
    return evaluatorName;
  }

  return cleanValue(getForwardTo(row))
    ? unresolvedEvaluatorLabel
    : unassignedEvaluatorLabel;
};

export const columns = [
  {
    name: "No",
    required: true,
    label: "#",
    align: "left",
    field: "HeadID",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Wname",
    required: true,
    label: "Name",
    align: "left",
    field: "Wname",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Division",
    required: true,
    label: "Division",
    align: "left",
    field: "Division",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "PayFreq",
    required: true,
    label: "Pay Frequency",
    align: "left",
    field: "PayFreq",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Type",
    required: true,
    label: "Evaluation Type",
    align: "left",
    field: "Type",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "EvaluationPeriod",
    required: true,
    label: "Evaluation Period",
    align: "left",
    field: "EvaluationPeriod",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "Evaluator",
    required: true,
    label: "Evaluator",
    align: "left",
    field: getEvaluatorName,
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "status",
    required: true,
    label: "Status",
    align: "left",
    field: "status",
    format: (val) => `${val}`,
    sortable: true,
  },
  {
    name: "action",
    required: true,
    label: "Action",
    align: "left",
  },
];
