const photoSource = "http://172.28.1.2/photo";

export const getUserImage = async (EmpID) => {
  return new Promise((resolve, reject) => {
    checkImage(
      `${photoSource}/${EmpID}.jpg`,
      resolve,
      `${photoSource}/${EmpID}.png`,
      reject
    );
  });
};

function checkImage(
  imageSrc,
  successCallback,
  alternativeImageSrc,
  errorCallback
) {
  var img = new Image();
  img.onload = () => {
    successCallback(img);
  };
  img.onerror = () => {
    // If the first image fails to load, try loading the alternative image
    img.src = alternativeImageSrc;
  };
  img.src = imageSrc;
}
