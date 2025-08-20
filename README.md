# AI-Email-Reply-Generator
A full-stack AI Email Reply Generator using Spring Boot, React, and Google Gemini API, with a Chrome extension that integrates directly into Gmail to generate context-aware replies.

**Key Features**

* **AI-Powered Replies**: Generates context-aware responses with selectable tones (e.g., professional, casual, friendly).
* **Web Application**: React frontend with Material UI, providing an intuitive interface for drafting and copying replies.
* **Gmail Integration**: Chrome extension adds an “AI Reply” button within Gmail, enabling one-click AI-generated responses.
* **Backend Services**: Spring Boot REST API integrates with Gemini API, processes email content, and returns formatted replies.
* **Scalable Design**: Supports environment-based configuration, CORS-enabled multi-client access, and potential deployment for public use.

**Technical Stack**

* **Backend**: Spring Boot (Java), REST APIs, WebFlux, Lombok
* **Frontend**: React, Vite, Material UI, Axios
* **AI Integration**: Google Gemini API
* **Chrome Extension**: Custom UI injection into Gmail interface
