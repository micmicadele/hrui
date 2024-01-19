const employeeApi = "http://172.28.1.2/photo";

const checkImage = (imageSrc, onSuccess, onError) => {
  const img = new Image();
  img.onload = onSuccess;
  img.onerror = onError;
  img.src = imageSrc;
};

const setImageSrc = (extension, EmpID) => {
  return `${employeeApi}/${EmpID}.${extension}`;
};

export const returnImage = async (EmpID) => {
  return await checkImage(
    `${employeeApi}/${EmpID}.png`,
    setImageSrc(EmpID, "png"),
    setImageSrc(EmpID, "jpg")
  );
};
