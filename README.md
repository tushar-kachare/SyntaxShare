# SyntaxShare

SyntaxShare is a modern platform designed for developers to share knowledge, code snippets, and technical articles. Built with React and Firebase, it offers a seamless experience for creating, reading, and managing technical content.

**Live Demo:** [https://syntaxshare-dev.web.app](https://syntaxshare-dev.web.app)

##  Features

- **Rich Text Editor**: Create posts with markdown support and syntax highlighting.
- **Code Highlighting**: Beautiful syntax highlighting for code blocks using `react-syntax-highlighter`.
- **User Authentication**: Secure sign-up and login via Firebase Authentication.
- **Dashboard**: Manage your posts and view analytics.
- **Bookmarks**: Save interesting posts to your reading list.
- **Responsive Design**: Fully responsive UI built with Tailwind CSS.
- **Profile Management**: Customize your user profile.

## Tech Stack

- **Frontend**: React, Vite
- **Styling**: Tailwind CSS
- **Backend / BaaS**: Firebase (Authentication, Firestore)
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Utilities**: date-fns, react-markdown

## Installation

1.  **Clone the repository**

    ```bash
    git clone https://github.com/yourusername/SyntaxShare.git
    cd SyntaxShare
    ```

2.  **Install dependencies**

    ```bash
    npm install
    ```

3.  **Set up Environment Variables**

    Create a `.env` file in the root directory and add your Firebase configuration:

    ```env
    VITE_FIREBASE_API_KEY=your_api_key
    VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
    VITE_FIREBASE_PROJECT_ID=your_project_id
    VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
    VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
    VITE_FIREBASE_APP_ID=your_app_id
    ```

4.  **Run the development server**

    ```bash
    npm run dev
    ```

## Scripts

-   `npm run dev`: Start the development server.
-   `npm run build`: Build the app for production.
-   `npm run lint`: Run ESLint to check for code quality issues.
-   `npm run preview`: Preview the production build locally.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1.  Fork the project
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request


