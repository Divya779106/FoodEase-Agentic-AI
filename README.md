# 🍔 FoodEase – Agentic AI Customer Support Resolution Agent

FoodEase is an AI-powered customer support resolution system designed for a food delivery platform. It uses **Agentic AI** to understand customer complaints, investigate order-related issues, retrieve information using tools, and recommend appropriate resolutions.

Unlike a traditional chatbot, FoodEase uses an AI agent that can interact with backend tools, make decisions based on business rules, and request human approval before performing sensitive actions such as refunds.

## 🚀 Project Overview

FoodEase simulates customer support for a food delivery platform similar to Swiggy or Zomato.

Customers can interact with an AI assistant to resolve issues such as:

- Where is my order?
- My order is delayed.
- I received the wrong food item.
- My order is missing an item.
- I want to cancel my order.
- I want a refund.

The AI assistant investigates the issue and provides an appropriate response based on available order and delivery information.

## ✨ Key Features

- **AI-Powered Customer Support:** Understands customer messages and responds conversationally.
- **Issue Classification:** Identifies the type of customer complaint.
- **Order Investigation:** Retrieves order information and status.
- **Tool Calling:** Uses backend tools to investigate restaurant, delivery partner, and refund information.
- **Decision Making:** Determines appropriate next steps based on business rules.
- **Human-in-the-Loop:** Requires approval for sensitive actions such as refunds.
- **Conversation History:** Stores customer support conversations.
- **Ticket Management:** Creates and maintains customer support tickets.

## 🧠 Agentic AI Concepts

This project demonstrates important Agentic AI concepts:

1. LLM-based agent interaction
2. Tool calling and execution
3. Agent decision-making
4. Conditional workflows
5. State management
6. Conversation context and memory
7. Human-in-the-loop approval

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| UI Library | Material UI |
| Backend | Python, FastAPI |
| Agent Framework | LangGraph |
| LLM | OpenAI API |
| Database | SQLite |
| ORM | SQLAlchemy |
| API Communication | REST APIs |
| Development Tools | VS Code, Git, GitHub |

## 🏗️ Project Architecture

```text
FoodEase/
│
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── graph.py
│   │   │   └── tools.py
│   │   │
│   │   ├── core/
│   │   │   └── config.py
│   │   │
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── db.py
│   │   └── seed.py
│   │
│   ├── requirements.txt
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docs/
└── .gitignore
```

## ⚙️ Getting Started

Follow these steps to run FoodEase locally.

### Prerequisites

Install the following:

- Python 3.11
- Node.js and npm
- Git
- OpenAI API key

### 1. Clone the Repository

```bash
git clone https://github.com/Divya779106/FoodEase-Agentic-AI.git
cd FoodEase-Agentic-AI
```

### 2. Backend Setup

Navigate to the backend folder:

```bash
cd backend
```

Create and activate a Conda environment:

```bash
conda create -n foodease python=3.11 -y
conda activate foodease
```

Install the dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key
```

Replace the placeholder with your actual API key.

**Important:** Never commit your `.env` file or expose your API key publicly.

### 4. Start the Backend

From the `backend` folder, run:

```bash
uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

FastAPI Swagger documentation:

`http://127.0.0.1:8000/docs`

### 5. Frontend Setup

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the application:

`http://localhost:5173`

## 🔄 How
