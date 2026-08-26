"""
AegisGuard ML Service - PyTorch & CLIP Feature Extraction Pipeline
-------------------------------------------------------------------
Provides RESTful HTTP endpoints for 512-dimensional visual vector 
representation extraction using OpenAI's ViT-B/32 CLIP model.
"""

import io
import logging
from typing import List, Dict, Any, Optional
from flask import Flask, request, jsonify
from PIL import Image, UnidentifiedImageError
import numpy as np
import torch
import clip

# Configure structured logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("AegisGuard-MLService")

app = Flask(__name__)


class CLIPFeatureExtractor:
    """
    Modular wrapper for loading OpenAI CLIP ViT-B/32 neural network model
    and transforming image inputs into normalized 512d representation vectors.
    """

    def __init__(self, model_name: str = "ViT-B/32"):
        self.device: str = "cuda" if torch.cuda.is_available() else "cpu"
        logger.info(f"Initializing CLIP model '{model_name}' on compute device: {self.device}")
        
        try:
            self.model, self.preprocess = clip.load(model_name, device=self.device)
            self.model.eval()
            logger.info("CLIP model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load CLIP model weights: {e}")
            raise e

    def extract_embedding(self, image: Image.Image) -> List[float]:
        """
        Preprocesses a PIL Image object and computes normalized 512-dimension vector array.
        """
        try:
            tensor_image = self.preprocess(image).unsqueeze(0).to(self.device)
            
            with torch.no_grad():
                features = self.model.encode_image(tensor_image)
                # L2 normalization for vector cosine distance accuracy
                features = features / features.norm(dim=-1, keepdim=True)
                
            embedding_vector = features.cpu().numpy().flatten().tolist()
            return embedding_vector
            
        except Exception as e:
            logger.error(f"Error during feature extraction pipeline: {e}")
            raise e


# Singleton model instance initialization
try:
    extractor: Optional[CLIPFeatureExtractor] = CLIPFeatureExtractor()
except Exception as err:
    logger.warning(f"Fallback initialization: {err}")
    extractor = None


@app.route("/health", methods=["GET"])
def health_check():
    """Service health and environment status endpoint."""
    return jsonify({
        "status": "ready" if extractor is not None else "degraded",
        "device": extractor.device if extractor else "unknown",
        "model": "ViT-B/32"
    })


@app.route("/embed", methods=["POST"])
def generate_embedding():
    """
    HTTP POST /embed endpoint.
    Accepts multipart/form-data with image stream and returns 512d vector list.
    """
    if "image" not in request.files:
        return jsonify({"error": "Missing 'image' file field in request payload"}), 400

    file = request.files["image"]
    if not file or file.filename == "":
        return jsonify({"error": "Empty or invalid image file uploaded"}), 400

    try:
        # Read stream into BytesIO buffer for safe PIL decoding
        file_bytes = file.read()
        if len(file_bytes) == 0:
            return jsonify({"error": "Uploaded image file content is empty (0 bytes)"}), 400

        image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
        
        if extractor is None:
            return jsonify({"error": "ML Feature Extractor model is unavailable"}), 500

        embedding = extractor.extract_embedding(image)

        return jsonify({
            "status": "success",
            "dimension": len(embedding),
            "embedding": embedding
        })

    except UnidentifiedImageError:
        logger.warning(f"Unidentified or corrupted image file format uploaded: {file.filename}")
        return jsonify({"error": "Uploaded file is not a valid or supported image"}), 400

    except Exception as e:
        logger.error(f"Failed to process image embedding request: {e}")
        return jsonify({"error": f"Image processing failed: {str(e)}"}), 500


if __name__ == "__main__":
    logger.info("Starting AegisGuard ML Service server on http://localhost:8000")
    app.run(host="0.0.0.0", port=8000, debug=False)