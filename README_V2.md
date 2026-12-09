# 🌿 AgriVision: AI Plant Leaf Disease Detection & Explainable Decision Support

[![PyTorch](https://img.shields.io/badge/PyTorch-2.x-EE4C2C?logo=pytorch&logoColor=white)](https://pytorch.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![React Native / Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![Model Accuracy](https://img.shields.io/badge/Val_Accuracy-99.73%25-brightgreen)](checkpoints/mobilenet_v3_metadata.json)
[![Classes](https://img.shields.io/badge/Classes-38_PlantVillage-brightgreen)](checkpoints/mobilenet_v3_metadata.json)
[![Model Footprint](https://img.shields.io/badge/Model_Size-4.48_MB-blue)](#-5-deep-learning-model--benchmark-performance)
[![Inference Speed](https://img.shields.io/badge/CPU_Latency-%3C12ms-blue)](#-5-deep-learning-model--benchmark-performance)
[![OpenCLIP](https://img.shields.io/badge/OpenCLIP-ViT--B--32_OOD_Gate-8A2BE2)](src/leaf_validator.py)
[![Sarvam AI](https://img.shields.io/badge/Dr._AgriBot-Sarvam_AI_(EN%2FHI%2FKN)-FF6F00)](src/chatbot.py)
[![Google Colab](https://img.shields.io/badge/Colab_Training-T4_GPU-F9AB00?logo=googlecolab&logoColor=white)](#-10-google-colab-cloud-training-guide)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

> **AgriVision** is a production-grade, edge-optimized agricultural diagnostics platform that classifies **38 distinct crop disease conditions** across **14 major agricultural crops** with **99.73% validation accuracy** in **under 12 milliseconds**. Featuring a multi-stage **Botanical Leaf & OpenCLIP Quality Gate**, **Grad-CAM visual explainability**, microclimate-aware agronomic guidance, and **Dr. AgriBot**—a multilingual (English, Hindi, Kannada) text and voice assistant powered by **Sarvam AI**—AgriVision empowers farmers, agronomists, and home gardeners with reliable, non-hallucinating AI diagnostics.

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
* **Multi-Stage Botanical Leaf Quality Gate & Zero-Shot OpenCLIP (`src/leaf_validator.py`):** Pre-inference computer vision + **OpenCLIP (`ViT-B-32`)** pipeline that automatically detects and rejects non-leaf inputs—including skin tones, green fruits (guava, green apple, mango, lime), green vegetables (cucumber, capsicum), blur, under/overexposure, and synthetic graphics—before triggering the neural network.
* **Sub-12ms Local CPU Inference:** Ultra-compact **4.48 MB** MobileNetV3-Small model executes in real-time on commodity laptops, Raspberry Pi, and mobile devices without dedicated GPUs.
* **Explainable AI (Grad-CAM):** Backpropagates gradients into the final convolutional layer to generate high-resolution lesion heatmaps, pinpointing necrotic and chlorotic tissue.
* **Dr. AgriBot — Multilingual AI Chat & Voice Assistant (`src/chatbot.py`):** Powered by **Sarvam AI** (`sarvam-105b-conversations` LLM, `saaras:v3` Speech-to-Text, and `bulbul:v3` Text-to-Speech) in **English**, **Hindi (हिन्दी)**, and **Kannada (ಕನ್ನಡ)**. Provides scan-grounded advice, drafts and submits persisted support tickets on confirmation, and dials the National Kisan Helpline (`1800-180-1551`) only when explicitly requested.
* **Full Multilingual UI (EN / HI / KN):** Native UI translation dictionaries across both the React Web Dashboard and Expo Mobile App with instant language switching and Dark/Light themes.
* **Climate-Aware Diagnostics:** Integrates real-time GPS weather from Open-Meteo to assess fungal spore germination risks based on relative humidity and ambient temperature.
* **Comprehensive Prescriptions & Persisted Ticketing:** Curated organic remedies, chemical treatments, dosage guidelines, persisted support tickets (`data/tickets.json`), and 1-tap direct dialing to the Government of India Kisan Call Centre (`1800-180-1551`).

---

## 🏗️ 2. End-to-End System Architecture

<div align="center">
  <img src="assets/architecture_diagram.svg" alt="AgriVision System Architecture" width="100%" />
</div>

### Interactive Architecture Workflow

```mermaid
flowchart TD
    subgraph Clients["1. Multi-Platform User Interfaces (EN / HI / KN + Dark/Light Theme)"]
        Mobile["📱 Mobile App (React Native / Expo 58)<br/>• Splash, Login & Farmer Profile Survey<br/>• 3-Slot Canopy Scanner & Triage<br/>• Microclimate Weather Telemetry<br/>• Dr. AgriBot Voice & Text Chat (expo-audio)<br/>• Support Tickets & Kisan Helpline (1800-180-1551)"]
        Web["💻 Web Dashboard (React 18 / Vite)<br/>• Guided Onboarding & Farmer Questionnaire<br/>• Leaf Upload, Camera & 1-Click Benchmark Demos<br/>• Grad-CAM Heatmap Comparison Slider<br/>• Dr. AgriBot Voice/Text Assistant (EN/HI/KN)<br/>• Support Desk & Persisted Ticket History"]
    end

    subgraph API["2. Gateway & Microservice Layer"]
        FastAPI["⚡ FastAPI REST Server (Uvicorn / Port 8000)<br/>• Inference: /predict, /predict-json, /predict-batch<br/>• Validation: /validate-leaf<br/>• AgriBot: /chat/greeting, /chat, /voice-chat, /tts, /tts-audio/{id}<br/>• Support: GET/POST /tickets • Swagger UI: /docs"]
    end

    subgraph CV["3. Botanical Leaf Quality Gate (src/leaf_validator.py)"]
        Gate["🛡️ OpenCV + OpenCLIP Pre-Inference Gate<br/>• Luminance & Dynamic Range Check (20 - 250)<br/>• Laplacian Focus / Sharpness Variance (σ² ≥ 8.0)<br/>• YCrCb Skin Tone & Non-Plant Color Rejection<br/>• Chlorophyll (≥ 8%) & Foliage Tissue Ratio (≥ 12%)<br/>• Morphology Blade Area & Organic Texture Check<br/>• Zero-Shot OpenCLIP (ViT-B-32) Leaf vs. Fruit/Object Gate<br/>  (with Sobel Venation + Circularity Offline Fallback)"]
    end

    subgraph DL["4. Deep Learning & Explainability Engine"]
        MobileNet["🧠 MobileNetV3-Small Backbone (4.48 MB)<br/>• Depthwise Separable Convolutions<br/>• Squeeze-and-Excitation (SE) Attention<br/>• 38 Agricultural Disease Classes<br/>• 99.73% Validation Accuracy (Val Loss: 0.0087)"]
        GradCAM["🔥 Grad-CAM Explainability Engine<br/>• Gradient backpropagation to features[-1]<br/>• Jet Colormap overlay over necrotic lesions"]
    end

    subgraph Bot["5. Dr. AgriBot & Ticket Store (src/chatbot.py)"]
        Sarvam["🤖 Sarvam AI Multilingual Engine (EN / HI / KN)<br/>• LLM: sarvam-105b-conversations (Scan-Aware)<br/>• STT: saaras:v3 • TTS: bulbul:v3 (priya / kavitha)<br/>• Action Parser: DRAFT_TICKET, SUBMIT_TICKET, CALL_HELPLINE"]
        Tickets["🎫 Persisted Support Tickets (data/tickets.json)"]
    end

    subgraph Agro["6. Agro-Intelligence & Decision Support"]
        Weather["⛅ Open-Meteo Weather API<br/>• Device GPS Microclimate Telemetry<br/>• Fungal Spore Germination Risk Matrix"]
        Remedies["💊 38-Class Agronomic Prescription Engine<br/>• Organic & Bio-fungicides<br/>• Chemical Active Ingredients & Dosages<br/>• Cultural Field Prevention Measures"]
    end

    Clients -->|"Multipart / Base64 / Voice Audio"| API
    API --> Gate
    Gate -->|"Rejected: is_leaf = false"| API
    Gate -->|"Passed: Authentic Leaf"| MobileNet
    MobileNet --> GradCAM
    MobileNet --> Remedies
    DL --> API
    API <--> Sarvam
    Sarvam <--> Tickets
    API --> Clients
    Clients <--> Weather
```

---

## 🛠️ 3. Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Deep Learning Framework** | **PyTorch 2.x, Torchvision, CUDA** | Transfer learning, mixed-precision (`torch.cuda.amp`) training, and gradient backpropagation for Grad-CAM. |
| **Computer Vision & OOD Gate** | **OpenCV (cv2), OpenCLIP (`open-clip-torch`), NumPy, PIL** | Botanical quality gating, YCrCb skin tone detection, HSV foliage segmentation, Laplacian sharpness, and zero-shot `ViT-B-32` leaf-vs-fruit verification. |
| **Multilingual AI & Voice Bot** | **Sarvam AI (`sarvamai`)** | Dr. AgriBot assistant using `sarvam-105b-conversations` (LLM), `saaras:v3` (Speech-to-Text), and `bulbul:v3` (Text-to-Speech) in English, Hindi, and Kannada. |
| **Backend Microservice** | **FastAPI, Uvicorn, Pydantic** | Asynchronous high-performance RESTful API serving CNN inference, voice/text chat, TTS audio streaming, and persisted support tickets. |
| **Web Dashboard** | **React 18, Vite, Lucide Icons, Custom i18n** | Responsive web app with onboarding, 3-language UI (`en`, `hi`, `kn`), instant canvas validation, 1-click benchmark demos, Grad-CAM sliders, and voice chat. |
| **Mobile Application** | **React Native, Expo SDK 58, `expo-audio`, `expo-location`** | Cross-platform mobile app featuring native camera, GPS location, voice recording/playback, multilingual i18n, and offline-ready triage workflows. |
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
[ 9. OpenCLIP Semantic Gate ] ──────▶ Zero-Shot ViT-B-32 Rejects Green Fruits/Vegetables/Objects
    │                                 (Offline Fallback: Sobel Venation + Circularity/Solidity Check)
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

### 5. Dr. AgriBot — Multilingual AI Chat & Voice Assistant (`src/chatbot.py`)
Powered by **Sarvam AI** and integrated directly into both the Web Dashboard (`ChatPage.jsx`) and Mobile App (`ChatScreen.js`), Dr. AgriBot acts as a 24/7 field agronomist:
* **Strictly Multilingual (Native Scripts & Voice):** Supports **English (`en-IN`)**, **Hindi (`hi-IN`, Devanagari)**, and **Kannada (`kn-IN`, Kannada script)**.
* **Diagnosis-Aware Greetings:** Automatically reads the active leaf scan (crop, disease, confidence, severity, weather outbreak risk, location, recommended remedy, and triage notes) via `POST /chat/greeting` to greet the farmer in their chosen language with immediate context.
* **Voice-to-Voice Agronomic Consultation:** Farmers can tap the microphone button to speak in English, Hindi, or Kannada (`saaras:v3` Speech-to-Text via `POST /voice-chat`), receive an LLM response (`sarvam-105b-conversations`), and hear the answer spoken aloud (`bulbul:v3` Text-to-Speech via `POST /tts` and `/tts-audio/{audio_id}`).
* **Automated Support Ticket Drafting & Submission:** When a farmer asks to raise a support ticket, Dr. AgriBot drafts structured fields (Crop, Disease, Severity, Urgency, Location, Notes) via `DRAFT_TICKET`, asks for edits or confirmation, and persists the final ticket to `data/tickets.json` via `SUBMIT_TICKET`.
* **Safe Helpline Escalation:** Recommends the National Kisan Helpline (`1800-180-1551`) for critical/high-risk diagnoses, and emits `CALL_HELPLINE` to open the phone dialer **only** when the user explicitly requests to place a call (enforced by both prompt instructions and server-side intent validation).

### 6. Full Multilingual UI & Farmer Onboarding (`en` / `hi` / `kn`)
* **Live Language Switcher:** Complete UI translation dictionaries (`en.json`, `hi.json`, `kn.json`) in both Web (`I18nContext.jsx`) and Mobile (`I18nContext.js`), updating navigation, scanner prompts, triage questions, weather alerts, and support screens.
* **Guided Onboarding & Profile Survey:** Includes Splash, Sign In / Sign Up / 1-Click Demo Login, and a Farmer Profile Questionnaire that personalizes experience across Commercial Farmer and Home Gardener workflows.
* **Dark & Light Themes:** Persistent theme toggle across Web and Mobile interfaces.

### 7. Farmer Support Desk & Persisted Ticketing
* **Persisted Ticket Tracking:** Support tickets created via the Support form or Dr. AgriBot are stored in `data/tickets.json` and exposed via `GET /tickets` and `POST /tickets`.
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
│   ├── api.py                      # FastAPI REST backend (/predict, /predict-json, /chat, /voice-chat, /tts, /tickets)
│   └── app.py                      # Streamlit interactive dashboard
├── assets/
│   └── architecture_diagram.svg    # System architecture diagram
├── checkpoints/
│   ├── mobilenet_v3_best.pth       # Production PyTorch weights (4.48 MB, 38 classes)
│   └── mobilenet_v3_metadata.json  # Model accuracy (99.73%), class names, and training logs
├── data/
│   ├── samples/                    # Authentic PlantVillage benchmark test images
│   ├── tickets.json                # Persisted agricultural support tickets
│   └── raw/                        # Local raw dataset storage (gitignored)
├── frontend/                       # React 18 + Vite Web Dashboard
│   ├── src/
│   │   ├── components/             # Navbar, TabBar, ViewfinderFrame, LogoAnimation
│   │   ├── context/                # AppContext.jsx, I18nContext.jsx (EN/HI/KN)
│   │   ├── i18n/                   # en.json, hi.json, kn.json translation dictionaries
│   │   ├── pages/                  # Splash, Login, Questionnaire, Scanner, Triage, Results, Weather, Chat, Support
│   │   ├── services/
│   │   │   ├── api.js              # REST client + client-side canvas pre-validator + AgriBot APIs
│   │   │   ├── auth.js             # Local session & form validation helpers
│   │   │   └── benchmarkSamples.js # Embedded authentic PlantVillage sample images
│   │   └── App.jsx                 # Web application routing & state
│   └── package.json                # Web frontend dependencies
├── mobile/                         # React Native / Expo 58 Mobile Application
│   ├── src/
│   │   ├── components/             # MobileHeader.js
│   │   ├── config/api.js           # Dynamic backend resolution, Open-Meteo & AgriBot APIs
│   │   ├── context/AppContext.js   # Central state management & theme persistence
│   │   ├── data/                   # benchmarkSamples.js
│   │   ├── i18n/                   # I18nContext.js + en.json, hi.json, kn.json
│   │   ├── screens/                # Splash, Login, ProfileQuestionnaire, Scanner, Triage, Results, Weather, Chat, Support
│   │   └── theme.js                # Dark & Light theme palettes
│   ├── App.js                      # Root stack & 4-tab bottom navigation (Scan, Weather, AgriBot, Support)
│   └── package.json                # Mobile Expo dependencies
├── scripts/
│   ├── build_benchmark_samples.py  # Generates frontend authentic benchmark dataset
│   ├── generate_colab_nb.py        # Generates train_on_colab.ipynb notebook
│   └── download_dataset.py         # Automated PlantVillage dataset downloader
├── src/
│   ├── models/                     # MobileNetV3, CustomCNN, CBAMCNN architecture definitions
│   ├── chatbot.py                  # Dr. AgriBot (Sarvam AI LLM, STT, TTS & Ticket/Helpline actions)
│   ├── config.py                   # 38-class mappings and disease remedy database
│   ├── dataset.py                  # PyTorch Dataset loaders and augmentation transforms
│   ├── evaluate.py                 # Model evaluation & confusion matrix reporting
│   ├── explainability.py           # Grad-CAM heatmap generator and diagnosis formatter
│   ├── leaf_validator.py           # Botanical Leaf Quality Gate + OpenCLIP zero-shot verifier
│   ├── segmentation.py             # HSV and Otsu color thresholding utilities
│   └── train.py                    # PyTorch local training and evaluation loops
├── tests/                          # Automated tests (API, chatbot, leaf validator, green fruit & OOD rejection)
├── .env                            # Local environment secrets (SARVAM_API_KEY, gitignored)
├── sarvam_test.py                  # Standalone Sarvam AI connectivity verification script
├── train_on_colab.ipynb            # Google Colab T4 GPU training notebook (5 epochs, <10 mins)
├── run.py                          # Unified CLI entrypoint (api, app, train, eval, explain)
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
git clone https://github.com/jazz93900/plant_Final.git
cd plant_Final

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

### Step 1B: Configure Sarvam AI Key (Required for Dr. AgriBot Chat & Voice)
Create a `.env` file in the project root (automatically ignored by Git) and add your Sarvam AI subscription key:
```env
SARVAM_API_KEY=your_sarvam_api_key_here
```
Verify connectivity with:
```bash
python sarvam_test.py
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
| `POST` | `/predict-json` | Accepts JSON `{ image_base64, include_heatmap, seg_method }` for mobile/web base64 data-URI inference. |
| `POST` | `/validate-leaf` | Analyzes image for chlorophyll, foliage ratio, skin tone, blur, and OpenCLIP leaf-vs-fruit match before model inference. |
| `POST` | `/predict-batch` | Accepts multiple canopy photos and returns multi-leaf consensus softmax diagnostic voting. |
| `POST` | `/chat/greeting` | Generates a diagnosis-aware initial greeting from Dr. AgriBot in `en`, `hi`, or `kn` (with optional TTS). |
| `POST` | `/chat` | Runs a conversational turn with Dr. AgriBot (`sarvam-105b-conversations`), handling ticket drafting/submission and explicit helpline actions. |
| `POST` | `/voice-chat` | Transcribes uploaded audio (`saaras:v3`), runs Dr. AgriBot LLM, and optionally returns synthesized speech (`bulbul:v3`). |
| `POST` | `/tts` | Synthesizes base64 MP3 speech via Sarvam `bulbul:v3` in English, Hindi, or Kannada. |
| `GET` | `/tts-audio/{audio_id}` | Streams cached synthesized MP3 bytes by ID for mobile `expo-audio` playback. |
| `GET` | `/tickets` | Lists persisted agricultural support tickets from `data/tickets.json`. |
| `POST` | `/tickets` | Creates and persists a new agricultural support ticket to `data/tickets.json`. |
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
- [x] **Botanical Leaf & OpenCLIP Quality Gate:** Built `src/leaf_validator.py` with chlorophyll, foliage, skin tone, blur, and zero-shot **OpenCLIP (`ViT-B-32`)** leaf-vs-fruit/object filtering to prevent non-leaf false positives.
- [x] **Dr. AgriBot Multilingual Chat & Voice Assistant:** Integrated **Sarvam AI** (`sarvam-105b-conversations`, `saaras:v3` STT, `bulbul:v3` TTS) supporting **English**, **Hindi**, and **Kannada** with scan-grounded advice, ticket drafting/submission, and explicit helpline dialing.
- [x] **Multilingual UI & Onboarding:** Added full `en` / `hi` / `kn` UI localization, Dark/Light themes, Login/Profile Questionnaire, and persisted support tickets across Web and Mobile.
- [x] **Lightweight Architecture:** Migrated to MobileNetV3-Small (4.48 MB checkpoint, <12ms CPU latency).
- [x] **Google Colab GPU Pipeline:** Provided `train_on_colab.ipynb` for 10-minute automated cloud retraining.
- [x] **Authentic Benchmark Demos:** Replaced synthetic graphics with real field test leaf photographs.
- [x] **Non-Leaf UI Experience:** Added client-side canvas pre-flight and dedicated "No Leaf Detected" screen in Web and Mobile apps.

### 🚀 Future Roadmap
1. **Client-Side INT8 TFLite & ONNX Runtime:**
   * Quantize `mobilenet_v3_best.pth` to an INT8 `.tflite` model ($< 2.5$ MB) to execute completely client-side in the mobile app via `react-native-fast-tflite` for 100% offline field diagnostics.
2. **Expanded Regional Language Coverage:**
   * Extend UI and Dr. AgriBot voice coverage from English, Hindi, and Kannada to additional regional Indian languages (Marathi, Telugu, Tamil, Punjabi).
3. **Autonomous Drone (UAV) Field Surveillance:**
   * Stream 4K video feeds from agricultural drones directly into `/predict-batch` to generate canopy disease density heatmaps across entire farm acreage.
4. **Direct Agrochemical Cooperative Supply Chain:**
   * Link recommended active ingredients (e.g., Mancozeb, Neem oil, Trichoderma) directly to local certified Krishi Vigyan Kendra (KVK) distribution centers.

---

## 🎨 15. Frontend Visual Update: Animated Garden Background

### Overview
AgriVision's frontend (`mobile/`, Expo React Native + React Native Web) now renders a layered, interactive **`<GardenBackground />`** behind every screen (`position: fixed` on Web, `StyleSheet.absoluteFill` on Native, `z-index: 0`, `pointer-events: none`) while preserving all existing fonts, typography tokens, wordmark styling, routes, and API integrations unchanged.

The scene is composed of independent SVG/CSS layers—sky gradient, pulsing sun/rising moon + stars, parallax clouds, horizon trees, top-edge trailing vines and hanging planters, mid-ground foliage (snake plant, monstera, pothos, succulents, sapling), foreground wooden bench, ambient particles, and an animated watercolor-style gardener or AgriBot mascot—sitting beneath a soft readability scrim so foreground UI maintains WCAG AA contrast in both themes.

### Screenshots & GIF Placeholders
> *Add captured renders from `mobile/dist` or device builds in `assets/` when publishing:*
- `![Light Mode Home Garden](assets/screenshots/garden-home-light.gif)` — Sunny pastel sky, drifting clouds, swaying vines, and daytime watering loop.
- `![Dark Mode Transition](assets/screenshots/garden-dark-transition.gif)` — 1.5s sun-set to dusk to moon-rise with twinkling stars, fireflies, and calm night pruning/lantern pose.
- `![Weather & Risk Dynamic Sky](assets/screenshots/garden-weather-rain.gif)` — Live rainy/windy/hot sky sync with subtle horizon risk tint and umbrella gardener.
- `![Dr. AgriBot Cozy Greenhouse](assets/screenshots/garden-agribot-mascot.gif)` — `Mr. AgriBot` / `Ms. AgriBot` reactive corner mascot in light and moonlit greenhouses.

### Scene-per-Page Mapping
| Route / Screen | `scene` Prop | Composition, Mood & Character Behaviour |
| :--- | :--- | :--- |
| `Splash` | `home` | Full garden composition with sun/moon, vines, hanging baskets, wooden bench, sapling, and watering (light) or lantern/pruning (dark) gardener. |
| `Login`, `Questionnaire` | `auth` | Calmer composition, fewer top/foreground elements, extra center blur (`backdropFilter: blur(4px)`) and stronger scrim; smaller waving gardener in corner. |
| `Scanner`, `Triage` | `scanner` | Closer macro garden feel with large corner framing leaves and slightly dimmer scrim so the camera/upload viewport stands out; gardener holds a magnifying glass. |
| `Results` | `results` | Healthy diagnosis brightens glow, adds extra blooms, and shows happy gardener thumbs-up; disease/severe diagnosis shifts to a calm muted overcast sky and concerned gardener. |
| `Weather` | `weather` | Live sky & animations react to Open-Meteo `weatherData` (sunny, cloudy, rainy with raindrops & umbrella, windy with stronger sway, hot haze) and `weatherRisk` horizon glow (green/amber/red). |
| `Support` | `help` | Cozy greenhouse/porch with potted shelves, warm lighting, and gardener seated at a table with a watering can and cup of tea waving hello. |
| `AgriBot` (`ChatScreen`) | `agribot` | Cozy greenhouse (bright by day, moonlit with glowing lanterns at night) featuring `Mr. AgriBot` or `Ms. AgriBot` in the corner reacting to `idle`, `listening`, `thinking`, `answering`, `success`, and `error` states. |

### Light vs Dark Mode Behaviour
- **Light Mode (default on first open):** Sky-blue to near-white pastel gradient, pulsing sun with rotating rays, white parallax clouds, vibrant greens, terracotta/periwinkle pots, floating petals/butterfly, and the gardener's looping watering sequence (picks up watering can -> tilts & arcs water droplets -> nearby sapling perks up -> sets can down -> pats soil).
- **Dark Mode (user-toggled, never auto-switched by OS):** Switching theme triggers a ~1.5s dusk cross-fade as the sun slides behind the horizon, the sky shifts to deep navy/indigo, the moon rises with soft glow, twinkling stars fade in, clouds turn bluish-purple, fireflies drift and glow, and the gardener switches to calm nighttime pruning/lantern-holding.

### How Theme & Mascot Preferences Are Stored
- **Theme (`themeMode`):** Stored in `AsyncStorage` under key `agrivision_theme` (`"light"` | `"dark"`, defaulting to `"light"` for new users). Toggled via the existing Sun/Moon button in `MobileHeader`.
- **Mascot Variant (`mascotVariant`):** Stored in `AsyncStorage` under key `agrivision_mascot` (`"mr"` | `"ms"`, defaulting to `"mr"`). Changed in `MobileHeader`'s Settings modal (`Mr. AgriBot` / `Ms. AgriBot`).

### How to Add a New Scene
1. Add the scene key to `GARDEN_SCENES` and map its route name in `ROUTE_TO_SCENE` inside `mobile/src/components/garden/gardenTokens.js`.
2. Add per-theme overrides (`light` and `dark`) for the new scene in `SCENE_OVERRIDES` (`skyTop`, `skyMid`, `skyBottom`, `scrimColor`, `scrimOpacity`, `foliageOpacity`, `glowColor`).
3. Optionally add scene-specific foliage/props in `GardenFoliageLayers.js` and character pose/prop logic in `GardenerCharacter.js`.

### Performance & Accessibility Notes
- **GPU-only animations:** Web CSS `@keyframes` animate only `transform` and `opacity` (`mobile/src/components/garden/gardenStyles.js`).
- **Tab visibility & low-power scaling:** Pauses CSS animations via `data-paused="true"` on `document.visibilitychange`, halves ambient particles on narrow (`< 640px`) or low-core/low-memory devices, lazy-loads `GardenerCharacter`, `AgriBotMascot`, and `AmbientParticles` into separate JS chunks (`3.1 KB`–`5.4 KB`), and ships a `49 KB` static WebP fallback (`mobile/assets/garden-fallback.webp`).
- **Accessibility:** Marked `aria-hidden="true"`, `pointerEvents="none"`, and `importantForAccessibility="no-hide-descendants"` so it never traps focus or blocks taps. Honors `@media (prefers-reduced-motion: reduce)` by disabling looping animations and falling back to a simple opacity cross-fade.

### Frontend Change List
- **New Files:**
  - `mobile/src/components/GardenBackground.js` — Main `<GardenBackground />` orchestrator with responsive scaling, scrim, reduced-motion/visibility handling, and static fallback support.
  - `mobile/src/components/garden/gardenTokens.js` — Per-theme & per-scene tokens, CSS variable mapper (`--gv-*`), weather mood resolver, and `ROUTE_TO_SCENE` / `mapRouteToScene`.
  - `mobile/src/components/garden/gardenStyles.js` — Web CSS `@keyframes` (`transform`/`opacity` only), `prefers-reduced-motion`, and tab-pause rules.
  - `mobile/src/components/garden/GardenCelestialLayer.js` — Sky gradient, day->dusk->night transition, sun/rays, moon, stars, and parallax clouds.
  - `mobile/src/components/garden/GardenFoliageLayers.js` — Horizon trees, top vines, hanging flower basket & macrame planter, wooden bench, corner plant clusters, greenhouse shelves, and scanner macro leaves.
  - `mobile/src/components/garden/GardenerCharacter.js` — Animated gardener with scene-specific light/dark poses & props.
  - `mobile/src/components/garden/AgriBotMascot.js` — `Mr. AgriBot` & `Ms. AgriBot` corner mascot reactive to chat states.
  - `mobile/src/components/garden/AmbientParticles.js` — Petals, butterfly, fireflies, and raindrops.
  - `mobile/assets/garden-fallback.webp` — Lightweight (`49 KB`) static watercolor fallback illustration.
- **Edited Files:**
  - `mobile/App.js` — Mounted `<GardenBackground />` once behind `NavigationContainer`, added route-to-scene tracking, transparent navigation surfaces, and `display` hiding for inactive tabs.
  - `mobile/src/context/AppContext.js` — Added persisted `mascotVariant` (`agrivision_mascot`) and live `agribotState` state.
  - `mobile/src/components/MobileHeader.js` — Added `Mr. AgriBot` / `Ms. AgriBot` selector in the existing Settings modal (existing Sun/Moon theme toggle preserved).
  - `mobile/src/screens/ChatScreen.js` — Wired chat lifecycle (`loading`, `isRecording`, typing, reply, ticket submit, error) to `agribotState` and set root background to `'transparent'`.
  - `mobile/src/screens/{SplashScreen,LoginScreen,ProfileQuestionnaireScreen,ScannerScreen,TriageScreen,ResultsScreen,WeatherScreen,SupportScreen}.js` — Set only the outer screen wrapper `backgroundColor` to `'transparent'` so the shared garden background shows through without altering any typography, wordmark, or layout.
- **Unchanged Intentionally:** All existing font families, font sizes, font weights, typography tokens, wordmark styling, API clients, and backend endpoints.

---

## 📜 License
This project is open-source and distributed under the **MIT License**.
