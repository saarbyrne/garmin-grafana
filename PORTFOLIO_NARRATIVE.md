# Garmin-Grafana: An Intelligent Rehabilitation System

## Why I Built This

After Achilles surgery, I needed to track my rehab carefully. My Garmin watch was collecting loads of data—heart rate variability, sleep quality, stress levels, body battery, all of it—but it was stuck in the Garmin Connect app. I could see today's numbers, maybe this week's, but I couldn't see patterns. I couldn't tell if I was overdoing it or if I had room to push harder.

The bigger problem: sometimes the numbers looked fine but I felt exhausted. Other times the metrics suggested I could do more, but my body was saying no. Traditional fitness apps treat data like absolute truth, but rehab isn't like that. I needed something that understood context, not just metrics.

I found an existing open-source project that pulled Garmin data into Grafana dashboards—a useful foundation, but it was just visualisation. I wanted to turn it into something agentic: a system that could run automatically, understand my situation, and give me useful recommendations. So I forked the repo and built on top of it, adding workflow automation and AI to generate training plans that balanced what the numbers said with how I actually felt.

As a designer, not an engineer, this became a systems design challenge. I needed to figure out how to connect Garmin's API, a time-series database, workflow automation, and an AI model. The technical complexity was real, but I approached it by thinking through the user flow, understanding what I wanted out of each component, and figuring out how to put the blocks together using AI coding tools like Claude and Cursor.

## How It Works

I built this by connecting five different systems. At the base, there's a Docker stack that runs continuously, pulling data from Garmin Connect every five minutes using OAuth. That data goes into InfluxDB—a time-series database that's built for handling streams of timestamped data like fitness metrics. Grafana sits on top, turning all that raw data into dashboards that show patterns over weeks and months: sleep heatmaps, heart rate zones, activity timelines with GPS tracks, stress trends.

The intelligence part uses n8n, a workflow automation tool. Every Sunday at 9 AM, it wakes up and queries InfluxDB for the past week's data: activities with GPS, sleep stages, daily summaries, stress, body battery, heart rate variability. It also pulls in subjective feedback I log through a simple web interface—how tired I felt, how sore, any notes about injuries or how training actually went, separate from what the numbers said.

All of that gets sent to Claude Sonnet 4.5. I designed the prompt to act like a rehab specialist—it knows to balance objective metrics with how I actually felt, to prioritise injury reports and fatigue signals even when the biometric data looks good. Claude analyses the patterns, figures out training load distribution, assesses recovery, and spits out a plan for the next week that accounts for both the data and my experience.

## Why Email

The most important design decision was choosing email as the delivery method. I could have built a dashboard or an app, but email removes friction. The plan shows up in my inbox every Sunday morning as a clean HTML email. I can read it on my phone, forward it to my physical therapist, archive it, or just act on it—all without opening another app.

This reflects the whole point of the system: convenience through automation. Zero daily maintenance. No manual exports, no checking dashboards, no triggering workflows. It just runs, and the output appears where I already am: my email. Plus, my physical therapist can review it without needing to understand Grafana or InfluxDB. It's just an email.

## The Technical Challenge

The hard part wasn't any single piece—it was getting systems that weren't designed to talk to each other to actually communicate. Garmin's API uses OAuth 2.0 with session tokens that expire after about a year, so the system needed token management. The data comes in different formats: JSON for summaries, FIT files for detailed activity data (which need parsing), XML for some wellness endpoints. Each type needs different transformation before it hits InfluxDB.

The n8n workflow has over a dozen nodes doing different things: calculating date ranges, formatting HTTP requests with auth headers, parsing responses, merging data streams, building prompts with dynamic variables, handling errors, rendering HTML emails. It has to handle missing data, API rate limits, network failures, bad responses—all without breaking the chain.

The Claude integration required the most thinking. I had to design the prompt so it understands the rehab context, respects constraints, and produces output that can be reliably parsed. The prompt needs to be specific enough to get useful output, but flexible enough that the AI can use judgment based on the mix of objective and subjective data. This wasn't about writing code—it was about understanding how to structure the interaction between systems.

## Adding Subjective Feedback

I realised the biometric data wasn't enough. I needed a way to capture how I actually felt. So I designed a simple web interface with sliders for energy, fatigue, soreness, motivation, plus text fields for training notes and injury reports. Using Cursor and Claude, I put together a Flask app that writes directly to the same InfluxDB database, so subjective and objective data live in the same timeline.

I extended the n8n workflow to pull that feedback alongside the Garmin metrics, and updated the Claude prompt to prioritise injury reports and high fatigue signals even when the numbers look okay. Now the system understands not just what the data says, but how I actually feel—which matters a lot in rehab, where pushing through can make things worse.

## How It's Working

The system's been running for months now, generating weekly plans that balance data with how I actually feel. The Grafana dashboards show patterns I couldn't see in Garmin Connect: how sleep quality affects next-day performance, how stress impacts recovery, long-term training load trends. The AI plans adapt—suggesting recovery when both metrics and my feedback say I'm tired, or progression when everything aligns.

The bigger insight: you can build complex technical systems without deep coding knowledge. The barrier to entry is much lower now with AI coding tools. By understanding how existing tools talk to each other—Docker, InfluxDB, Grafana, n8n, Claude—and thinking through the user flow and what I wanted from each component, I designed something that uses each tool's strengths while keeping the user experience simple. All the complexity hides behind a weekly email that just shows up, with insights that would take hours to figure out manually.

Instead of building everything from scratch, I found the right tools for each layer, figured out how to connect them, and designed those connections. The result is more robust and maintainable than a monolithic app would be. Each piece can be updated independently—I can customise Grafana without touching data collection, modify the n8n workflow to add data sources, refine the AI prompt to improve recommendations.

Everything's on GitHub as a fork of the original Grafana project: code, configs, documentation. It's a complete system others can deploy, understand, and extend.

