# Secure AI Document Intelligence Platform

**DocuMind AI** is a web-based platform for securely uploading, storing, and managing PDF documents using cloud technologies.

## Project Overview

The platform allows users to create accounts, authenticate securely, and manage their PDF documents through a responsive web interface.

Uploaded PDF files are stored in AWS S3, while document metadata is maintained in MongoDB.

## Implemented Features

- Responsive frontend using HTML, CSS, and JavaScript.
- PDF file selection and validation.
- Maximum upload size of 10 MB.
- Backend REST APIs using Node.js and Express.js.
- PDF upload handling using Multer.
- AWS S3 integration for document storage.
- MongoDB integration for document metadata.
- User registration and login.
- JWT-based authentication.
- Protected document APIs.
- Display and search uploaded documents.
- Document download using temporary S3 pre-signed URLs.
- Document deletion from AWS S3 and MongoDB.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Cloud Storage | AWS S3 |
| Authentication | JSON Web Tokens (JWT) |
| File Handling | Multer |
| API | REST API |
| Version Control | Git, GitHub |

## Architecture

1. Users interact with the frontend.
2. The frontend sends authenticated requests to the Express backend.
3. The backend validates requests and user authentication.
4. PDF files are stored in AWS S3.
5. Document metadata and ownership information are stored in MongoDB.
6. Users can view, search, download, and delete their documents.

## Project Structure

```text
Secure-AI-Document-Platform/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── models/
│   ├── middleware/
│   ├── routes/
│   ├── server.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/monisharcm13-maker/secure-ai-document-platform.git
```

### 2. Navigate to the backend directory

```bash
cd secure-ai-document-platform/backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the backend directory and configure the required MongoDB, AWS S3, and JWT settings.

Do not upload your `.env` file or credentials to GitHub.

### 5. Start the backend server

```bash
node server.js
```

### 6. Open the frontend

Run the frontend using the VS Code Live Server extension.

## Planned Enhancements

- AI-powered PDF text extraction.
- Document summarization.
- Question answering from uploaded documents.
- Docker-based deployment.
- CI/CD automation.
- Cloud deployment.

## Project Status

The project is under active development. Core document management, cloud storage, database integration, and authentication features have been implemented. AI-powered document intelligence and deployment enhancements are planned.

## Author

Developed as a learning and portfolio project.
