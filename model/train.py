from ultralytics import YOLO
import os

MODEL_VARIANT = "yolo11n" 
ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
DATASET_YAML = os.path.join(ROOT_DIR, "datasets", "aerial_images", "data.yaml")
PROJECT_NAME = os.path.join(ROOT_DIR, "checkpoints")
EXP_NAME = "yolo11n_browser"

def train_military_model_optimized():
    print(f"Rozpoczynam trening modelu: {MODEL_VARIANT}")
    model = YOLO(f"{MODEL_VARIANT}.pt")

    model.train(
        data=DATASET_YAML, 
        epochs=100,           
        imgsz=640,           
        device=0,            
        batch=-1,        
        amp=True,        
        cache='disk',      
        workers=8,       
        freeze=10,       
        patience=20,     
        project=PROJECT_NAME,      
        name=EXP_NAME,      
        save=True,
        plots=True,      
        deterministic=True,
        degrees=180.0,
        flipud=0.5,
        mosaic=1.0, 
        close_mosaic=10, 
    )
    print("Trening zakończony!")


if __name__ == '__main__':
    train_military_model_optimized()