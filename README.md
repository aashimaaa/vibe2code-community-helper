Community Hero: AI-Powered Civic Monster Hunters
Problem Statement Selected
Community Hero – Hyperlocal Problem Solver
Communities often deal with everyday issues like potholes, overflowing garbage bins, broken streetlights, water leakages, and damaged roads. While these problems affect thousands of people, reporting them is often slow, repetitive, and lacks transparency. Multiple people end up reporting the same issue, and citizens rarely know what happens after a complaint is submitted.
We wanted to build a solution that makes reporting these issues simple, engaging, and transparent while encouraging more people to actively contribute to improving their neighborhoods.

Solution Overview
Community Hero is an AI-powered platform that helps citizens report local infrastructure issues in just a few seconds. Users simply take a photo of a civic issue, and the app automatically captures their location. Gemini AI then analyzes the image to identify the issue, estimate its severity, and generate an action plan.
Instead of creating duplicate complaints, our AI intelligently groups similar reports from nearby users into a single community issue, increasing its confidence and priority.
To keep citizens engaged, we introduced a fun gamified experience. Users can either submit a report instantly using Quick Report Mode or choose Hero Mode, where they complete a short animated interaction much similar to Pokemon Go before the report is submitted. The game is optional, making the platform suitable for both users who want speed and those who enjoy earning rewards while contributing to their community.

Key Features
AI-powered Issue Detection
Users can upload or capture a photo of a civic issue. Gemini AI first checks whether the image actually contains a public infrastructure problem. If the image is unrelated, such as a selfie or a random object, the report is rejected.
For valid reports, the AI identifies the issue type, estimates its severity, and determines how urgent it is.
Automatic Location Detection
The user's current location is captured automatically using GPS, so they don't need to manually place a pin on a map. This makes reporting faster and more accurate. The original plan was to link the game to Google Maps, using it to pinpoint the location but that requires API keys and is not free.

AI Civic Assistant
Our application doesn't stop at identifying an issue. Gemini also acts as an intelligent civic assistant by generating a summary of the issue, recommending the responsible department, estimating its impact on the community, assigning a priority level, and suggesting possible next steps for resolution.

Smart Duplicate Detection
One of the biggest problems with existing complaint systems is duplicate reporting.
Instead of creating multiple complaints for the same pothole or garbage pile, our AI compares the location, issue category, and image similarity. If a matching report already exists nearby, it merges the new report into the existing one, increasing its verification count and priority.
This creates cleaner data for authorities while giving more weight to issues reported by multiple citizens.



Predictive Insights
As more reports are collected, the platform begins identifying recurring problem areas such as garbage hotspots, roads that frequently develop potholes, or locations with repeated water leakages.
These insights can help authorities move from reacting to complaints to preventing problems before they become more serious.

Gamified Citizen Engagement
We wanted reporting civic issues to feel rewarding instead of tedious.
Users can choose between two reporting modes:
Quick Report Mode allows them to submit an issue immediately.
Hero Mode adds a short animated experience where the user's chosen Civic Hero performs a repair action before the report is submitted. The animation is intentionally brief so it remains enjoyable without slowing down the reporting process.
As users contribute more reports and verifications, they earn XP, unlock new hero levels, and improve their Community Impact Score.

We understand our user base would either be: 
1. Children travelling to or from school and interested in passing time during their travel, they would usually play a game on their phone, this would be a way to attract that audience, we also introduced a leaderboard so that students feel more inclined to play and compete with their friends.
2. Adults, who are commuting to and from office, would be much more busy and in a rush, not looking to play a game per say, thus we left it as a choice for them as well to just submit a report.




Technologies Used
Google AI Studio
Gemini API
JavaScript
HTML
CSS
Google Maps Platform
Browser Geolocation API

Google Technologies Utilized
Google AI forms the core of our application.
We used Google AI Studio to build and prototype the application, while Gemini powers the intelligence behind the platform.
Gemini is responsible for:
Validating whether an uploaded image contains a real civic issue
Identifying the type of issue
Estimating severity and urgency
Detecting duplicate reports
Generating issue summaries
Recommending the appropriate department
Creating AI-powered resolution plans
Providing predictive insights based on reporting patterns
Google Maps and the Browser Geolocation API are used to automatically capture and display issue locations, making the reporting process seamless for users.



What Makes Our Solution Different?
Most civic reporting platforms stop after collecting complaints.
Community Hero goes a step further by using AI to organize reports, reduce duplicates, verify community submissions, prioritize issues, and generate actionable insights. By combining AI with gamification, we hope to encourage more citizens to actively participate in improving their neighborhoods while providing authorities with cleaner and more meaningful data.

Expected Impact
Our goal is to make civic participation easier, faster, and more engaging.
By encouraging more people to report issues and by using AI to organize and prioritize those reports, Community Hero can help communities identify problems sooner, reduce duplicate complaints, improve transparency, and support better decision-making for local authorities.
Ultimately, we want to make every citizen feel like they can play a meaningful role in building a cleaner, safer, and better-connected community.













App Workflow
Citizen
   │
   ▼
Capture Image
   │
   ▼
Google AI Studio
   │
   ▼
Gemini Vision
   │
   ▼
AI Civic Agent
   ├── Validate Issue
                                                                      ├── Categorize
        ├── Detect Duplicates
          ├── Assign Department
   ├── Predict Priority
                     └── Generate Resolution Plan
   │
   ▼
Dashboard + Google Maps + Community Verification


