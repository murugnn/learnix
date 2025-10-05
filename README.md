
# HACKNOVA: LEARNIX

## 🔗 Project Repository
### 👥 Team Name: Stardust Crusaders
**Members**: Anagha K, Saurav Sreejith, Shreya Padmakumar, S Murugan

---

## 📘 Project Description

**Learnix** is an AI-powered exam study assistant designed to support students across multiple curricula—including KTU, CBSE and ICSE —by helping them prepare more effectively and confidently for their exams. It is built to address the common challenges students face during time-constrained study periods, providing structured, data-driven guidance that prioritizes meaningful learning over last-minute cramming.

Learnix leverages artificial intelligence, historical question analysis, syllabus mapping, and textbook-backed insights to offer personalized study plans, highlight high-impact topics, and provide real-time progress tracking. Students can access concise revision materials, ask curriculum-specific questions, and receive accurate explanations sourced directly from their textbooks using a Retrieval-Augmented Generation (RAG) model.

The platform is not a shortcut for passing exams—it’s a comprehensive study companion that empowers students to plan, understand, and revise efficiently. By focusing on thoughtful learning strategies and effort optimization, Learnix helps students build confidence, manage stress, and achieve better academic outcomes without compromising on comprehension.

---

## 🛠️ Technologies & Components

### 📦 Backend (Engine)

- **Language**: Python 3.10+
- **Frameworks**:
  - `Flask` – REST API
  - `LangChain` – RAG orchestration
- **Libraries**:
  - `sentence-transformers` & `langchain-huggingface` – Semantic vector embeddings
  - `scikit-learn` – Cosine similarity
  - `numpy` – Numerical simulations
  - `langchain-groq` – High-speed LLM for Q&A
  - `chromadb` – Persistent vector store
  - `pypdf` – PDF parsing
  - `python-dotenv` – Secure environment variable handling
  - `flask-cors` – CORS for frontend

### 🌐 Frontend

- **Framework**: Next.js (React Framework)
- **Language**: TypeScript
- **Styling**:
  - `tailwindcss`
  - `shadcn/ui`
- **Libraries**:
  - Next.js App Router – File-based routing
  - `react-markdown` – Renders AI-generated markdown
  - `@tailwindcss/typography` – Styles markdown content
  - `lucide-react` – Icons
- **Tools**:
  - `Next.js CLI` – Build tool
  - `npm` – Package manager

---

## ⚙️ Installation

### Prerequisites

- Python 3.10+ and `pip`
- Node.js and `npm`
- **Groq API Key** (for the RAG Tutor)

---

### Method 1: Running with Docker (Recommended)

This is the simplest way to get the full application running, as it handles all dependencies and configuration for you.

#### Prerequisites

- [Docker](https://www.docker.com/get-started) installed on your system.
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop).

#### Instructions

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/murugnn/learnix.git
    cd learnix
    ```

2.  **Create the Environment File:**
    The application needs a Groq API key for the AI Tutor.
    - Create a file named `.env` in the root of the project.
    - Add your Groq API key, which you can get for free from the [Groq Console](https://console.groq.com/keys).

    ```env
    # .env
    GROQ_API_KEY="gsk_...YOUR_SECRET_GROQ_API_KEY"
    ```

3.  **Build and Run with Docker Compose:**
    From the root of the `learnix` directory, run this single command to build and start both the backend and frontend services.

    ```bash
    docker-compose up --build -d
    ```

4.  **Access the Application:**
    Once the containers are running, the application is live:
    - **Frontend:** `http://localhost:3000`
    - **Backend API:** `http://localhost:5000`

---

### Method 2: Manual Local Setup (Without Docker)

Follow these steps if you want to run the backend and frontend servers on your host machine directly.

#### Prerequisites

- [Python](https://www.python.org/downloads/) (version 3.10 or newer recommended).
- [Node.js](https://nodejs.org/) (version 18 or newer recommended).
- [pnpm](https://pnpm.io/installation) (as the project uses `pnpm`).

#### Step 1: Backend Setup

You will need one terminal for the backend.

1.  **Clone the Repository (if you haven't already):**
    ```bash
    git clone https://github.com/murugnn/learnix.git
    cd learnix
    ```

2.  **Create and Activate a Python Virtual Environment:**
    ```bash
    # Create the virtual environment
    python -m venv venv
    
    # Activate it (on macOS/Linux)
    source venv/bin/activate
    
    # On Windows, use:
    # venv\Scripts\activate
    ```

3.  **Install Backend Dependencies:**
    ```bash
    pip install -r requirements.txt
    ```

4.  **Create the Environment File:**
    - Create a file named `.env` in the root of the project.
    - Add your Groq API key:
    ```env
    # .env
    GROQ_API_KEY="gsk_...YOUR_SECRET_GROQ_API_KEY"
    ```

#### Step 2: Frontend Setup

You will need a **second, separate terminal** for the frontend.

1.  **Navigate to the Frontend Directory:**
    From the project's root (`learnix`), navigate into the `frontend` folder.
    ```bash
    cd frontend
    ```

2.  **Install Frontend Dependencies:**
    ```bash
    pnpm install
    ```

#### Step 3: Running the Application

Now, start both servers in their respective terminals.

1.  **Start the Backend Server:**
    In your first terminal (the one in the project's root with the Python venv activated), run:
    ```bash
    python run_server.py
    ```
    *The backend will now be running at `http://localhost:5000`.*

2.  **Start the Frontend Server:**
    In your second terminal (the one in the `frontend` directory), run:
    ```bash
    pnpm run dev
    ```
    *The frontend will now be running at `http://localhost:3000`.*

You can now access the application by opening `http://localhost:3000` in your browser.

## 📚 Project Documentation

### 🎯 Vision: From Anxiety to Strategy

Learnix turns exam stress into smart study strategies—helping students prepare confidently with AI-powered plans and expert-backed guidance. **Study smarter, not harder!**

---

### 🧠 Component 1: Exam Analysis Engine (`ExamAnalyzer`)

#### 📌 Semantic Question Analysis

*   **Model**: `all-MiniLM-L6-v2`
*   **Goal**: Understand question *meaning*, not just keywords.
*   **Method**: Embed both user queries and all database questions into vectors, then compute cosine similarity to find the closest matches.

#### 📌 Pass-Strategy Algorithm

*   **Formula**: `Strategic Value = Topic Frequency × Average Marks Per Appearance`
*   **Mechanism**:
    1.  Calculate the student's current mark deficit based on their target.
    2.  Rank all unstudied topics by their "Strategic Value."
    3.  Recommend the topics with the highest return on investment (ROI) until the mark deficit is covered.

#### 📌 Monte Carlo Simulation

*   Generate 10,000+ simulated exam papers based on historical data.
*   For each simulated paper:
    *   Use historical probability to determine if a topic appears.
    *   If it appears, assign a random mark value from its past occurrences.
    *   Calculate the total score based on the student's studied topics.
*   **Output**: Calculate the pass probability as the percentage of simulated exams where the student's score met or exceeded the pass mark.

---

### 📘 Component 2: RAG Knowledge Engine (`RAGAnalyzer`)

#### 💡 Pipeline Overview

1.  **Load & Split**:
    Parse all PDF textbooks and reference materials into text, then chunk them with overlap using `RecursiveCharacterTextSplitter`.

2.  **Embed & Store**:
    Use the local `all-MiniLM-L6-v2` model (via `HuggingFaceEmbeddings`) to convert text chunks into vector embeddings and store them persistently in `ChromaDB`.

3.  **Retrieve**:
    When a user asks a question, embed their query and retrieve the most relevant text chunks from ChromaDB using vector similarity search.

4.  **Generate**:
    Send the user's question along with the retrieved text chunks to a high-speed LLM (`Llama 3` via `Groq`) and instruct it to generate an answer based *only* on the provided context.

> ✳️ This process grounds the LLM’s answers in factual, textbook-based knowledge, drastically reducing the risk of hallucination and ensuring curriculum accuracy.

---

## 🖼️ Screenshots

<img width="1600" height="886" alt="image" src="https://github.com/user-attachments/assets/81a7b3ce-48d8-4b7e-ac53-553e780c5368" />

<img width="1600" height="900" alt="image" src="https://github.com/user-attachments/assets/aff6129e-ffca-4afa-9116-fdd8ee6589fc" />

<img width="1600" height="896" alt="image" src="https://github.com/user-attachments/assets/03dc13dc-f3ea-4ca1-a59b-7b9e9021d350" />

<img width="1600" height="880" alt="image" src="https://github.com/user-attachments/assets/34e661ab-7705-4110-9360-c6b4f847ee0b" />

---

## 👩‍💻 Team Contributions

*   **Anagha K** – Frontend Lead
    Built the entire responsive frontend using Next.js, TypeScript, TailwindCSS, and Shadcn/UI.

*   **Saurav Sreejith** – Backend & Algorithms
    Developed the Flask API, the semantic search engine, the strategic value algorithm, and the Monte Carlo pass probability simulator.

*   **Shreya Padmakumar** – AI & RAG Specialist
    Designed and implemented the `RAGAnalyzer` pipeline using LangChain, Groq, HuggingFace Embeddings, and ChromaDB for PDF-based Q&A.

*   **S Murugan** – DevOps & Architecture
    Structured the monorepo, wrote the `run_server.py` startup script, and managed dependencies and environment configurations for seamless integration.
