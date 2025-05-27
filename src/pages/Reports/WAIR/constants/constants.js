// Import components
import EmployerDetails from "../components/Form/EmployerDetails.vue";
import PersonsInvolved from "../components/Form/PersonsInvolved.vue";
import MachineryDetails from "../components/Form/MachineryDetails.vue";
import ManpowerDetails from "../components/Form/ManpowerDetails.vue";
import PreventiveMeasures from "../components/Form/PreventiveMeasures.vue";
import CauseDetails from "../components/Form/CauseDetails.vue";
import ReviewForm from "../components/Form/ReviewForm.vue";

export const steps = [
  {
    name: 1,
    title: "Employer",
    caption: "Enter details about the employer or organization.",
    icon: "business",
    component: EmployerDetails,
  },
  {
    name: 2,
    title: "Injured/Ill Person(s)",
    caption: "List all affected personnel involved in the incident.",
    icon: "personal_injury",
    component: PersonsInvolved,
  },
  {
    name: 3,
    title: "Cause of Accident",
    caption: "Identify the cause or reason for the accident.",
    icon: "report_problem",
    component: CauseDetails,
  },
  {
    name: 4,
    title: "Control/Preventive Measures",
    caption: "Outline measures to prevent similar incidents.",
    icon: "security",
    component: PreventiveMeasures,
  },
  {
    name: 5,
    title: "Manpower Details",
    caption: "Provide manpower or staffing information.",
    icon: "groups",
    component: ManpowerDetails,
  },
  {
    name: 6,
    title: "Machinery & Tools",
    caption:
      "List machinery, tools, materials and equipment involved in the incident.",
    icon: "build",
    component: MachineryDetails,
  },

  {
    name: 7,
    title: "Review Details",
    caption: "Review the details before saving.",
    icon: "overview",
    component: ReviewForm,
  },
];
