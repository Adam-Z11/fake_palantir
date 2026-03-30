from ultralytics import YOLO

def export_model():
    model_path = "yolo11n-obb.pt"
    print(f"Ładowanie modelu do eksportu: {model_path}...")
    model = YOLO(model_path)
    
    print("Rozpoczynanie eksportu do ONNX z optymalizacją pod GPU...")
    success = model.export(
        format="onnx", 
        simplify=True, 
        half=True,     
        device=0,      
        opset=12       
    )
    
    if success:
        print(f"\nModel został pomyślnie wyeksportowany do formatu ONNX.")
        print("Plik powinien znajdować się w tym samym katalogu co model .pt")
    else:
        print("\nWystąpił błąd podczas eksportu.")

if __name__ == "__main__":
    export_model()
