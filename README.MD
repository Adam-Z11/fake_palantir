# Tactical Map Analysis

This project is a web application for real-time object detection on maps. It uses a custom AI model to identify objects like aircraft, ships, and vehicles in satellite imagery directly within the browser.

## Project Visuals

![Screenshot 1](./image-1.png)
![Screenshot 2](./image-2.png)
![Screenshot 3](./image-3.png)

## What this project does

The application displays an interactive map (Leaflet) and runs an ONNX detection model on the current view. It is designed with a "tactical HUD" interface for monitoring aerial and naval activity.

Main features:

- Real-time object detection (aircraft, ships, vehicles).
- Automatic map tiling for model inference.
- Filtering detections by type and confidence levels.
- High-fidelity tactical interface.

## How to run the project

### Prerequisites

You need **Node.js** or **Bun** installed on your system.

### Setup and Execution

1.  **Clone the repository:**

    ```bash
    git clone https://github.com/Adam-Z11/fake_palantir
    cd fake_palantir
    ```

2.  **Environment Setup:**
    - Navigate to the `client` folder.
    - Copy `.env.example` to a new file named `.env`.
    - Open `.env` and add your **Planet API** key (VITE_PLANET_API).

3.  **Run the application:**

    ```bash
    cd client
    # Install dependencies
    npm install
    # Start the application
    npm run dev
    ```

4.  **Access the project:**
    Go to `http://localhost:5173` in your web browser.
