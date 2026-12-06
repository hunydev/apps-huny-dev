#!/usr/bin/env bash
set -euo pipefail
dir="${RUNNER_TEMP:?}/catalog-model"
mkdir -p "$dir"
cd "$dir"

fetch() {
  curl --fail --location --silent --show-error --retry 3 --output "$1" "$2"
  echo "$3  $1" | sha256sum --check
}

hf=https://huggingface.co/Qwen/Qwen3-VL-2B-Instruct-GGUF/resolve/52d6c8ffea26cc873ac5ad116f8631268d7eb503
fetch llama.tgz https://github.com/ggml-org/llama.cpp/releases/download/b8851/llama-b8851-bin-ubuntu-x64.tar.gz 5d74be6a322da0ab635c03b63991943fc0db8b9da32e0188c3d07818ce39810d
tar xzf llama.tgz
fetch model.gguf "$hf/Qwen3VL-2B-Instruct-Q4_K_M.gguf" 089d75c52f4b7ffc56ba998ffc50aae89fcafc755f9e7208aacca281dca6c2ae
fetch vision.gguf "$hf/mmproj-Qwen3VL-2B-Instruct-Q8_0.gguf" f9a68fabba69c3b81e153367b2c7521030b0fa8bb0de400c9599c8e6725f9c82
server=$(find "$dir" -name llama-server -type f -print -quit)
export LD_LIBRARY_PATH="$(dirname "$server"):${LD_LIBRARY_PATH:-}"
"$server" -m model.gguf --mmproj vision.gguf --host 127.0.0.1 --port 8181 \
  --threads "$(nproc)" --ctx-size 8192 --parallel 1 --no-webui >server.log 2>&1 &
pid=$!
for _ in {1..90}; do
  if curl -fsS http://127.0.0.1:8181/health >/dev/null 2>&1; then exit 0; fi
  if ! kill -0 "$pid" 2>/dev/null; then tail -30 server.log; exit 1; fi
  sleep 2
done
tail -30 server.log
exit 1
