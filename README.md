# SupplyChainSage: Intelligent Supplier Sourcing

We are Team Agentify, presenting our idea solution SupplyChainSage for IGNITE: SimplifyNext Agentic AI Hackathon 2025. 

## Mission & Vision

**Our Vision:** To empower businesses of all sizes to build resilient, efficient, and transparent supply chains by leveraging the power of artificial intelligence.

**Our Mission:** SupplyChainSage is an intelligent platform designed to transform the complex, manual process of supplier discovery and vetting into a streamlined, data-driven, and strategic advantage. We aim to provide users with AI-powered tools that automate research, enhance decision-making, and foster reliable partnerships.

---

## Core Features (Current Implementation)

This repository contains the foundational frontend for SupplyChainSage. The current version is a feature-rich prototype that demonstrates the core user experience and workflow, operating with a mock data layer to simulate AI interactions.

-   **Project-Based Workflow:** Organize sourcing efforts into distinct, manageable projects.
-   **Advanced Supplier Search:** A comprehensive form allows users to define sourcing goals, specify detailed product requirements (including brand, codes, and certifications), and set geographic preferences.
-   **AI-Powered Mockups:** The UI is integrated with mock functions that showcase future AI capabilities:
    -   **Supplier Identification:** Generates a list of potential suppliers based on complex search criteria.
    -   **Supplier Profiling:** Displays an AI-generated summary of a supplier's profile, including website data and certifications.
    -   **Cost & Logistics Estimation:** Provides an estimated delivery cost for a product based on its description and destination.
    -   **Automated Outreach:** Instantly drafts professional and personalized Request for Quotation (RFQ) emails to suppliers.
-   **Comparative Analysis Table:** Displays potential suppliers in a clear, side-by-side comparison table, allowing for quick evaluation.
-   **Exportable Reports:** Allows users to download a summary of sourced suppliers as a `.txt` file for offline use. PDF and Docx formats are planned for future implementation.

## Tech Stack

-   **Framework:** [Next.js](https://nextjs.org/) (with App Router)
-   **Language:** [TypeScript](https://www.typescriptlang.org/)
-   **UI:** [React](https://reactjs.org/)
-   **Styling:** [Tailwind CSS](https://tailwindcss.com/)
-   **Component Library:** [ShadCN UI](https://ui.shadcn.com/)
-   **AI Integration:** [Genkit](https://firebase.google.com/docs/genkit) for Google AI models.
-   **Web Scraping Tools:** Intelligent agents for data extraction from supplier websites.

## Getting Started

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Run the development server:**
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

---

## Future Implementation Roadmap

This repository is the first step. The ultimate goal is to build a full-stack, production-ready application. The following features are planned for future development:

-   **Full Backend Integration:**
    -   **User Authentication:** Implement secure user sign-up and login using Google Authentication to manage user-specific projects and data.
    -   **Database Integration:** Connect to a MongoDB database to persist user data, projects, supplier lists, and communication history.

-   **Stronger Live AI & Web Scraping:**
    -   Replace the current mock data layer with live calls to AI models using Genkit.
    -   Implement real-time, intelligent web scraping to identify and verify suppliers from across the web.
    -   Utilize Large Language Models (LLMs) for live analysis and summarization of supplier websites, financial reports, and news articles.
    -   Enhance cost estimation and email drafting with dynamic, context-aware AI.

-   **Deployment & Scalability:**
    -   **Containerization:** Add a `Dockerfile` and related configurations for easy, reproducible deployments.
    -   **Cloud Deployment:** Prepare the application for deployment on cloud platforms like Firebase App Hosting or Google Cloud Run.

-   **Advanced Features:**
    -   **Enhanced Exporting:** Upgrade the export functionality from `.txt` to professionally formatted PDF or Docx documents.
    -   **Supplier Relationship Management (SRM):** Add features to track communication history, manage quotes, and rate supplier performance.
    -   **Risk Analysis:** Integrate AI to assess geopolitical, financial, and operational risks associated with potential suppliers.

This roadmap will transform SupplyChainSage from a powerful frontend prototype into a comprehensive, indispensable tool for modern supply chain professionals.
