#!/usr/bin/env node
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// 🚀 Initialize the AI Brain
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🛑 Folders we don't want the AI to read
const IGNORE_DIRS = ['node_modules', '.git', 'dist', 'build'];

// 🛠️ Function to scrape the folder for context
function getProjectContext() {
    const currentDir = process.cwd();
    const files = fs.readdirSync(currentDir);
    let context = "Project File Structure:\n";

    // Grab file names
    files.forEach(file => {
        if (!IGNORE_DIRS.includes(file)) {
            context += `- ${file}\n`;
        }
    });

    // If there's a package.json, grab its contents so the AI knows the dependencies
    const packageJsonPath = path.join(currentDir, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
        const packageData = fs.readFileSync(packageJsonPath, 'utf8');
        context += `\npackage.json content:\n${packageData}\n`;
    }

    return context;
}

// 🧠 The Main AI Loop
async function generateReadme() {
    try {
        if (!process.env.GEMINI_API_KEY) {
            console.error("❌ Error: GEMINI_API_KEY is not set in your .env file.");
            return;
        }

        console.log("🔍 Scanning project structure...");
        const projectContext = getProjectContext();

        console.log("🤖 Connecting to AI to write README...");
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        // 📝 The Vibe-Coder Prompt
        const prompt = `You are an expert Senior Software Engineer. Based on the following project file structure and package.json (if provided), write a professional, well-formatted README.md file in Markdown. 
        
        Include:
        1. A catchy project title
        2. A brief description of what this project likely does
        3. A tech stack section
        4. Basic installation and run instructions
        
        Here is the project context:
        ${projectContext}`;

        // Send to AI
        const result = await model.generateContent(prompt);
        const readmeContent = result.response.text();

        // Save the AI's response to a file
        const outputPath = path.join(process.cwd(), 'README.md');
        fs.writeFileSync(outputPath, readmeContent);
        
        console.log("✅ Success! Check your folder for the new README.md file.");

    } catch (error) {
        console.error("❌ An error occurred:", error.message);
    }
}

// Fire it up
generateReadme();