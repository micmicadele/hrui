const employeeApi = "http://172.28.1.2/photo";

const checkImage = (imageSrc, onSuccess, onError) => {
  const img = new Image();
  img.onload = onSuccess;
  img.onerror = onError;
  img.src = imageSrc;
};

const setImageSrc = (EmpID, extension) => {
  imageSrc = `${employeeApi}/${EmpID}.${extension}`;
  return;
};

export const returnImage = async (EmpID) => {
  const response = await checkImage(
    `${employeeApi}/${EmpID}.png`,
    setImageSrc(EmpID, "png"),
    setImageSrc(EmpID, "jpg")
  );

  return imageSrc;
};
