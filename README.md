
# DocuMind AI – Secure AI Document Intelligence Platform

DocuMind AI is a secure, cloud-based document intelligence platform that allows users to upload, store, manage, summarize, and interact with PDF documents using AI.

The platform combines AWS cloud storage, MongoDB, JWT authentication, and Google's Gemini AI to provide secure document management and AI-powered document understanding.

## Features

### User Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected APIs and user-specific document access.

### Document Management
- Upload PDF documents.
- PDF file type validation.
- Maximum upload size of 10 MB.
- Store documents securely in AWS S3.
- Store document metadata in MongoDB.
- View and manage uploaded documents.
- Download PDFs directly.
- Delete documents from AWS S3 and MongoDB.

### AI-Powered Document Intelligence
- Extract text from uploaded PDF documents.
- Generate AI-powered document summaries.
- Regenerate summaries when required.
- Chat with uploaded PDF documents.
- Ask questions and receive answers based on document content.
- Save generated summaries for later access.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Cloud Storage | AWS S3 |
| AI Integration | Google Gemini API |
| Authentication | JWT, bcrypt |
| PDF Processing | pdf-parse |
| File Upload | Multer |
| Security | Helmet, Express Rate Limit |
| Version Control | Git, GitHub |

## System Architecture

1. Users interact with the frontend dashboard.
2. The frontend communicates with the backend through REST APIs.
3. Express middleware validates authentication and requests.
4. Uploaded PDF files are validated and stored in AWS S3.
5. Document metadata and extracted text are stored in MongoDB.
6. The PDF processing module extracts document text.
7. Gemini AI generates summaries and answers questions using the extracted document content.
8. Authenticated users can download, delete, summarize, and chat with their own documents.

## Project Structure

```text
Secure-AI-Document-Platform/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Document.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── chatRoutes.js
│   │
│   ├── server.js
│   ├── gemini.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or MongoDB instance
- AWS account with an S3 bucket
- Google Gemini API key
- Visual Studio Code

### 1. Clone the repository

```bash
git clone https://github.com/monisharcm13-maker/secure-ai-document-platform.git
```

### 2. Navigate to the backend

```bash
cd secure-ai-document-platform/backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend directory.

Configure the required values used by the application:

- MongoDB connection string
- AWS region
- AWS S3 bucket name
- AWS access credentials
- JWT secret
- Gemini API key

Never commit your `.env` file or expose API credentials publicly.

### 5. Start the backend server

```bash
node server.js
```

The backend runs at:

```text
http://localhost:5000
```

### 6. Launch the frontend

Open the project in Visual Studio Code and launch `frontend/index.html` using the Live Server extension.

## Security Implementation

- JWT authentication for protected endpoints.
- Password hashing with bcrypt.
- User ownership verification for document operations.
- PDF file type and extension validation.
- 10 MB upload size restriction.
- AWS S3 server-side encryption using AES-256.
- Environment variables for sensitive credentials.
- Helmet security headers.
- API rate limiting.

## Future Enhancements

- Docker containerization.
- CI/CD pipeline automation.
- Production cloud deployment.
- Advanced document search and retrieval.
- Support for additional document formats.

## Project Status

**Core project implementation completed.**

The application supports authenticated PDF management, AWS S3 cloud storage, MongoDB integration, PDF text extraction, Gemini-powered summarization, and AI-based document question answering.

## Author

Developed as a B.Tech portfolio project to explore Full-Stack Development, Cloud Computing, Cloud Security, and AI Engineering.

GitHub: https://github.com/monisharcm13-maker