t # SupplyChainSage

SupplyChainSage is a Next.js application designed to streamline the process of supplier sourcing and management using AI-powered tools. This repository contains the frontend implementation, built with Next.js, React, ShadCN UI, and Tailwind CSS.

## Core Features (Current Implementation)

The current version of the application operates with a mock frontend and does not require a backend connection.

- **Project-Based Workflow:** Organize sourcing efforts into distinct projects.
- **Advanced Supplier Search:** A detailed form to define sourcing goals, required products, and other criteria.
- **AI-Powered Mockups:** The UI is integrated with mock functions that simulate AI-driven features:
  - **Supplier Identification:** Generates a list of potential suppliers based on search criteria.
  - **Supplier Profiler:** Displays an AI-generated summary of a supplier's profile.
  - **Delivery Cost Estimator:** Provides an estimated delivery cost for a product.
  - **Draft Email Generation:** Creates professional outreach emails to suppliers.
- **Comparative Table:** Displays potential suppliers in a clear, side-by-side comparison table.
- **Exportable Reports:** Allows users to export the list of suppliers to a text file.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (with App Router)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **UI:** [React](https://reactjs.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Component Library:** [ShadCN UI](https://ui.shadcn.com/)
- **AI Integration (Future):** [Genkit](https://firebase.google.com/docs/genkit)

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

## Future Implementation Roadmap

This repository currently focuses on the frontend user experience. The following backend and advanced features are planned for future development:

-   **User Authentication:** Implement Google Authentication to manage user-specific projects and data.
-   **Database Integration:** Connect to a MongoDB database to persist user data, projects, and supplier lists.
-   **Live AI Integration:** Replace the current mock data layer with live calls to AI models using Genkit for:
    -   Real-time web scraping for supplier identification.
    -   Live analysis and summarization of supplier websites and profiles.
    -   Dynamic cost estimation and email drafting.
-   **Containerization:** Add Dockerfile and related configurations for easy deployment.
-   **Export to PDF/Docx:** Upgrade the export functionality from a plain text file to a formatted PDF or Docx document.
