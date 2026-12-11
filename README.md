# TrustHire AI 🛡️

### AI-Powered Recruitment Fraud Detection & Job Verification Platform

**Protecting job seekers from fraudulent job offers, fake recruiters, impersonated companies, and recruitment scams.**

TrustHire AI is an intelligent recruitment verification platform designed to help job seekers evaluate suspicious job postings, investigate company information, and identify potential recruitment fraud before sharing personal information or making payments.

The platform combines AI-assisted job analysis, company intelligence, and a modular verification architecture to make the job-search process safer and more transparent.

---

## 🎯 The Problem

Online recruitment platforms have made job searching easier, but they have also created opportunities for recruitment fraud.

Job seekers, particularly fresh graduates and early-career professionals, may encounter:

- Fake job postings on LinkedIn and other job platforms.
- Recruiters impersonating legitimate companies.
- Fraudulent interview invitations and hiring drives.
- Fake offer letters and employment contracts.
- Registration, security deposit, training, or document-verification fee scams.
- Companies with misleading identities or unverifiable online presence.

Many job seekers lack the tools and knowledge required to distinguish legitimate recruitment opportunities from suspicious ones.

## 💡 Our Solution

TrustHire AI aims to provide a centralized platform where users can investigate recruitment opportunities using multiple verification signals.

The platform is being developed around three major verification areas:

| Module                 | Purpose                                                                           |
| ---------------------- | --------------------------------------------------------------------------------- |
| AI Job Analyzer        | Analyze job descriptions and recruitment messages for potential fraud indicators. |
| Company Intelligence   | Collect company details and organize research sources for company investigation.  |
| Recruiter Verification | Develop checks for recruiter identity and claimed company affiliation.            |

**Important:** TrustHire AI is a decision-support tool, not a guarantee that a job or recruiter is genuine. Its assessments should be interpreted alongside independently verified evidence.

---

## ✨ Features

### 1. AI Job Analyzer

Analyze suspicious job descriptions, hiring messages, and recruitment content.

Current capabilities:

- Accept job descriptions and recruiter messages.
- Process submitted content through the backend analysis API.
- Generate a structured investigation report.
- Display findings and an overall assessment.
- Maintain investigation history.

API endpoint:

`POST /api/v1/analyze/job`

### 2. Company Intelligence

Investigate a company using its submitted identity and available research information.

Current capabilities:

- Enter a company name.
- Provide an official website.
- Submit CIN/LLPIN and GSTIN where available.
- Provide a recruiter email for further investigation.
- Generate a structured company investigation record.
- Save company investigation history.
- Access research links for government registries and employee-review platforms.

Research sources include:

- Ministry of Corporate Affairs (MCA).
- GST portal.
- Official company websites.
- AmbitionBox.
- Glassdoor.
- Indeed.
- LinkedIn.

**Current limitation:** The present implementation organizes research links and submitted information. It does not yet automatically retrieve government registration records, employee ratings, department-specific ratings, or independently verify recruiter affiliation.

### 3. Recruiter Verification — In Development

The recruiter verification module is being developed to investigate:

- Recruiter identity.
- Professional profile information.
- Company affiliation.
- Recruiter email domain.
- Job-post and company consistency.

The current backend contains a recruiter module endpoint, but full external identity verification is not implemented yet.

### 4. Investigation History

The backend supports storing and retrieving investigation records, allowing previous investigations to be reviewed.

Available endpoints:

| Method | Endpoint                        | Description                   |
| ------ | ------------------------------- | ----------------------------- |
| GET    | `/api/v1/investigations`        | Job investigation history     |
| POST   | `/api/v1/companies/investigate` | Create company investigation  |
| GET    | `/api/v1/companies/history`     | Company investigation history |
| GET    | `/api/v1/health`                | API health check              |
| GET    | `/api/v1/recruiters/health`     | Recruiter module health check |

---

## 🏗️ Technology Stack

### Frontend

- React
- TypeScript
- Vite
- CSS
- Lucide React

### Backend

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Uvicorn

### Development & Testing

- Git and GitHub
- Pytest
- Swagger UI / OpenAPI
- VS Code

---

## 📁 Project Structure

```text
TrustHire-AI/
│
├── backend/
│   ├── app/
│   │   ├── company_intelligence/
│   │   │   ├── __init__.py
│   │   │   └── router.py
│   │   │
│   │   ├── job_analyzer/
│   │   │   └── ...
│   │   │
│   │   ├── recruiter_verification/
│   │   │   ├── __init__.py
│   │   │   └── router.py
│   │   │
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── db.py
│   │   └── config.py
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   │
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run TrustHire AI locally.

### Prerequisites

Install the following:

- Python 3.11 or newer (use a version supported by your dependencies).
- Node.js and npm.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/vivekyadav3-45/TrustHire-AI.git
```

```bash
cd TrustHire-AI
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure environment variables using `.env.example` as a reference, if required by your configuration.

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

---

## 🧪 Testing

Backend tests are written using Pytest.

From the backend directory:

```bash
python -m pytest -q
```

The initial company intelligence implementation was tested with 17 passing backend tests in its development environment.

Run the tests again in your local environment to verify your installed dependencies and configuration.

---

## 🔐 Security & Responsible Verification

TrustHire AI follows an evidence-first approach to recruitment verification.

Some important principles:

1. An unregistered company is not automatically fraudulent.
2. A registered company is not automatically trustworthy.
3. Legitimate companies can be impersonated by fake recruiters.
4. Employee ratings do not prove that a specific job offer is genuine.
5. Missing information should be classified as unknown, not automatically fraudulent.
6. Verification findings should be supported by reliable sources.

The long-term goal is to make every important finding traceable to its evidence source and date of verification.

Users should never pay a recruiter or employer simply because a platform produces a positive assessment.

---

## 🚀 Development Roadmap

The following capabilities represent planned development work, not completed functionality.

- [x] Initial FastAPI backend.
- [x] React + TypeScript frontend.
- [x] AI Job Analyzer integration.
- [x] Company Intelligence API.
- [x] Company investigation history.
- [x] Initial backend tests for Company Intelligence.
- [x] Recruiter verification module scaffold.
- [ ] Automated company registration verification.
- [ ] Authorized GST verification integration.
- [ ] Recruiter identity and affiliation verification.
- [ ] Job-post URL analysis.
- [ ] Offer letter and recruitment email analysis.
- [ ] Evidence-based risk scoring.
- [ ] Source attribution and verification timestamps.
- [ ] Department-specific employee review intelligence.
- [ ] User authentication and secure investigation history.
- [ ] Production deployment.
- [ ] Expanded automated testing.

---

## 🌍 Vision

Our vision is to build a trusted recruitment intelligence platform that helps job seekers make informed decisions before trusting a job opportunity.

TrustHire AI aims to bring together job analysis, company research, recruiter investigation, and evidence-based risk assessment in one place.

**Because finding a job should never put your money, identity, or future at risk.**

---

## 👨‍💻 Author

**Vivek Yadav**

- GitHub: [@vivekyadav3-45](https://github.com/vivekyadav3-45)
- LinkedIn: [Vivek Yadav](https://www.linkedin.com/in/vivek-yadav-907897241/)

---

## 📜 License

This project is currently under development. Licensing terms will be added before public distribution.

---

\<p align="center">   \<strong>TrustHire AI — Verify Before You Trust.\</strong> \</p> \`\`\`

