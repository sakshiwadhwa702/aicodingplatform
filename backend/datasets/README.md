# Saturn.ai Dataset Retrieval & Model Training Guide

To train and fine-tune the parallel engines powering Saturn.ai, use these canonical benchmark datasets:

---

## 1. Anti-Cheat & Keystroke Dynamics
- **Dataset:** [CMU Keystroke Dynamics Benchmark Dataset](https://www.kaggle.com/datasets/carnegiecylab/keystroke-dynamics-benchmark-data-set)
- **Source Platform:** Kaggle / GitHub
- **Purpose:** Trains the 1D-CNN / LSTM keystroke dynamics classifier to distinguish organic human typing cadence (varying flight/hold times, backspace revision patterns) from unnatural instant code injections (0ms latency, >150 WPM bursts).

---

## 2. Code Logic Evaluation & AST Parsing (SLS Score)
- **Dataset A:** [Hugging Face CodeSearchNet](https://huggingface.co/datasets/irds/codesearchnet)
- **Dataset B:** [OpenAI HumanEval Benchmark](https://huggingface.co/datasets/openai/openai_humaneval)
- **Source Platform:** Hugging Face Datasets
- **Purpose:** Benchmarks the deterministic AST parsing algorithms against clean function boundaries, branch cyclomatic complexity, variable scope purity, and Big-O theoretical runtime bounds.

---

## 3. Eye Gaze & Camera Proctoring
- **Dataset:** [Kaggle MPIIGaze Face Gaze Dataset](https://www.kaggle.com/datasets/dhruv413/mpiigaze) / SynthesEyes
- **Source Platform:** Kaggle / OpenSource
- **Purpose:** Fine-tunes the MediaPipe Face Mesh / WebAssembly model to estimate head pitch, yaw, roll, and pupil gaze deviations beyond the 4-second distraction threshold.

---

## 4. Practice Questions & Socratic Hints
- **Dataset A:** [GitHub LeetCode Problems Dataset (JSON)](https://github.com/neenza/leetcode-problems)
- **Dataset B:** [Hugging Face MBPP Dataset (Mostly Basic Python Problems)](https://huggingface.co/datasets/nlile/mbpp)
- **Purpose:** Seeds the question bank with 2,900+ structured algorithmic challenges, constraints, input/output test suites, and progressive Socratic hints.

---

## 5. Open-Source Mini-Projects
- **Repository:** [GitHub Codecrafters "Build Your Own X"](https://github.com/codecrafters-io/build-your-own-x)
- **Purpose:** Reference blueprints for full-stack and systems engineering project labs (distributed caches, custom databases, containers, and web servers).

