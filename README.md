![Create Quiz](./images/createQuiz.png)
![Watch list of Quizes](./images/myQuiz.png)
![Watch Quiz](./images/watchQuiz.png)

**Backend** (`backend/.env`)
```
DATABASE_URL="file:./dev.db"
PORT=3001
CORS_ORIGIN="http://localhost:3000"
NODE_ENV=development
```

**Frontend** (`frontend/.env.local`)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Setup Database

```bash
cd backend

# Run migrations and create database
npx prisma migrate dev --name init

# Seed with sample data
npm run seed
```

### Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

## Usage

### Create a Quiz

1. Go to http://localhost:3000
2. Click "Create a quiz"
3. Enter quiz title
4. Add questions (True/False, Short Answer, or Multiple Choice)
5. Click "Create quiz"

### View Quizzes

- Go to "My Quizzes" to see all created quizzes
- Click on a quiz to view its details
- Click "Delete" to remove a quiz

## Question Types

- **True/False** - Radio button choice between true and false
- **Short Answer** - Text input with expected answer
- **Multiple Choice** - Checkboxes with one or more correct answers

## Validation Rules

- Quiz title: minimum 3 characters
- Minimum 1 question per quiz
- Boolean questions: correctAnswer must be "true" or "false"
- Input questions: correctAnswer is required
- Checkbox questions: minimum 2 options, at least 1 marked as correct, options must be unique
