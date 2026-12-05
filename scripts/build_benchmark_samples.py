import base64
from pathlib import Path

samples = {
    'early_blight': 'data/samples/Tomato___Early_blight/real_sample_001.jpg',
    'late_blight': 'data/samples/Potato___Late_blight/real_sample_001.jpg',
    'healthy': 'data/samples/Tomato___healthy/real_sample_001.jpg',
    'apple_scab': 'data/samples/Apple___Apple_scab/real_sample_001.jpg',
    'corn_rust': 'data/samples/Corn_(maize)___Common_rust_/real_sample_001.jpg',
}

js_lines = [
    '// Authentic botanical leaf photographs for 1-Click presentation demos\n',
    'export const REAL_BENCHMARK_SAMPLES = {\n'
]

for key, p in samples.items():
    data = Path(p).read_bytes()
    b64 = base64.b64encode(data).decode('utf-8')
    js_lines.append(f'  {key}: "data:image/jpeg;base64,{b64}",\n')

js_lines.append('};\n')
Path('frontend/src/services/benchmarkSamples.js').write_text(''.join(js_lines), encoding='utf-8')
print('Wrote frontend/src/services/benchmarkSamples.js successfully!')
