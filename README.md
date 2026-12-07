# FINDIT | Campus Recovery Intelligence

**An AI-powered campus lost-and-found management system.**

FINDIT helps students report lost belongings, discover possible matches, and navigate the recovery process using smart item matching and Google Gemini AI.

## Features

- **Smart Item Matching:** Compares lost-item descriptions against registered found items.
- **Gemini AI Analysis:** Analyses possible matches and explains why an item may be relevant.
- **Lost & Found Registry:** Displays registered found items and their details.
- **Complaint Registration:** Allows users to report missing belongings.
- **Item Profiles:** Provides item specifications, reference IDs, and locations.
- **Smart Recovery Assistant:** Offers guidance for verifying and recovering belongings.
- **Local Fallback:** Keeps basic matching available when Gemini is unavailable.

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML | Frontend structure |
| CSS | User interface and styling |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | API and server |
| Google Gemini API | AI-powered match analysis |

## Project Structure

```text
FINDIT/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
├── .env.example
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project

```bash
cd FINDIT-Campus-Recovery
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Never upload your actual `.env` file or API key to GitHub.

### 5. Start the server

```bash
node server.js
```

Open your browser at:

`http://localhost:3000`

## How It Works

1. A student describes a lost item.
2. FINDIT's local matching engine compares the description with registered found items.
3. Google Gemini analyses the shortlisted possible matches when the API is available.
4. The system displays possible matches and an explanation.
5. Students can follow the recovery guidance and verify ownership with authorized campus staff.

## Important Note

A possible match does not confirm ownership. Students should verify identifying details with authorized campus staff before collecting an item.

## Project Status

Developed as a student hackathon prototype at SAGE University, Bhopal.

**Built with curiosity, code, and a mission to reunite students with their lost belongings.**
