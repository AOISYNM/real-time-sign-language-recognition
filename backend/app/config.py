
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "model2_v2_best.pth"
NORMALIZATION_PATH = MODEL_DIR / "normalization_stats.npz"
SIGN_MAPPING_PATH = MODEL_DIR / "sign_to_prediction_index_map.json"

INPUT_DIM = 916
NUM_CLASSES = 250
MAX_SEQUENCE_LENGTH = 136

DEVICE = "cpu"
