
from pathlib import Path

# Project directories
BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models"

# Model files
MODEL_PATH = MODEL_DIR / "model2_bigru.pth"
NORMALIZATION_PATH = MODEL_DIR / "normalization_stats.npz"
SIGN_MAPPING_PATH = MODEL_DIR / "sign_mapping.json"

# Model configuration
INPUT_DIM = 916
NUM_CLASSES = 250
MAX_SEQUENCE_LENGTH = 136

# Runtime configuration
DEVICE = "cpu"
