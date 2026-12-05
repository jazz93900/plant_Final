import os
from pathlib import Path
from sarvamai import SarvamAI

# Load SARVAM_API_KEY from .env if not already in environment
env_path = Path(__file__).resolve().parent / ".env"
if env_path.exists():
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

client = SarvamAI(api_subscription_key=os.environ["SARVAM_API_KEY"])

response = client.chat.completions(
    model="sarvam-105b-conversations",
    messages=[
        {"role": "user", "content": "Say hello in one short sentence and confirm you are ready to assist farmers."}
    ],
)

print(response.choices[0].message.content)
