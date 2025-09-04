export const styles = (props) => {
  if (props.is_rest_day === 1) {
    if (props.hol === 1) {
      return "bg-orange";
    }
    return "bg-blue";
  } else if (props.is_work_sus === 1) {
    return "bg-red";
  } else if (props.is_business_lunch === 1) {
    return "bg-green";
  } else if (props.hol === 1) {
    return "bg-yellow";
  } else if (props.is_early_dismissal === 1) {
    return "bg-brown-5";
  } else {
    return "bg-white";
  }
};
