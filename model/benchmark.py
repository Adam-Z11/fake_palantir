import time
import argparse
import os
import numpy as np
import torch
from ultralytics import YOLO

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_MODEL = os.path.join(ROOT_DIR, "checkpoints", "dota.aerial_images.pt")

def run_performance_test(model_path, imgsz=640, iterations=100):
    """
    Wykonuje precyzyjny test szybkości wybranego modelu.
    Mierzy czas samej inferencji oraz FPS.
    """
    if not os.path.exists(model_path):
        print(f"BŁĄD: Plik modelu nie istnieje: {model_path}")
        return

    print(f"\n⚡ Ładowanie modelu do testu wydajności: {model_path}")
    model = YOLO(model_path)
    
    print(f"📦 Rozmiar wejścia: {imgsz}x{imgsz}")
    print(f"🔄 Liczba prób: {iterations}")

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    print(f"💻 Sprzęt: {device}")

    print("🔥 Rozgrzewanie modelu...")
    dummy_input = np.zeros((imgsz, imgsz, 3), dtype=np.uint8)
    for _ in range(10):
        model.predict(dummy_input, imgsz=imgsz, device=device, verbose=False)

    print("📊 Mierzenie wydajności...")
    start_time = time.time()
    
    for _ in range(iterations):
        model.predict(dummy_input, imgsz=imgsz, device=device, verbose=False)
    
    end_time = time.time()
    total_time = end_time - start_time
    avg_time_ms = (total_time / iterations) * 1000
    fps = 1000 / avg_time_ms

    print("\n" + "="*50)
    print(f"WYNIKI DLA: {os.path.basename(model_path)}")
    print(f"Średni czas inferencji: {avg_time_ms:.2f} ms")
    print(f"Prędkość:              {fps:.2f} FPS")
    print("="*50)
    
    if ".pt" in model_path:
        print("💡 WSKAZÓWKA: Uruchom skrypt podając plik .onnx lub .engine, aby zobaczyć wzrost prędkości!")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Precyzyjny Benchmark Szybkości modelu YOLO")
    parser.add_argument("--model", "-m", type=str, default=DEFAULT_MODEL, help=f"Ścieżka do modelu (Domyślnie: {DEFAULT_MODEL})")
    parser.add_argument("--imgsz", "-i", type=int, default=640, help="Rozmiar obrazu (Domyślnie: 640)")
    parser.add_argument("--runs", "-r", type=int, default=100, help="Liczba powtórzeń (Domyślnie: 100)")
    
    args = parser.parse_args()
    run_performance_test(args.model, args.imgsz, args.runs)
