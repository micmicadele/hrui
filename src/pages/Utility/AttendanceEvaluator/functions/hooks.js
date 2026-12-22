const photoSource = "http://10.128.0.177:9000/photo";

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
