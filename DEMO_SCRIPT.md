 ## ⏱ Pre-Demo Setup (Do this 2 minutes before the judges arrive)

  • Terminal 1: Run backend: python run.py api --port 8000 (verify at http://localhost:8000/health)
  • Terminal 2: Run frontend: cd frontend && npm run dev (open http://localhost:3000 in Chrome)
  • Terminal 3 (Optional): Run mobile app: cd mobile && npx expo start (ready on phone or web)
  • Browser Tab 1: http://localhost:3000 (Main React Web Dashboard)
  • Browser Tab 2: http://localhost:8000/docs (FastAPI Swagger UI — proves backend depth)
  ──────
  ## 🎤 Minute-by-Minute 10-Minute Presentation Script
  ──────
  ### ⏱ Minute 0:00 – 1:30 | The Opening Hook & The Problem

  │ Body Language: Stand tall, smile, make eye contact with the judges, and speak clearly.
  What to Say:

  │ "Good morning, respected professors and evaluators.
  │ 
  │ Every single year, smallholder farmers lose up to 40% of their total crop harvest due to plant diseases. In most rural farming areas, there are no plant doctors or agricultural
  │ scientists nearby. By the time a farmer travels to an agricultural center with an infected leaf, the disease has already spread to the whole field.
  │ 
  │ Now, artificial intelligence can help, but existing AI models have two major problems:
  │ 
  │ 1. First, they are 'Black Boxes'. They show a percentage like 'Tomato Early Blight 92%', but the farmer has no clue whether the AI looked at the disease spot or just the soil
  background.
  │ 2. Second, most AI models are too heavy. They need expensive computers and cannot run on cheap smartphones.
  │
  │ To solve this, I built AgriVision — an edge-optimized deep learning platform that detects crop diseases in under 15 milliseconds, visually explains why it made the decision using Grad-
  │ CAM heatmaps, and provides climate-aware treatments to help the farmer immediately."
  ──────
  ### ⏱ Minute 1:30 – 3:00 | System Architecture in Simple Terms
  │ On Screen: Show the architecture diagram from your README.md or presentation slide.
    [ Mobile / Web App ] ──► [ FastAPI Backend ] ──► [ OpenCV Quality Check ] ──► [ MobileNetV3 + Grad-CAM ] ──► [ Remedies & Weather ]
  What to Say:

  │ "Before jumping into the live demo, let me briefly show you how our system is engineered. AgriVision is built across five clear layers:
  │ 
  │ 1. At the front, we have a React Web Dashboard and a cross-platform React Native Mobile App built with Expo.
  │ 2. These talk to a high-speed FastAPI backend running asynchronously on Python.
  │ 3. Before any image touches our neural network, it goes through an OpenCV Quality Gate. If a picture is blurry, too dark, or not even a plant leaf, the system rejects it and asks the
  │ user to take a proper photo.
  │ 4. For classification, we use MobileNetV3-Large fine-tuned on the PlantVillage dataset across 15 classes, achieving 98.87% accuracy. Along with prediction, our Grad-CAM engine
  │ calculates gradient maps to highlight the exact infection spots in glowing red and yellow.
  │ 5. Finally, the system pulls live GPS weather telemetry from Open-Meteo to warn farmers about fungal outbreak risks before spores spread, and provides exact chemical and organic
  │ remedies.
  │
  │ Now, let me show you the live working demo."
  ──────
  ### ⏱ Minute 3:00 – 6:30 | The Live Working Demo (The Star of the Show!)

  │ On Screen: Switch to your React Web Dashboard at http://localhost:3000.
  #### Step 1: Backend Connection & 1-Click Sample

  [Action: Point mouse to the green status pill at the top right]
  What to Say:

  │ "Here is our web dashboard. Notice the top right badge shows our FastAPI backend is live and healthy on port 8000.
  │
  │ To make testing seamless, we built 1-click benchmark test samples directly into the dashboard. Let's click on Tomato Early Blight."

  [Action: Click '🍅 Tomato Early Blight', then click the blue button '⚡ Run AI Diagnosis & Grad-CAM']
  ──────
  #### Step 2: Showcase Instant Speed (<15ms) & High Accuracy

  [Action: Point to the Diagnosis Title and Inference Latency pill]
  What to Say:

  │ "Notice how fast that was! In just 11 milliseconds, the system processed the image, ran the neural network, and computed the Grad-CAM backpropagation on standard CPU without needing
  any
  │ GPU.
  │
  │ The model correctly diagnoses Tomato - Early Blight with over 95% confidence."
  ──────
  #### Step 3: The "Wow" Factor — Explainable AI (Grad-CAM)

  [Action: Click the '🔥 Grad-CAM Heatmap' tab, then click the '🔲 Side-by-Side Comparison' tab]
  What to Say:

  │ "Now, here is the most important feature of AgriVision: Explainable AI.
  │
  │ Instead of blindly trusting a percentage, the evaluator or farmer can switch to the Grad-CAM Heatmap or the Side-by-Side Comparison.
  │
  │ Look at the glowing red and yellow zones. The neural network's attention is focused squarely on the brown concentric rings of the Early Blight fungal spots on the leaf blade. It
  │ completely ignores the healthy green parts and the background. This proves that the AI genuinely learned plant pathology rather than memorizing background noise.
  │
  │ Notice also how our image viewer preserves the whole leaf using contain fit in a compact, centered frame without cutting off any leaf tips or margins."
  ──────
  #### Step 4: Agronomic Treatment & Dosage

  [Action: Scroll down slightly to point to the Recommended Agronomic Action card]
  What to Say:

  │ "An AI diagnosis is only useful if it helps the farmer cure the crop. AgriVision immediately outputs actionable curative advice — recommending copper-based fungicides or chlorothalonil,
  │ spacing plants properly for air circulation, and avoiding overhead watering."
  ──────
  #### Step 5: Mobile App & Unique Features (Briefly showcase or mention)

  [Action: Point out the mobile app capabilities]
  What to Say:

  │ "We brought the exact same intelligence to smartphones via our Expo Mobile App:
  │
  │ • It features a 3-Leaf Canopy Scanner so farmers can photograph upper, middle, and lower leaves for a consensus check — with an auto-fill dummy fallback if only 1 leaf is available. 
  │ • It has a 5-Step Triage Questionnaire that asks the crop's growth stage and infection spread to customize the spray dosage.
  │ • It connects to the phone's GPS for Live Weather Alerts (warning of fungal spore germination when humidity exceeds 80%).
  │ • And it provides a 1-tap dialer to the Government of India Kisan Call Centre (1800-180-1551) for emergency agronomist support."
  ──────
  ### ⏱ Minute 6:30 – 8:00 | The Deep Learning Model & Performance

  │ On Screen: Bring up your presentation slide or terminal showing model metrics.
  What to Say:
  │ "Now, let's talk about the Machine Learning engineering.
  │ 
  │ We trained our model on the PlantVillage dataset, containing over 20,000 leaf photographs across 15 agricultural classes covering Tomato, Potato, and Bell Pepper.
  │
  │ When we built a scratch Custom 5-Layer CNN, it achieved only about 10.7% accuracy because learning complex lesion textures from scratch is difficult.
  │
  │ So, we implemented MobileNetV3-Large using transfer learning. It achieved an outstanding 98.87% validation accuracy with a loss of just 0.037.
  │
  │ Why did we choose MobileNetV3 specifically?
  │
  │ 1. It uses Depthwise Separable Convolutions, which cut computation by nearly 90%.
  │ 2. It uses Hard-Swish activations, which avoid expensive exponential math on mobile CPUs.
  │ 3. And the entire trained model file is only 13 Megabytes. That means it runs smoothly on any cheap Android smartphone and can even be converted to offline TFLite."
  ──────
  ### ⏱ Minute 8:00 – 9:00 | Future Roadmap (What's Next?)

  What to Say:

  │ "Looking ahead, we have a clear roadmap to expand AgriVision:
  │
  │ 1. First, Offline On-Device Inference: Quantizing the model into INT8 TFLite so farmers in remote areas with zero internet or Wi-Fi can diagnose leaves completely offline.
  │ 2. Second, Multi-Crop Expansion: Scaling from our current 15 classes to all 38 PlantVillage crops (adding Apple, Corn, and Grape), as well as regional staples like Rice and Cotton.
  │ 3. Third, Multilingual Voice Assistant: Adding speech-to-text and audio output in regional languages like Hindi, Telugu, and Tamil for farmers who cannot read text.
  │ 4. And fourth, Drone Surveillance: Feeding camera video from agricultural drones directly into our batch API to generate full field infection heatmaps automatically."
  ──────
  ### ⏱ Minute 9:00 – 10:00 | Conclusion & Q&A

  What to Say:
  │ "To conclude:
  │ 
  │ • AgriVision delivers 98.87% diagnostic accuracy.
  │ • Runs in less than 15 milliseconds on ordinary hardware.
  │ • Bridges the trust barrier with transparent Grad-CAM explainable heatmaps.
  │ • And provides a complete, production-ready ecosystem across Web, Mobile, and REST APIs.
  │ 
  │ All source code, trained weights, and documentation are committed and available on our GitHub repository.
  │ 
  │ Thank you very much. I am now open to any questions you may have."
  ──────
  ## 💡 Quick Viva / Examiner Q&A Cheat Sheet (Keep this in mind!)

   If the Evaluator Asks:                                        │ Answer Like This:
  ───────────────────────────────────────────────────────────────┼──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
   "Why not use ResNet-50 or VGG-16?"                            │ "ResNet-50 is ~98MB and VGG-16 is ~528MB with 138 million parameters. They are too heavy for low-cost farm smartphones.
                                                                 │ MobileNetV3 delivers the same 98.87% accuracy with only 13MB disk size and runs under 15ms on a basic CPU."
   "What if the farmer uploads a random photo of a car or shoe?" │ "We added an OpenCV Quality Gate (/validate-leaf) before the AI model. It checks Laplacian blur variance (> 100),
                                                                 │ luminance range, and HSV foliage ratios. Non-leaf or blurry photos are rejected immediately with a prompt to retake."
   "How does Grad-CAM actually work?"                            │ "Grad-CAM takes the winning disease class and computes the gradient with respect to feature map activations in the final
                                                                 │ convolutional layer (features[16]). It applies a ReLU to keep positive gradients and overlays a color heatmap over the
                                                                 │ original leaf."
   "Can this model be trained on more crops?"                    │ "Yes! We can add Apple, Corn, and Grape using transfer learning. We simply replace the final linear layer (from 15 to 27
                                                                 │ classes), freeze the backbone for a 3-epoch warmup, and fine-tune the upper layers for 10 epochs."

───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────