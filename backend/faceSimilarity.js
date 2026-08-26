const faceapi = require('face-api.js');
const canvas = require('canvas');
const path = require('path');

const { Canvas, Image, ImageData } = canvas;

// Patch Node.js canvas bindings for face-api
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

let modelsLoaded = false;
const modelPath = path.join(__dirname, 'models');

/**
 * Loads face-api SSD MobileNet and 68-point landmark detection models from disk.
 */
const loadModels = async () => {
  if (!modelsLoaded) {
    try {
      await faceapi.nets.ssdMobilenetv1.loadFromDisk(modelPath);
      await faceapi.nets.faceLandmark68Net.loadFromDisk(modelPath);
      await faceapi.nets.faceRecognitionNet.loadFromDisk(modelPath);
      modelsLoaded = true;
    } catch (error) {
      console.error('Error loading face-api model weights:', error.message);
      throw error;
    }
  }
};

/**
 * Extracts facial landmark 128-dimensional descriptor vectors from an image.
 */
const getFaceEmbedding = async (imagePath) => {
  try {
    await loadModels();
    const image = await canvas.loadImage(imagePath);

    const detection = await faceapi
      .detectSingleFace(image)
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      return null;
    }

    return detection.descriptor;

  } catch (error) {
    console.error('Facial descriptor extraction error:', error.message);
    return null;
  }
};

/**
 * Computes facial biometric distance score (normalized 0-100%).
 */
const faceSimilarity = (descriptor1, descriptor2) => {
  if (!descriptor1 || !descriptor2) return 0;

  let euclideanSum = 0;
  for (let i = 0; i < descriptor1.length; i++) {
    euclideanSum += Math.pow(descriptor1[i] - descriptor2[i], 2);
  }

  const distance = Math.sqrt(euclideanSum);
  const similarityScore = (1 / (1 + distance)) * 100;

  return Number(similarityScore.toFixed(2));
};

module.exports = {
  getFaceEmbedding,
  faceSimilarity
};