# MTF Calculator

A clean, interactive **Margin Trading Facility (MTF) Calculator** web app, packaged in a **Docker container** and ready for live cloud hosting.

## Features
- Calculates **Your Cash Required**, **Broker Funded Amount**, **Daily & Total Interest**, **Break-Even Price**, **Net P&L**, and **ROI on Your Capital**
- Side-by-side **MTF vs. Full-Cash Delivery** comparison
- **What-If Sell Price** sensitivity table and **Holding-Period Interest** projection
- Quick leverage presets (`2x`, `4x`, `5x`) and light/dark mode
- Includes `/api/health` and `/api/calculate` JSON endpoints

---

## Step-by-Step Git Cheat Sheet

```bash
# 1. Check which branch you are on and what files changed
git status

# 2. See recent commit history
git log --oneline -n 5

# 3. Create a new branch for a change (keeps 'main' safe!)
git checkout -b feature/my-change

# 4. Stage your changed files
git add .

# 5. Save a snapshot with a clear message
git commit -m "Describe what you changed"

# 6. Upload your branch to GitHub
git push -u origin feature/my-change
```

---

## Run Locally with Docker

```bash
# 1. Build the Docker image from the Dockerfile
docker build -t mtf-calculator .

# 2. Run the container on port 8080
docker run --rm -p 8080:8080 mtf-calculator

# 3. Open in your browser
# http://localhost:8080
```

## Run Without Docker (Node.js 20+)

```bash
npm start
# Open http://localhost:8080
```
