# 📓 VidyaSetu Ai: Smart Notebook

> A day-by-day study workspace for students in Campus Recruitment Training (CRT): take notes, run code, understand it with AI, and learn with your batch.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express)
![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase&logoColor=black)

## 🎯 The problem

Placement preparation gets scattered across paper notes, screenshots, Colab files and chat groups, so revision is hard. Smart Notebook keeps each day's learning in one timeline you can search, run and ask questions about.

## ✨ Features

- **Daily notebook timeline**: notes, code and output organised by day
- **AI explanations**: step-by-step traces with variable states and call stacks
- **Code execution**: run Python and C
- **Code visualizer**: follow how a program executes
- **Image to notes**: a vision model turns pictures of notes into editable sections
- **Feed to RAG**: ask the AI to explain a section using related notes from that day
- **Colab import and file uploads** (Cloudflare R2)
- **Communities, shared notebooks and student cards**
- **Single sign-on** with partner apps (see `SSO_DOCUMENTATION.md`)

## 🧠 How RAG works here

RAG (Retrieval-Augmented Generation) means: **find the relevant material first, then give it to the AI along with the question.**

```mermaid
flowchart LR
    A[Click "Feed to RAG" on a section] --> B[Extract keywords]
    B --> C[Score the day's entries by keyword overlap]
    C --> D[Pick the top 3 matches]
    D --> E[Build prompt: topic + matched notes]
    E --> F[LLM writes the explanation]
```

1. **Retrieve:** words longer than three characters are taken from the section. Each entry is scored by the share of those words it contains.
2. **Augment:** the three best entries are added to the prompt, including code and its output.
3. **Generate:** the model explains the topic with simple analogies, refers to your notes, points out mistakes or gaps and adds a practice question or key takeaway.

### Why it is useful

| Without RAG | With RAG |
|---|---|
| Generic textbook answer | Answer connected to what you studied |
| AI has not seen your code | Can refer to your code and its output |
| Hard to check your own notes | Can point out mistakes and gaps |
| You paste context by hand | Context is picked automatically |

RAG reduces guessing but does not remove it, so check important answers.

**Current scope:** retrieval is keyword-based. It does not use embeddings or a vector database, so it can miss notes that express the same idea in different words.

## 🏗️ Architecture

```mermaid
flowchart TD
    U[Student] --> F[React + Vite frontend]
    F --> DB[(Firebase Auth and Firestore)]
    F --> AI[AI gateway: chat and vision models]
    F --> S[Express server]
    S --> X[Python / GCC execution]
    S --> R2[(Cloudflare R2)]
    S --> G[Google Drive / Colab]
```

**Stack:** React 19, Vite, Tailwind CSS, Framer Motion, Three.js, Monaco Editor, Recharts, Express, Firebase, Cloudflare R2.

## 🚀 Getting started

You need Node.js (a current LTS release), Python, GCC and a Firebase project.

```bash
git clone https://github.com/VenkatSatyaSaiABHISHEK/Smart-Notebook-.git
cd Smart-Notebook-
npm install
npm install --prefix server
npm run dev   # starts the frontend and the server
```

Create a `.env` file in the project root:

```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# AI gateway
VITE_AI_GATEWAY_URL=
VITE_AI_GATEWAY_API_KEY=
VITE_AI_MODEL=qwen2.5:3b
VITE_AI_VISION_MODEL=unlimited-ocr

# Server
VITE_API_URL=http://localhost:5000
GOOGLE_DRIVE_API_KEY=
R2_ENDPOINT=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL_PREFIX=
```

The partner apps also use `VITE_GAMEZONE_FIREBASE_*`, `VITE_INTERVIEW_FIREBASE_*` and `VITE_INTERVIEW_APP_URL`.

## 📁 Project structure

```
src/
  components/   UI and landing page
  pages/        Notebook, Dashboard, Community, Auth, Admin
  services/     AI, notebook, community and SSO logic
  contexts/     Authentication state
server/         Express API (execute, lint, upload, Colab import)
```

## 🔒 Before deploying publicly

- `/api/execute` runs submitted code on the server. Sandbox it and require authentication.
- `VITE_` variables are visible in the browser. Move the AI gateway key to the server.
- Review your Firestore security rules.

## 🗺️ Roadmap

- [ ] Embedding-based semantic search
- [ ] Retrieval across all days
- [ ] Show which notes each answer used
- [ ] Sandboxed code execution

## 👤 Author

[VenkatSatyaSaiABHISHEK](https://github.com/VenkatSatyaSaiABHISHEK)
