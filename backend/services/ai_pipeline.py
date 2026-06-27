import os
import re
import torch
import cv2
import whisper
import easyocr
import imageio_ffmpeg
from transformers import (
    AutoTokenizer,
    AutoModelForSeq2SeqLM,
    AutoModelForSequenceClassification,
    AutoConfig,
)
from pathlib import Path

# Add ffmpeg to PATH so Whisper doesn't crash on Windows
ffmpeg_path = os.path.dirname(imageio_ffmpeg.get_ffmpeg_exe())
if ffmpeg_path not in os.environ["PATH"]:
    os.environ["PATH"] += os.pathsep + ffmpeg_path

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

BASE_DIR = Path(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
BART_PATH = BASE_DIR / "models" / "bartpho" / "best_model"
DETECTION_PATH = BASE_DIR / "models" / "violation_detection" / "best_model"
TYPE_PATH = BASE_DIR / "models" / "violation_type" / "best_model_repaired"
BASE_MODEL_NAME = "vinai/phobert-base-v2"

class AIPipeline:
    def __init__(self):
        self.normalizer_available = False
        self.bart_tokenizer = None
        self.bart_model = None
        
        self.detection_tokenizer = None
        self.detection_model = None
        
        self.type_tokenizer = None
        self.type_model = None
        
        self.whisper_model = None
        self.easyocr_reader = None
        
    def load_models(self):
        print(f"Loading models on DEVICE: {DEVICE}...")
        
        # 1. Load Whisper & EasyOCR
        print("Loading Whisper ASR Model (base)...")
        self.whisper_model = whisper.load_model("base", device=DEVICE)
        print("Loading EasyOCR Reader...")
        self.easyocr_reader = easyocr.Reader(['vi'], gpu=(DEVICE == "cuda"))
        
        # 2. Load BARTPho
        if BART_PATH.exists():
            print("Loading BARTPho Normalization Model...")
            self.bart_tokenizer = AutoTokenizer.from_pretrained(str(BART_PATH), use_fast=False)
            self.bart_model = AutoModelForSeq2SeqLM.from_pretrained(str(BART_PATH)).to(DEVICE)
            self.bart_model.eval()
            self.normalizer_available = True
        else:
            print(f"BARTPho model not found at {BART_PATH}")
            
        # 3. Load Violation Detection
        if DETECTION_PATH.exists():
            print("Loading Violation Detection Model...")
            try:
                self.detection_tokenizer = AutoTokenizer.from_pretrained(str(DETECTION_PATH), use_fast=False)
            except Exception:
                self.detection_tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL_NAME, use_fast=False)
            self.detection_model = AutoModelForSequenceClassification.from_pretrained(str(DETECTION_PATH)).to(DEVICE)
            self.detection_model.eval()
        else:
            print(f"Detection model not found at {DETECTION_PATH}")
            
        # 4. Load Violation Type
        if TYPE_PATH.exists():
            print("Loading Violation Type Classification Model...")
            self.type_tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL_NAME, use_fast=False)
            type_config = AutoConfig.from_pretrained(
                BASE_MODEL_NAME,
                num_labels=2,
                problem_type="multi_label_classification",
                id2label={0: "vp1_phong_dai_cam_cam", 1: "vp2_map_mo_gian_doi"},
                label2id={"vp1_phong_dai_cam_cam": 0, "vp2_map_mo_gian_doi": 1},
            )
            self.type_model = AutoModelForSequenceClassification.from_pretrained(
                str(TYPE_PATH),
                config=type_config,
            ).to(DEVICE)
            self.type_model.eval()
        else:
            print(f"Type Classification model not found at {TYPE_PATH}")
            
        print("All models loaded successfully!")

    def extract_from_video(self, video_path: str):
        print("Running Whisper ASR...")
        # Disable verbose to prevent UnicodeEncodeError on Windows console
        result = self.whisper_model.transcribe(video_path, verbose=False)
        transcript = result['text']
        segments = result.get('segments', [])
        
        print("Running EasyOCR on frames...")
        cap = cv2.VideoCapture(video_path)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        
        # Extract max 3 frames to save time
        frames_to_check = [
            int(total_frames * 0.25),
            int(total_frames * 0.5),
            int(total_frames * 0.75)
        ]
        
        ocr_texts = set()
        for frame_idx in frames_to_check:
            cap.set(cv2.CAP_PROP_POS_FRAMES, frame_idx)
            ret, frame = cap.read()
            if ret:
                # OCR
                frame_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                read_result = self.easyocr_reader.readtext(frame_rgb, detail=0)
                for text in read_result:
                    # Clean up obvious OCR noise (short words, non-alphabetical strings)
                    text = text.strip()
                    if len(text) > 2 and re.search(r'[a-zA-Záàãảạăắằẵẳặâấầẫẩậéèẽẻẹêếềễểệíìĩỉịóòõỏọôốồỗổộơớờỡởợúùũủụưứừữửựýỳỹỷỵ]', text, re.IGNORECASE):
                        ocr_texts.add(text)
        cap.release()
        
        ocr_combined = " | ".join(list(ocr_texts))
        return transcript, ocr_combined, segments

    def clean_text(self, text: str) -> str:
        if not isinstance(text, str) or text.strip() == "":
            return ""
        text = re.sub(r"\d{2}:\d{2}-\d{2}:\d{2}:?\s*", "", text)
        text = re.sub(r"\s+", " ", text).strip()
        return text

    def normalize_text_bartpho(self, text: str, max_length=256) -> str:
        if not self.normalizer_available or not text:
            return text
            
        inputs = self.bart_tokenizer(
            text, return_tensors="pt", truncation=True, padding=True, max_length=max_length
        )
        inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
        
        with torch.no_grad():
            output_ids = self.bart_model.generate(
                **inputs, max_length=max_length, num_beams=4, early_stopping=True
            )
        return self.bart_tokenizer.decode(output_ids[0], skip_special_tokens=True).strip()

    def predict_violation_detection(self, text: str, max_length=256):
        if not self.detection_model:
            return 0.0
        inputs = self.detection_tokenizer(
            text, return_tensors="pt", truncation=True, padding=True, max_length=max_length
        )
        inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
        
        with torch.no_grad():
            logits = self.detection_model(**inputs).logits
            probs = torch.softmax(logits, dim=-1)
            prob_violation = probs[0][1].item()
            
        return prob_violation

    def predict_violation_type(self, text: str, max_length=256):
        if not self.type_model:
            return [0.0, 0.0]
        inputs = self.type_tokenizer(
            text, return_tensors="pt", truncation=True, padding=True, max_length=max_length
        )
        inputs = {k: v.to(DEVICE) for k, v in inputs.items()}
        
        with torch.no_grad():
            logits = self.type_model(**inputs).logits
            probs = torch.sigmoid(logits)
            
        return probs[0].cpu().numpy().tolist()

    def process_data(self, raw_transcript: str, ocr_text: str, segments: list = None):
        if segments is None:
            segments = []
            
        if segments:
            corrected_parts = []
            for seg in segments:
                t = seg.get('text', '').strip()
                if t:
                    norm = self.normalize_text_bartpho(self.clean_text(t))
                    # Ignore the hallucinated empty phrase if the segment actually has text
                    if norm == "(video chỉ có tiếng nhạc nền, không có lời thoại)" and len(t) > 10:
                        norm = t
                    corrected_parts.append(norm)
            corrected_transcript = " ".join(corrected_parts)
            if not corrected_transcript:
                corrected_transcript = self.normalize_text_bartpho(self.clean_text(raw_transcript))
        else:
            corrected_transcript = self.normalize_text_bartpho(self.clean_text(raw_transcript))
            
        # Global fallback for hallucination
        if "(video chỉ có tiếng nhạc nền" in corrected_transcript and len(raw_transcript.strip()) > 20:
            corrected_transcript = raw_transcript
            
        cleaned_ocr = self.clean_text(ocr_text)
        
        combined_input = f"{corrected_transcript} </s> {cleaned_ocr}" if cleaned_ocr else corrected_transcript
        
        violation_prob = self.predict_violation_detection(combined_input)
        is_violation = violation_prob > 0.5
        
        types = []
        vp1_prob = 0.0
        vp2_prob = 0.0
        
        if is_violation:
            type_probs = self.predict_violation_type(combined_input)
            vp1_prob = type_probs[0]
            vp2_prob = type_probs[1]
            
            if vp1_prob > 0.5:
                types.append("Từ ngữ phóng đại / từ ngữ cấm")
            if vp2_prob > 0.5:
                types.append("Thông tin mập mờ / gian dối")
                
        # Generate Label Studio format detailed segments
        label_studio_results = []
        
        # We will process each whisper segment to see if it specifically contains a violation
        for seg in segments:
            seg_text = seg.get('text', '').strip()
            if not seg_text:
                continue
                
            norm_seg = self.normalize_text_bartpho(self.clean_text(seg_text))
            seg_prob = self.predict_violation_detection(norm_seg)
            
            if seg_prob > 0.5:
                seg_type_probs = self.predict_violation_type(norm_seg)
                seg_types = []
                if seg_type_probs[0] > 0.5:
                    seg_types.append("vp1_phong_dai_cam_cam")
                if seg_type_probs[1] > 0.5:
                    seg_types.append("vp2_map_mo_gian_doi")
                    
                if not seg_types:
                    seg_types.append("vp1_phong_dai_cam_cam") # fallback if detection triggered but type didn't
                    
                label_studio_results.append({
                    "start": round(seg.get('start', 0.0), 1),
                    "end": round(seg.get('end', 0.0), 1),
                    "violation_type": seg_types,
                    "evidence": norm_seg,
                    "source": ["speech"],
                    "note": f"Phát hiện qua Audio ASR. Confidence: {seg_prob:.2f}"
                })
                
        # Also check OCR as a separate block
        if cleaned_ocr:
            ocr_prob = self.predict_violation_detection(cleaned_ocr)
            if ocr_prob > 0.5:
                ocr_type_probs = self.predict_violation_type(cleaned_ocr)
                ocr_types = []
                if ocr_type_probs[0] > 0.5:
                    ocr_types.append("vp1_phong_dai_cam_cam")
                if ocr_type_probs[1] > 0.5:
                    ocr_types.append("vp2_map_mo_gian_doi")
                    
                if not ocr_types:
                    ocr_types.append("vp2_map_mo_gian_doi") # fallback
                    
                label_studio_results.append({
                    "start": 0.0,
                    "end": 0.0, # OCR across the whole video doesn't have exact timestamps right now
                    "violation_type": ocr_types,
                    "evidence": cleaned_ocr[:100] + "..." if len(cleaned_ocr) > 100 else cleaned_ocr,
                    "source": ["visual"],
                    "note": f"Phát hiện qua hình ảnh OCR. Confidence: {ocr_prob:.2f}"
                })
                
        return {
            "raw_transcript": raw_transcript,
            "ocr_text": ocr_text,
            "corrected_transcript": corrected_transcript,
            "combined_input": combined_input,
            "is_violation": is_violation,
            "violation_prob": violation_prob,
            "violation_types": types,
            "vp1_prob": vp1_prob,
            "vp2_prob": vp2_prob,
            "label_studio_results": label_studio_results
        }

pipeline = AIPipeline()
