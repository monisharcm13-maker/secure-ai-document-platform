# Secure AI Document Intelligence Platform

**DocuMind AI** is a web-based document intelligence platform designed to provide secure PDF uploading and document processing.

## Project Overview

The goal of this project is to build a platform where users can upload PDF documents and eventually use AI-powered features to understand and analyze their content.

## Current Features

- Responsive frontend interface
- PDF file selection and validation
- 10 MB file size restriction
- Node.js and Express backend
- PDF upload API using Multer
- Basic file type validation

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| File Handling | Multer |
| API | REST API |
| Version Control | Git and GitHub |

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
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/monisharcm13-maker/secure-ai-document-platform.git
```

### 2. Navigate to the project

```bash
cd secure-ai-document-platform
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Start the backend server

```bash
node server.js
```

### 5. Open the application

Visit:

http://localhost:5000

## Planned Enhancements

- AWS S3 document storage
- MongoDB database integration
- User authentication and authorization
- AI-powered document summarization
- Document question-answering
- Docker-based deployment
- CI/CD automation

## Project Status

Currently under development. The frontend and basic Express backend have been created. Additional cloud, database, security, and AI capabilities will be implemented progressively.

## Author

Developed as a learning and portfolio project.
