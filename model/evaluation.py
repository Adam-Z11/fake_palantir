from ultralytics import YOLO
import argparse
import os

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DEFAULT_DATASET = os.path.join(ROOT_DIR, "datasets", "aerial_images", "data.yaml")
DEFAULT_MODEL = os.path.join(ROOT_DIR, "checkpoints", "dota.aerial_images.pt")

def run_evaluation(model_path, data_path, split):
    """
    Wykonuje ewaluację modelu na wybranym zbiorze danych.
    Skupia się na metrykach dokładności: mAP50, mAP50-95, Precision, Recall.
    """
    if not os.path.exists(model_path):
        print(f"BŁĄD: Plik modelu nie istnieje pod ścieżką: {model_path}")
        return

    print(f"\n--- Ładowanie modelu do ewaluacji: {model_path} ---")
    model = YOLO(model_path)
    
    print(f"--- Uruchamianie walidacji na zbiorze: {split} ---")
    results = model.val(
        data=data_path,
        split=split,
        imgsz=640,
        device=0,      
        save_json=True 
    )
    
    print("\n" + "="*50)
    print("PODSUMOWANIE METRYK (mAP):")
    print(f"mAP50:    {results.results_dict.get('metrics/mAP50(B)', 'N/A'):.4f}")
    print(f"mAP50-95: {results.results_dict.get('metrics/mAP50-95(B)', 'N/A'):.4f}")
    print("="*50)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ewaluacja dokładności modelu YOLO (mAP)")
    parser.add_argument("--model", "-m", type=str, default=DEFAULT_MODEL, help=f"Ścieżka do pliku .pt (Domyślnie: {DEFAULT_MODEL})")
    parser.add_argument("--data", "-d", type=str, default=DEFAULT_DATASET, help=f"Ścieżka do data.yaml (Domyślnie: {DEFAULT_DATASET})")
    parser.add_argument("--split", "-s", type=str, choices=["val", "test", "train"], default="test", help="Podział danych do ewaluacji (Domyślnie: test)")
    
    args = parser.parse_args()
    run_evaluation(args.model, args.data, args.split)
