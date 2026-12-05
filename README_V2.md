# 🌿 AgriVision: AI Plant Leaf Disease Detection & Explainable Decision Support

[![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![React Native / Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![Model Accuracy](https://img.shields.io/badge/Val_Accuracy-99.73%25-brightgreen)](checkpoints/mobilenet_v3_metadata.json)
[![Classes](https://img.shields.io/badge/Classes-38_PlantVillage-brightgreen)](checkpoints/mobilenet_v3_metadata.json)
[![Model Footprint](https://img.shields.io/badge/Model_Size-4.48_MB-blue)](#-5-deep-learning-model--benchmark-performance)
[![Inference Speed](https://img.shields.io/badge/CPU_Latency-%3C12ms-blue)](#-5-deep-learning-model--benchmark-performance)
[![Google Colab](https://img.shields.io/badge/Colab_Training-T4_GPU-F9AB00?logo=googlecolab&logoColor=white)](#-10-google-colab-cloud-training-guide)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **AgriVision** is a production-grade, edge-optimized agricultural diagnostics platform that classifies **38 distinct crop disease conditions** across **14 major agricultural crops** with **99.73% validation accuracy** in **under 12 milliseconds**. Featuring a multi-stage **Botanical Leaf Quality Gate**, **Grad-CAM visual explainability**, and microclimate-aware agronomic guidance, AgriVision empowers farmers, agronomists, and home gardeners with reliable, non-hallucinating AI diagnostics.

---

## 📑 Table of Contents
1. [Executive Summary & Problem Statement](#-1-executive-summary--problem-statement)
2. [End-to-End System Architecture](#-2-end-to-end-system-architecture)
3. [Technology Stack](#-3-technology-stack)
4. [Dataset & 38-Class Foliar Taxonomy](#-4-dataset--38-class-foliar-taxonomy)
5. [Deep Learning Model & Benchmark Performance](#-5-deep-learning-model--benchmark-performance)
6. [Why MobileNetV3-Small? Architectural Justification](#-6-why-mobilenetv3-small-architectural-justification)
7. [Botanical Leaf Quality Gate (Out-of-Distribution Rejection)](#-7-botanical-leaf-quality-gate-out-of-distribution-rejection)
8. [Explainable AI (Grad-CAM)](#-8-explainable-ai-grad-cam)
9. [Core Functional Modules](#-9-core-functional-modules)
10. [Google Colab Cloud Training Guide](#-10-google-colab-cloud-training-guide)
11. [Project Directory Layout](#-11-project-directory-layout)
12. [Step-by-Step Installation & Execution Guide](#-12-step-by-step-installation--execution-guide)
13. [REST API Documentation & Endpoints](#-13-rest-api-documentation--endpoints)
14. [Completed Milestones & Future Roadmap](#-14-completed-milestones--future-roadmap)

---

## 🌾 1. Executive Summary & Problem Statement

### The Problem
* **Global Crop Devastation:** Fungal, bacterial, and viral foliar diseases destroy up to **40% of agricultural crop yields** worldwide annually (UN Food and Agriculture Organization).
* **Pathologist Scarcity:** Smallholder rural farmers frequently lack access to certified agricultural extension officers, leading to misdiagnosed symptoms and delayed, ineffective chemical treatments.
* **The "Black-Box" Trust Deficit:** Traditional deep learning models output raw confidence percentages without visual evidence, generating farmer skepticism when diagnosing critical crops.
* **The Out-of-Distribution (OOD) Fallacy:** Standard neural network classifiers with softmax activation outputs force *any* input—including human skin, selfies, random furniture, pets, or flat cartoon drawings—into one of their trained classes with artificially high confidence (e.g., misdiagnosing a hand as "Soybean healthy").
* **Hardware & Connectivity Gaps:** Farmlands lack high-speed broadband and high-end server GPUs, demanding models that run locally with lightweight footprints.

### The Solution: AgriVision v2.0
* **99.73% Validation Accuracy Across 38 Classes:** Expanded coverage over 14 essential food and cash crops (Apple, Blueberry, Cherry, Corn, Grape, Orange, Peach, Bell Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, and Tomato).
* **Multi-Stage Botanical Leaf Quality Gate (`src/leaf_validator.py`):** Pre-inference computer vision pipeline that automatically detects and rejects non-leaf inputs (skin tones, objects, blur, under/overexposure, and synthetic graphics) before triggering the neural network.
* **Sub-12ms Local CPU Inference:** Ultra-compact **4.48 MB** MobileNetV3-Small model executes in real-time on commodity laptops, Raspberry Pi, and mobile devices without dedicated GPUs.
* **Explainable AI (Grad-CAM):** Backpropagates gradients into the final convolutional layer to generate high-resolution lesion heatmaps, pinpointing necrotic and chlorotic tissue.
* **Climate-Aware Diagnostics:** Integrates real-time GPS weather from Open-Meteo to assess fungal spore germination risks based on relative humidity and ambient temperature.
* **Comprehensive Prescriptions:** Curated organic remedies, chemical treatments, dosage guidelines, and 1-tap direct dialing to the Government of India Kisan Call Centre (`1800-180-1551`).

---

## 🏗️ 2. End-to-End System Architecture

<div align="center">
  <img src="assets/architecture_diagram.svg" alt="AgriVision System Architecture" width="100%" />
</div>

### Interactive Architecture Workflow

```mermaid
flowchart TD
    subgraph Clients["1. Multi-Platform User Interfaces"]
        Mobile["📱 Mobile App (React Native / Expo 58)<br/>• 3-Slot Canopy Scanner<br/>• Microclimate Telemetry<br/>• 5-Step Triage Questionnaire<br/>• Kisan Support Desk (1800-180-1551)"]
        Web["💻 Web Dashboard (React 18 / Vite)<br/>• Drag & Drop Leaf Upload<br/>• 1-Click Authentic Benchmark Demos<br/>• Interactive Grad-CAM Heatmap Slider<br/>• Real-Time Latency Meter"]
    end

    subgraph API["2. Gateway & Microservice Layer"]
        FastAPI["⚡ FastAPI REST Server (Uvicorn / Port 8000)<br/>• Endpoint: /predict (Single Leaf + Grad-CAM + Quality Gate)<br/>• Endpoint: /validate-leaf (Pre-Flight Botanical Gate)<br/>• Endpoint: /predict-batch (Canopy Ensemble Voting)<br/>• Interactive Swagger UI: /docs"]
    end

    subgraph CV["3. Botanical Leaf Quality Gate (src/leaf_validator.py)"]
        Gate["🛡️ Botanical Pre-Inference Quality Gate<br/>• Luminance & Dynamic Range Check (20 - 250)<br/>• Laplacian Focus / Sharpness Variance (σ² ≥ 8.0)<br/>• Green Chlorophyll Pigment Ratio (≥ 8%)<br/>• Combined Foliage Tissue Ratio (≥ 12%)<br/>• YCrCb Human Skin Tone Rejection<br/>• Blue/Magenta Non-Plant Color Detection<br/>• Flat Synthetic Vector / Cartoon Rejection"]
    end

    subgraph DL["4. Deep Learning & Explainability Engine"]
        MobileNet["🧠 MobileNetV3-Small Backbone (4.48 MB)<br/>• Depthwise Separable Convolutions<br/>• Squeeze-and-Excitation (SE) Attention<br/>• 38 Agricultural Disease Classes<br/>• 99.73% Validation Accuracy (Val Loss: 0.0087)"]
        GradCAM["🔥 Grad-CAM Explainability Engine<br/>• Gradient backpropagation to features[-1]<br/>• Jet Colormap overlay over necrotic lesions"]
    end

    subgraph Agro["5. Agro-Intelligence & Decision Support"]
        Weather["⛅ Open-Meteo Weather API<br/>• Device GPS Microclimate Telemetry<br/>• Fungal Spore Germination Risk Matrix"]
        Remedies["💊 38-Class Agronomic Prescription Engine<br/>• Organic & Bio-fungicides<br/>• Chemical Active Ingredients & Dosages<br/>• Cultural Field Prevention Measures"]
    end

    Clients -->|"Multipart Image / Base64"| API
    API --> Gate
    Gate -->|"Rejected: is_leaf = false"| API
    Gate -->|"Passed: Authentic Leaf"| MobileNet
    MobileNet --> GradCAM
    MobileNet --> Remedies
    DL --> API
    API --> Clients
    Clients <--> Weather
```

---

## 🛠️ 3. Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Deep Learning Framework** | **PyTorch 2.x, Torchvision, CUDA** | Transfer learning, mixed-precision (`torch.cuda.amp`) training, and gradient backpropagation for Grad-CAM. |
| **Computer Vision** | **OpenCV (cv2), NumPy, PIL** | Botanical quality gating, YCrCb skin tone detection, HSV foliage segmentation, and Laplacian sharpness calculation. |
| **Backend Microservice** | **FastAPI, Uvicorn, Pydantic** | Asynchronous high-performance RESTful API serving inferences with sub-12ms response latency. |
| **Web Dashboard** | **React 18, Vite, Tailwind CSS, Lucide Icons** | Modern desktop UI with instant canvas validation, authentic 1-click benchmark demos, and Grad-CAM sliders. |
| **Mobile Application** | **React Native, Expo SDK 58** | Cross-platform mobile app featuring native camera, GPS location, and offline-ready triage workflows. |
| **Cloud GPU Training** | **Google Colab (NVIDIA T4 GPU), Kagglehub** | Rapid mixed-precision training pipeline executing 5 full epochs over 54,000+ images in under 10 minutes. |
| **External Integrations** | **Open-Meteo API, Kisan Call Centre** | Real-time weather risk matrix and 1-tap toll-free farmer emergency helpline (`1800-180-1551`). |

---

## 📂 4. Dataset & 38-Class Foliar Taxonomy

AgriVision is trained on the comprehensive **PlantVillage Benchmark Dataset**, consisting of **54,303 high-resolution RGB foliage images** meticulously classified across **14 distinct agricultural crops** and **38 pathology conditions**:

| Crop | Class Identifier | Pathology Condition | Pathogen Type |
| :--- | :--- | :--- | :--- |
| **Apple** | `Apple___Apple_scab` | Apple Scab (*Venturia inaequalis*) | Fungal |
| **Apple** | `Apple___Black_rot` | Black Rot (*Botryosphaeria obtusa*) | Fungal |
| **Apple** | `Apple___Cedar_apple_rust` | Cedar Apple Rust (*Gymnosporangium*) | Fungal |
| **Apple** | `Apple___healthy` | Healthy Apple Foliage | Vigorous Vegetative |
| **Blueberry** | `Blueberry___healthy` | Healthy Blueberry Foliage | Vigorous Vegetative |
| **Cherry** | `Cherry_(including_sour)___Powdery_mildew` | Powdery Mildew (*Podosphaera clandestina*) | Fungal |
| **Cherry** | `Cherry_(including_sour)___healthy` | Healthy Cherry Foliage | Vigorous Vegetative |
| **Corn (Maize)** | `Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot` | Gray Leaf Spot (*Cercospora zeae-maydis*) | Fungal |
| **Corn (Maize)** | `Corn_(maize)___Common_rust_` | Common Rust (*Puccinia sorghi*) | Fungal |
| **Corn (Maize)** | `Corn_(maize)___Northern_Leaf_Blight` | Northern Leaf Blight (*Exserohilum turcicum*) | Fungal |
| **Corn (Maize)** | `Corn_(maize)___healthy` | Healthy Corn Foliage | Vigorous Vegetative |
| **Grape** | `Grape___Black_rot` | Black Rot (*Guignardia bidwellii*) | Fungal |
| **Grape** | `Grape___Esca_(Black_Measles)` | Esca / Black Measles (*Phaeomoniella chlamydospora*) | Fungal Complex |
| **Grape** | `Grape___Leaf_blight_(Isariopsis_Leaf_Spot)` | Leaf Blight (*Pseudocercospora vitis*) | Fungal |
| **Grape** | `Grape___healthy` | Healthy Grape Foliage | Vigorous Vegetative |
| **Orange** | `Orange___Haunglongbing_(Citrus_greening)` | Citrus Greening / Huanglongbing (*Candidatus Liberibacter*) | Bacterial (Psyllid Vector) |
| **Peach** | `Peach___Bacterial_spot` | Bacterial Spot (*Xanthomonas arboricola*) | Bacterial |
| **Peach** | `Peach___healthy` | Healthy Peach Foliage | Vigorous Vegetative |
| **Bell Pepper** | `Pepper,_bell___Bacterial_spot` | Bacterial Spot (*Xanthomonas campestris*) | Bacterial |
| **Bell Pepper** | `Pepper,_bell___healthy` | Healthy Bell Pepper Foliage | Vigorous Vegetative |
| **Potato** | `Potato___Early_blight` | Early Blight (*Alternaria solani*) | Fungal |
| **Potato** | `Potato___Late_blight` | Late Blight (*Phytophthora infestans*) | Oomycete |
| **Potato** | `Potato___healthy` | Healthy Potato Foliage | Vigorous Vegetative |
| **Raspberry** | `Raspberry___healthy` | Healthy Raspberry Foliage | Vigorous Vegetative |
| **Soybean** | `Soybean___healthy` | Healthy Soybean Foliage | Vigorous Vegetative |
| **Squash** | `Squash___Powdery_mildew` | Powdery Mildew (*Erysiphe cichoracearum*) | Fungal |
| **Strawberry** | `Strawberry___Leaf_scorch` | Leaf Scorch (*Diplocarpon earlianum*) | Fungal |
| **Strawberry** | `Strawberry___healthy` | Healthy Strawberry Foliage | Vigorous Vegetative |
| **Tomato** | `Tomato___Bacterial_spot` | Bacterial Spot (*Xanthomonas vesicatoria*) | Bacterial |
| **Tomato** | `Tomato___Early_blight` | Early Blight (*Alternaria solani*) | Fungal |
| **Tomato** | `Tomato___Late_blight` | Late Blight (*Phytophthora infestans*) | Oomycete |
| **Tomato** | `Tomato___Leaf_Mold` | Leaf Mold (*Passalora fulva*) | Fungal |
| **Tomato** | `Tomato___Septoria_leaf_spot` | Septoria Leaf Spot (*Septoria lycopersici*) | Fungal |
| **Tomato** | `Tomato___Spider_mites Two-spotted_spider_mite` | Two-Spotted Spider Mite (*Tetranychus urticae*) | Pest / Arachnid |
| **Tomato** | `Tomato___Target_Spot` | Target Spot (*Corynespora cassiicola*) | Fungal |
| **Tomato** | `Tomato___Tomato_Yellow_Leaf_Curl_Virus` | Yellow Leaf Curl Virus (TYLCV) | Viral (Whitefly Vector) |
| **Tomato** | `Tomato___Tomato_mosaic_virus` | Tomato Mosaic Virus (ToMV) | Viral |
| **Tomato** | `Tomato___healthy` | Healthy Tomato Foliage | Vigorous Vegetative |

### Augmentation & Preprocessing Strategy
1. **Geometric Invariance:** Random Horizontal & Vertical Flips ($p = 0.5$), Random Affine Rotations ($\pm 20^\circ$).
2. **Photometric Robustness:** Color Jitter (Brightness $\pm 0.2$, Contrast $\pm 0.2$, Saturation $\pm 0.2$).
3. **ImageNet Channel Normalization:** $\mu = [0.485, 0.456, 0.406]$, $\sigma = [0.229, 0.224, 0.225]$.

---

## 🧠 5. Deep Learning Model & Benchmark Performance

The production model deploys **MobileNetV3-Small** fine-tuned on the full 38-class dataset using transfer learning with ImageNet-pretrained weights, mixed precision (`torch.cuda.amp`), and cosine learning rate decay.

### Production Performance Metrics
* **Validation Accuracy:** **99.73%** (`0.997325`)
* **Validation Loss:** **0.0087** (`0.008720`)
* **Training Accuracy:** **99.70%** (`0.996984`)
* **Training Loss:** **0.0083**
* **Inference Latency:** **< 12 ms** on Intel Core i5/i7 CPU (sub-3ms on GPU)
* **Model Checkpoint Size:** **4.48 MB** (`checkpoints/mobilenet_v3_best.pth`)
* **Epochs Trained:** 5 Epochs on Google Colab NVIDIA T4 GPU (~10 minutes total training time)
* **Real Unseen Field Photo Accuracy:** **100.0% (13/13)** across Apple, Corn, Peach, Pepper, Potato, and Tomato benchmark samples.

### Comparative Benchmark

| Metric | MobileNetV3-Small (v2.0 Production) | MobileNetV3-Large (v1.0 Legacy) | Baseline Custom CNN (5-Layer) |
| :--- | :--- | :--- | :--- |
| **Classification Scope** | **38 PlantVillage Classes** | 15 Classes | 15 Classes |
| **Validation Accuracy** | **99.73%** | 98.87% | 10.71% (Severe underfitting) |
| **Validation Loss** | **0.0087** | 0.0372 | 2.6236 |
| **Disk Checkpoint Footprint** | **4.48 MB** | 13.19 MB | 2.40 MB |
| **Inference Latency (CPU)** | **~11.2 ms** | ~14.8 ms | ~8.0 ms |
| **Edge & Mobile Ready** | **Exceptional (< 5MB memory)** | Good (13MB memory) | Inviable (Low accuracy) |
| **OOD Non-Leaf Quality Gate** | **Included (`src/leaf_validator.py`)** | Basic thresholding | None |

---

## ❓ 6. Why MobileNetV3-Small? Architectural Justification

AgriVision selected **MobileNetV3-Small** over heavier backbones (ResNet-50: 98 MB, DenseNet-121: 30 MB, ViT: 300+ MB) and even MobileNetV3-Large for five architectural advantages:

1. **Ultra-Compact 4.48 MB Footprint:**
   With a weight footprint of just 4.48 MB, the model loads in fractions of a second into memory and can be bundled directly inside client-side applications or edge devices without cellular network overhead.
2. **Depthwise Separable Convolutions:**
   Factorizes standard convolutions into a $3\times 3$ depthwise spatial filter followed by a $1\times 1$ pointwise channel projection. Slashing Multiply-Accumulate operations (MACs) by **88%** compared to standard convolutions while maintaining feature representational power.
3. **Squeeze-and-Excitation (SE) Channel Attention:**
   Agricultural foliar lesions exhibit localized color transformations (chlorotic yellowing, necrotic browning). SE blocks dynamically recalibrate feature map channel weights, dampening healthy green background signals and magnifying pathognomonic lesion textures.
4. **Hard-Swish ($h\text{-swish}$) Non-Linearity:**
   Replaces expensive floating-point exponentials ($\text{sigmoid}$) with integer-friendly piecewise linear approximations:
   $$h\text{-swish}(x) = x \cdot \frac{\text{ReLU6}(x + 3)}{6}$$
   Eliminates compute stalls on low-end ARM mobile chips without sacrificing gradient flow.
5. **Optimal Balance of Accuracy and Capacity:**
   Achieving **99.73% validation accuracy** across 38 classes proves that MobileNetV3-Small possesses ample capacity for plant pathology while avoiding parameter redundancy and overfitting.

---

## 🛡️ 7. Botanical Leaf Quality Gate (Out-of-Distribution Rejection)

### The Fundamental Flaw of Standard CNNs
Deep neural networks trained with a Softmax output layer are closed-world probabilistic systems:
$$P(y = c \mid \mathbf{x}) = \frac{e^{z_c}}{\sum_{j=1}^{C} e^{z_j}}$$
The sum of all class probabilities strictly equals $1.0$ (100%). Consequently, when presented with **out-of-distribution (OOD) inputs**—such as a selfie, human hand, vehicle, room interior, or flat cartoon drawing—the network *must* assign high confidence to whichever plant class happens to have the highest arbitrary activation score.

### The AgriVision Solution: `src/leaf_validator.py`
To ensure diagnostic integrity, every uploaded image must pass through a strict **Botanical Leaf Quality Gate** before the deep learning inference engine is invoked:

```
Input Image 
    │
    ▼
[ 1. Luminance & Contrast Check ] ───▶ Rejects Pitch-Black (< 20) or Washed-Out (> 250)
    │
    ▼
[ 2. Laplacian Blur Filter ] ───────▶ Rejects Blurry / Out-of-Focus Frames (σ² < 8.0)
    │
    ▼
[ 3. YCrCb Skin Tone Detector ] ────▶ Rejects Human Hands, Faces, Selfies (Cr ∈ [133,175], Cb ∈ [77,128])
    │
    ▼
[ 4. Non-Plant Color Masking ] ─────▶ Rejects Predominant Blue Sky, Cyan, Magenta Objects
    │
    ▼
[ 5. Chlorophyll Pigment Ratio ] ───▶ Requires Natural Green Chlorophyll (≥ 8% of frame)
    │
    ▼
[ 6. Combined Foliage Coverage ] ───▶ Requires Total Foliage (Green + Yellow + Brown ≥ 12%)
    │
    ▼
[ 7. Morphology Blade Check ] ──────▶ Requires Largest Connected Leaf Blade (≥ 4% area)
    │
    ▼
[ 8. Organic Texture Variance ] ────▶ Rejects Flat Vector Graphics / Synthetic Cartoon Ellipses
    │
    ▼
[ PASS: Authentic Plant Leaf ] ─────▶ Forward to MobileNetV3 + Grad-CAM
```

### Multi-Platform Validation
1. **Server-Side (`src/leaf_validator.py`):** Authoritative CV gate executed in Python prior to model forward pass. If rejected, returns `{ success: false, is_leaf: false, error: "..." }`.
2. **Client-Side Pre-Flight (`frontend/src/services/api.js`):** Fast HTML5 canvas pixel inspection that validates brightness and green foliage locally in under 5ms, providing instant visual feedback.
3. **Dedicated UI ("No Plant Leaf Detected"):** The Web Dashboard and Mobile App render an explanatory rejection screen with troubleshooting guidelines (lighting, centering, focus) instead of a false disease diagnosis.
4. **Authentic Benchmark Suite:** Replaced synthetic procedural shapes with real PlantVillage test photographs in `data/samples/` and `frontend/src/services/benchmarkSamples.js` for 1-click live demos.

---

## 🔥 8. Explainable AI (Grad-CAM)

To eliminate the "black-box" trust gap and provide verifiable clinical evidence, AgriVision generates **Gradient-weighted Class Activation Maps (Grad-CAM)**:

1. Forward-propagates the leaf image through MobileNetV3-Small to identify predicted winning class $y^c$.
2. Computes the partial derivatives of class score $y^c$ with respect to feature activation maps $A^k$ of the final convolutional layer:
   $$\alpha_k^c = \frac{1}{Z}\sum_{i}\sum_{j}\frac{\partial y^c}{\partial A_{i,j}^k}$$
3. Computes the channel-weighted linear combination followed by a Rectified Linear Unit ($\text{ReLU}$) to retain only features that positively correlate with the diagnosis:
   $$L_{\text{Grad-CAM}}^c = \text{ReLU}\left(\sum_k \alpha_k^c A^k\right)$$
4. Normalizes and upsamples the heatmap to $224\times 224$ pixels, rendering it as a Jet colormap overlay (Red = highest pathology saliency, Blue = healthy/background tissue).

---

## ⚙️ 9. Core Functional Modules

### 1. 3-Leaf Slot Multi-Angle Scanner (Mobile)
* **Canopy Diversity:** Foliage pathogens often concentrate in specific zones (e.g., lower canopy for Early Blight). The mobile client provides 3 dedicated capture slots (Top, Middle, Bottom canopy).
* **Single-Leaf Auto-Fill:** If only one leaf photo is available, slots 2 and 3 automatically synchronize with the primary capture for instant single-leaf diagnosis.

### 2. Microclimate Outbreak Risk Predictor
* Queries device GPS coordinates (`expo-location`) to fetch real-time ambient temperature, relative humidity, and precipitation via the **Open-Meteo API**.
* Correlates weather data against pathogen epidemiology (e.g., Late Blight sporulates rapidly when humidity $> 80\%$ and temperature is between $18^\circ\text{C}$ and $24^\circ\text{C}$).

### 3. 5-Stage Agronomic Triage Questionnaire
Tailors disease remedy recommendations based on field-specific context:
1. **Crop Growth Stage:** Seedling, Vegetative, Flowering, Fruiting
2. **Canopy Spread:** Minor ($<10\%$), Moderate ($10-30\%$), Severe ($>50\%$)
3. **Soil Moisture:** Dry, Well-Drained, Waterlogged
4. **Sunlight Exposure:** Full Sun, Partial Shade, Greenhouse
5. **Remedy Preference:** Organic/Bio-fungicides vs. Chemical Fungicides

### 4. Comprehensive 38-Class Remedy Prescriptions
* Expanded in `src/config.py` to cover all 38 PlantVillage diseases with organic solutions (Neem oil, *Bacillus subtilis*, copper sulfate), chemical fungicides (Mancozeb, Chlorothalonil), and cultural preventative practices.

### 5. Farmer Support Desk & Emergency Escalation
* **Kisan Emergency Helpline:** 1-tap direct dialer to the Government of India Kisan Call Centre (`1800-180-1551`).
* **Persona Toggle:** Customizes advice for **Commercial Farmers** (yield preservation, spray schedules) or **Home Gardeners** (natural remedies, organic compost).
* **Emergency Outbreak Banner:** Prompts immediate plant quarantine if highly virulent pathogens (e.g., Late Blight or Citrus Greening) are confirmed.

---

## ☁️ 10. Google Colab Cloud Training Guide

The repository includes a ready-to-run Jupyter training notebook (`train_on_colab.ipynb`) that enables anyone to retrain or fine-tune the 38-class model on Google Colab's free NVIDIA T4 GPU in **under 10 minutes**.

### Quick Steps to Train on Colab:
1. Upload [train_on_colab.ipynb](file:///C:/Users/jasmi/Downloads/plant/plant-disease-detector/train_on_colab.ipynb) to [Google Colab](https://colab.research.google.com/).
2. Enable the free GPU accelerator: **Runtime** ➔ **Change runtime type** ➔ **T4 GPU** ➔ **Save**.
3. Run all notebook cells (**Runtime** ➔ **Run all**):
   * **Step 1:** Verifies the NVIDIA T4 GPU.
   * **Step 2:** Automatically downloads the 38-class PlantVillage dataset via `kagglehub` at gigabit speed.
   * **Step 3:** Loads ImageNet-pretrained `mobilenet_v3_small` with mixed precision (`torch.cuda.amp.autocast`).
   * **Step 4:** Trains for 5 epochs using AdamW optimizer ($\text{lr} = 0.001$) and Cosine Annealing learning rate schedule.
   * **Step 5:** Automatically downloads `mobilenet_v3_best.pth` and `mobilenet_v3_metadata.json` directly to your local computer.
4. Move both downloaded files into your local [checkpoints/](file:///C:/Users/jasmi/Downloads/plant/plant-disease-detector/checkpoints/) directory:
   ```bash
   # Copy new checkpoint into project
   copy C:\Users\<Username>\Downloads\mobilenet_v3_best.pth checkpoints\mobilenet_v3_best.pth
   copy C:\Users\<Username>\Downloads\mobilenet_v3_metadata.json checkpoints\mobilenet_v3_metadata.json
   ```
5. Restart the FastAPI backend (`python run.py api`) to immediately serve the newly trained weights.

---

## 📁 11. Project Directory Layout

```
plant-disease-detector/
├── app/
│   ├── api.py                      # FastAPI REST backend (/predict, /validate-leaf, /predict-batch)
│   └── app.py                      # Streamlit interactive dashboard
├── checkpoints/
│   ├── mobilenet_v3_best.pth       # Production PyTorch weights (4.48 MB, 38 classes)
│   └── mobilenet_v3_metadata.json  # Model accuracy (99.73%), class names, and training logs
├── data/
│   ├── samples/                    # Authentic PlantVillage benchmark test images
│   └── raw/                        # Local raw dataset storage
├── frontend/                       # React 18 + Vite Web Dashboard
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ScannerPage.jsx     # Leaf upload, camera stream, 1-click authentic demos
│   │   │   └── ResultsPage.jsx     # Diagnostic report, Grad-CAM slider, "No Leaf Detected" UI
│   │   ├── services/
│   │   │   ├── api.js              # REST client + client-side canvas quality pre-validator
│   │   │   └── benchmarkSamples.js # Embedded authentic PlantVillage sample images
│   │   └── App.jsx                 # Web application routing & state
│   └── package.json                # Web frontend dependencies
├── mobile/                         # React Native / Expo 58 Mobile Application
│   ├── src/
│   │   ├── config/api.js           # Dynamic backend resolution & Open-Meteo client
│   │   ├── context/AppContext.js   # Central state management
│   │   └── screens/
│   │       ├── DiagnoseScreen.js   # 3-slot canopy scanner, quality gate, Grad-CAM view
│   │       ├── WeatherScreen.js    # GPS weather telemetry & risk matrix
│   │       ├── QuestionnaireScreen.js # 5-step treatment dosage survey
│   │       └── SupportScreen.js    # Kisan helpline (1800-180-1551) & emergency triage
│   ├── App.js                      # 4-tab bottom navigation
│   └── package.json                # Mobile Expo dependencies
├── scripts/
│   ├── build_benchmark_samples.py  # Generates frontend authentic benchmark dataset
│   ├── generate_colab_nb.py        # Generates train_on_colab.ipynb notebook
│   └── download_dataset.py         # Automated PlantVillage dataset downloader
├── src/
│   ├── models/                     # MobileNetV3 architecture definitions
│   ├── config.py                   # 38-class mappings and disease remedy database
│   ├── dataset.py                  # PyTorch Dataset loaders and augmentation transforms
│   ├── explainability.py           # Grad-CAM heatmap generator and diagnosis formatter
│   ├── leaf_validator.py           # Botanical Leaf Quality Gate (OOD non-leaf rejection)
│   ├── segmentation.py             # HSV and Otsu color thresholding utilities
│   └── train.py                    # PyTorch local training and evaluation loops
├── tests/                          # Automated test suites
├── train_on_colab.ipynb            # Google Colab T4 GPU training notebook (5 epochs, <10 mins)
├── run.py                          # Unified CLI entrypoint (api, web, mobile, train, explain)
├── requirements.txt                # Python backend dependencies
└── README_V2.md                    # Primary technical architecture documentation
```

---

## 🚀 12. Step-by-Step Installation & Execution Guide

### Prerequisites
* **Python:** 3.10 or 3.11 ([python.org](https://www.python.org/))
* **Node.js:** 18+ LTS ([nodejs.org](https://nodejs.org/))
* **Git:** Installed on system path

---

### Step 1: Clone Repository & Setup Virtual Environment

```bash
# Clone the repository
git clone https://github.com/jazz93900/leaf_disease_mobile_ui.git
cd plant-disease-detector

# Create virtual environment
python -m venv .venv

# Activate virtual environment
# Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# Windows (Command Prompt):
.\.venv\Scripts\activate.bat
# Linux / macOS:
source .venv/bin/activate

# Install dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt
```

---

### Step 2: Start the FastAPI Backend (Terminal 1)

```bash
python run.py api --port 8000
```
* **Swagger Documentation:** `http://127.0.0.1:8000/docs`
* **Health Endpoint:** `http://127.0.0.1:8000/health`
* *Note: The server binds to `0.0.0.0:8000`, enabling physical mobile devices on the same Wi-Fi network to connect.*

---

### Step 3: Start the Web Dashboard (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```
Open your browser at: **`http://localhost:3000`**

---

### Step 4: Start the Mobile Application (Terminal 3)

```bash
cd mobile
npm install
npx expo start --clear
```

* **To run on Physical Phone (Expo Go):** Scan the generated QR code using the **Expo Go** app (Android) or Camera app (iOS).
* **To run in Mobile Web Browser:** Press `w` in the terminal to launch the web client at `http://localhost:8081`.

---

## 🌐 13. REST API Documentation & Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` | Returns server health status, device (`CPU`/`CUDA`), and loaded class count (38 classes). |
| `POST` | `/predict` | Ingests leaf image (multipart, base64, or URL), executes Botanical Quality Gate, runs MobileNetV3 inference, and returns diagnosis, remedies, and base64 Grad-CAM heatmap. |
| `POST` | `/validate-leaf` | Analyzes image for chlorophyll, foliage ratio, skin tone, and blur before model inference. |
| `POST` | `/predict-batch` | Accepts up to 5 canopy photos and returns ensemble diagnostic voting. |
| `GET` | `/docs` | Interactive Swagger UI for live endpoint testing. |

### Sample Inference Response: Authentic Leaf (`POST /predict`)
```json
{
  "success": true,
  "is_leaf": true,
  "plant": "Tomato",
  "condition": "Early Blight",
  "is_healthy": false,
  "confidence": 0.9984,
  "remedy": "Ensure good spacing for air circulation. Avoid overhead watering. Apply copper-based or chlorothalonil fungicides.",
  "inference_latency_ms": 11.2,
  "gradcam_heatmap_base64": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "quality": {
    "is_leaf": true,
    "code": "VALID_LEAF",
    "reason": "Plant leaf verified successfully.",
    "chlorophyll_ratio": 0.342,
    "foliage_ratio": 0.485,
    "sharpness": 142.6,
    "brightness": 128.4
  }
}
```

### Sample Rejection Response: Non-Leaf Image (`POST /predict`)
```json
{
  "success": false,
  "is_leaf": false,
  "error": "Non-leaf image detected: Insufficient green chlorophyll or plant foliage detected (green foliage is only 0.4%). Please center a crop leaf in the frame.",
  "plant": null,
  "condition": null,
  "is_healthy": null,
  "confidence": 0.0,
  "remedy": null,
  "inference_latency_ms": 4.1,
  "gradcam_heatmap_base64": null,
  "quality": {
    "is_leaf": false,
    "code": "NO_LEAF_DETECTED",
    "reason": "No plant leaf detected in the photo (green foliage is only 0.4%). Please center a crop leaf in the frame.",
    "chlorophyll_ratio": 0.004,
    "foliage_ratio": 0.012,
    "sharpness": 18.2,
    "brightness": 115.0
  }
}
```

---

## 🔮 14. Completed Milestones & Future Roadmap

### ✅ Completed in v2.0
- [x] **38-Class PlantVillage Expansion:** Expanded taxonomy from 15 to all 38 classes across 14 crops.
- [x] **State-of-the-Art Accuracy:** Reached **99.73% validation accuracy** and 0.0087 validation loss.
- [x] **Botanical Leaf Quality Gate:** Built `src/leaf_validator.py` with chlorophyll, foliage, skin tone, and blur filters to prevent non-leaf false positives.
- [x] **Lightweight Architecture:** Migrated to MobileNetV3-Small (4.48 MB checkpoint, <12ms CPU latency).
- [x] **Google Colab GPU Pipeline:** Provided `train_on_colab.ipynb` for 10-minute automated cloud retraining.
- [x] **Authentic Benchmark Demos:** Replaced synthetic graphics with real field test leaf photographs.
- [x] **Non-Leaf UI Experience:** Added client-side canvas pre-flight and dedicated "No Leaf Detected" screen in Web and Mobile apps.

### 🚀 Future Roadmap
1. **Client-Side INT8 TFLite & ONNX Runtime:**
   * Quantize `mobilenet_v3_best.pth` to an INT8 `.tflite` model ($< 2.5$ MB) to execute completely client-side in the mobile app via `react-native-fast-tflite` for 100% offline field diagnostics.
2. **Multilingual Audio Diagnosis:**
   * Integrate Speech-to-Text and Text-to-Speech in regional languages (Hindi, Marathi, Telugu, Tamil, Kannada, Punjabi) to make diagnoses accessible to non-literate farmers.
3. **Autonomous Drone (UAV) Field Surveillance:**
   * Stream 4K video feeds from agricultural drones directly into `/predict-batch` to generate canopy disease density heatmaps across entire farm acreage.
4. **Direct Agrochemical Cooperative Supply Chain:**
   * Link recommended active ingredients (e.g., Mancozeb, Neem oil, Trichoderma) directly to local certified Krishi Vigyan Kendra (KVK) distribution centers.

---

## 📜 License
This project is open-source and distributed under the **MIT License**.
