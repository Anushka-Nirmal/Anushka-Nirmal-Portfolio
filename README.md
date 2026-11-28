# Anushka Nirmal — Portfolio Website

A personal portfolio website for **Anushka Nirmal**, a B.Tech Information Technology student at **VIT Pune** and an aspiring software developer interested in C++, Data Structures & Algorithms, web development, and AI.

The portfolio showcases my introduction, projects, technical skills, education, and contact information through a colorful, interactive, and responsive design.

## ✨ Features

- Animated hero section introducing me and my interests.
- About section highlighting my learning journey and goals.
- Interactive project cards with project details and GitHub links.
- Dynamic project data with database integration and fallback data.
- Contact form with validation and anti-spam protection.
- Admin dashboard for managing messages, projects, and portfolio information.
- Skills and technology highlights.
- Education section featuring B.Tech in Information Technology at VIT Pune.
- Responsive layout for desktop, tablet, and mobile.
- Scroll animations, animated backgrounds, cursor interactions, and visual effects.
- Accessibility considerations, including keyboard focus styles and reduced-motion support.

## 🧑‍💻 About Me

I'm Anushka, a B.Tech IT student at VIT Pune who enjoys turning ideas and problems into useful technology.

I'm building my foundations in C++ and Data Structures & Algorithms, growing as a web developer, and exploring AI applications in areas such as healthcare and agriculture.

## 🚀 Projects

### 1. PregAI-Rural
**AI-Based Rural Maternal Healthcare Platform**

An AI-assisted platform focused on pregnancy monitoring and improving access to maternal healthcare in rural communities.

**Highlights:**
- Pregnancy risk assessment using a rule-based AI engine
- Antenatal care (ANC) tracking
- Patient profile and pregnancy information management
- Role-based access for patients, ASHA workers, and doctors
- Backend and database integration

🔗 [View Repository](https://github.com/GouriMundada/PregAI-Rural)

### 2. SoilSathi
**AI-Based Agricultural Assistance Platform**

A farmer-friendly platform offering soil-based fertilizer recommendations, crop disease information, and weather updates.

**Highlights:**
- Soil-based fertilizer recommendations
- Crop disease information and assistance
- Weather updates
- English, Hindi, and Marathi support

🔗 [View Repository](https://github.com/Anushka-Nirmal/asep)

### 3. Bite-VIT
**Canteen Project for VIT Pune**

A web-based project designed for the VIT Pune canteen.

**Technologies:** React, Vite, Tailwind CSS, GSAP, Axios

🔗 [View Repository](https://github.com/Anushka-Nirmal/Bite-vit_new)

### 4. Skill Spark AI
**Skill-to-Internship Matching Platform**

A platform concept focused on matching users' skills with relevant internship opportunities.

🔗 [View Repository](https://github.com/Anushka-Nirmal/skill-spark-ai-46)

### 5. RiskWatch-Pune
**GIS-Based Road Safety System**

A GIS-based system for road accident hotspot analysis and risk prediction in Pune city.

🔗 [View Repository](https://github.com/Anushka-Nirmal/RiskWatch-Pune)

## 🛠️ Technologies & Tools

- **HTML5** — Page structure
- **CSS3** — Styling, animations, gradients, transitions, and responsive design
- **JavaScript** — Interactions and dynamic UI behavior
- **React** — Bundled frontend application
- **C++** — Programming and problem-solving
- **Data Structures & Algorithms**
- **Git & GitHub**
- **Supabase** — Database and backend services
- **Vercel** — Deployment

### Design & Typography

- Bricolage Grotesque
- Instrument Sans

## 🏗️ Architecture

The portfolio uses a frontend with API endpoints and Supabase for database functionality.


Frontend
   │
   ▼
Vercel Serverless API
   │
   ▼
Supabase PostgreSQL

## API Endpoints
- /api/contact — Validates and stores contact messages.
- /api/projects — Fetches public project data.
- /api/portfolio — Fetches portfolio information.
- /api/config — Provides public configuration for the admin interface.

## 📂 Project Structure
.
├── Anushka Nirmal Portfolio.html
├── admin/
│   └── index.html
├── api/
│   ├── contact.js
│   ├── projects.js
│   ├── portfolio.js
│   └── config.js
├── supabase/
│   └── schema.sql
├── vercel.json
├── patch_portfolio.py
├── .env.example
├── .gitignore
└── README.md

## ▶️ Run Locally

Option 1: Open Directly
1. Clone the repository.
2. Navigate to the project folder.
3. Open Anushka Nirmal Portfolio.html in your browser.

Option 2: Using VS Code
1. Open the project folder in Visual Studio Code.
2. Open Anushka Nirmal Portfolio.html.
3. Use the Live Server extension to preview the website locally.

The portfolio uses Google Fonts, so an internet connection may be required for the intended typography.

## 🗄️ Backend Setup
If using the Supabase-integrated version:
1. Create a project on Supabase.
2. Open the SQL Editor.
3. Run the SQL file located at supabase/schema.sql.
4. Configure the required environment variables.
5. Deploy the project using Vercel.

## Environment Variables

SUPABASE_URL = Supabase project URL
SUPABASE_ANON_KEY =	Public anonymous key
SUPABASE_SERVICE_KEY =	Server-side service role key (keep secret)

## 🚀 Deployment
The portfolio can be deployed using Vercel.
1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure environment variables if backend integration is enabled.
4. Deploy the project.
5. Test the portfolio, project links, and contact functionality.


## 📬 Contact
- Email: anushkanirmal294@gmail.com
- GitHub: Anushka-Nirmal
- LinkedIn: Anushka Nirmal
Feel free to connect for collaboration, learning opportunities, or project discussions.

## 🌱 Future Improvements
- Add project screenshots and live demo links.
- Showcase academic achievements and relevant coursework.
- Expand the project showcase.
- Continue improving the portfolio design and user experience.
- Add new skills and projects as I continue learning.
