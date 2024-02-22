export const joinArrayOfStrings = (arr_of_string = []) => {
  return arr_of_string.filter((e) => e !== "" && e !== null).join(", ");
};

export const checkTypeOf = (input) => {
  if (typeof input === "string") {
    return input;
  } else if (typeof input === "object" && input !== null) {
    return input.label;
  } else {
    return "";
  }
};
