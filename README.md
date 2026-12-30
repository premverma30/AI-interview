# MockMaster.ai

AI-powered mock interview platform for practicing role-specific technical and HR interviews. Candidates can upload resumes, receive personalized questions, answer through voice or text, and review detailed performance reports.

**Live frontend:** https://ai-interview-client-qlha.onrender.com

## Features

- Google authentication with Firebase
- JWT-secured sessions stored in HTTP-only cookies
- Technical and HR interview modes
- Role, experience, project, and skill-based question generation
- Optional PDF resume parsing and analysis
- Voice interview playback and browser speech recognition
- Timed questions with progressive difficulty
- AI-generated answer feedback and 0–10 scoring
- Confidence, communication, and correctness analytics
- Interview history and downloadable PDF reports
- Razorpay credit purchases and server-side payment verification
- 100 default credits, with 50 credits deducted per interview

## Tech Stack

### Frontend

- React 19
- Vite
- Redux Toolkit
- React Router
- Tailwind CSS
- Axios
- Firebase Authentication
- Web Speech API
- Recharts
- jsPDF and jsPDF-AutoTable

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JWT
- Cookie Parser
- Multer
- PDF.js
- OpenRouter API
- Razorpay

## Architecture

```text
Client (React + Redux)
        |
        | HTTPS + Credentials/Cookies
        v
Express REST API
        |
        +--> MongoDB (users, interviews, payments)
        +--> OpenRouter (questions and answer evaluation)
        +--> PDF.js (resume text extraction)
        +--> Razorpay (orders and payment verification)
        +--> Firebase (Google authentication)
```

## Project Structure

```text
AI Interview/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── redux/
│   │   └── utils/
│   └── public/
└── server/
    ├── config/
    ├── controllers/
    ├── middlewares/
    ├── models/
    ├── routes/
    └── services/
```

## Interview Workflow

1. A user signs in with Google.
2. The user selects a role, experience, and interview mode.
3. An optional PDF resume is analyzed for role, experience, projects, and skills.
4. OpenRouter generates five interview questions.
5. Questions progress from easy to hard with 60-, 90-, or 120-second limits.
6. Speech recognition converts spoken answers into text.
7. OpenRouter evaluates answers for confidence, communication, and correctness.
8. The backend calculates final and question-wise scores.
9. The candidate can review the report or download it as PDF.

## API Endpoints

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/google` | Create or retrieve a user and set the JWT cookie |
| GET | `/api/auth/logout` | Clear the authentication cookie |

### User

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/user/current-user` | Get the authenticated user |

### Interviews

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/interview/resume` | Upload and analyze a PDF resume |
| POST | `/api/interview/generate-questions` | Create questions and an interview record |
| POST | `/api/interview/submit-answer` | Evaluate and store an answer |
| POST | `/api/interview/finish` | Calculate and finalize interview scores |
| GET | `/api/interview/get-interview` | Retrieve interview history |
| GET | `/api/interview/report/:id` | Retrieve one completed report |

### Payments

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/payment/order` | Create a Razorpay order |
| POST | `/api/payment/verify` | Verify payment signature and add credits |

## Environment Variables

### Client: `client/.env`

```env
VITE_FIREBASE_APIKEY=your_firebase_api_key
VITE_SERVER_URL=https://your-backend-domain
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Server: `server/.env`

```env
MONGO_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
OPENROUTER_API_KEY=your_openrouter_api_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
PORT=8000
```

Never commit real secrets or `.env` files to Git.

## Local Setup

### 1. Install dependencies

```bash
cd client
npm install

cd ../server
npm install
```

### 2. Configure environment variables

Create `.env` files using the variables above.

### 3. Start the backend

```bash
cd server
npm run dev
```

The server uses port `8000` by default unless `PORT` is set.

### 4. Start the frontend

```bash
cd client
npm run dev
```

Open the local Vite URL displayed in the terminal.

### 5. Build for production

```bash
cd client
npm run build
```

## Deployment Notes

- Configure `VITE_SERVER_URL` on the frontend hosting provider.
- Configure all backend environment variables on the server hosting provider.
- Allow the deployed frontend origin in backend CORS settings.
- Allow the deployed frontend domain in Firebase Authentication authorized domains.
- For popup Google authentication, configure the static-host header:

```text
Cross-Origin-Opener-Policy: same-origin-allow-popups
```

- Keep cookies secure and cross-site compatible for separate frontend/backend domains:

```text
Secure=true
SameSite=None
HttpOnly=true
```

## Database Models

### User

- Name
- Unique email
- Credits
- Creation and update timestamps

### Interview

- User reference
- Role and experience
- HR or Technical mode
- Resume text
- Five questions with difficulty and time limits
- Answers, feedback, and per-question scores
- Final score and completion status
- Creation and update timestamps

### Payment

- User reference
- Plan and credit details
- Razorpay order and payment identifiers
- Payment status

## Future Improvements

- Add automated tests for authentication and payment flows
- Add Redis or in-memory caching for repeated API responses
- Add database indexes for user and interview queries
- Improve AI output validation and JSON parsing
- Add rate limiting and request quotas
- Add CI/CD workflows for build and deployment checks
- Add a custom domain and OAuth redirect policy
