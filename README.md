# Authorized Partner Signup Automation

## Project Overview

This project automates the Authorized Partner registration process using Playwright and TypeScript.

The automation covers the following stages:

1. Terms and Conditions acceptance
2. Account registration
3. Email OTP verification using Gmail API
4. Agency Details
5. Professional Experience
6. Verification and Preferences
7. Business document uploads
8. Final registration submission

## Technologies Used

- Language: TypeScript
- Automation Framework: Playwright
- Runtime: Node.js
- Email Verification: Gmail API
- Test Runner: Playwright Test

## Prerequisites

Install the following before running the project:

- Node.js and npm
- Visual Studio Code (recommended)
- Google Cloud project with Gmail API enabled
- Gmail OAuth credentials configured for OTP retrieval

## Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd authorized-partner-automation
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

## Configuration

1. Configure your signup test data in `config/signup_data.ts`.
2. Add your Gmail OAuth credentials locally.
3. Authenticate your Gmail account using the provided authentication script.
4. Ensure the required business documents are available in the `test-data/` folder.
5. Never commit OAuth credentials, access tokens, refresh tokens, or real passwords to GitHub.

Required local files may include:

- `credentials.json`
- `token.json`

These files must remain private and be excluded through `.gitignore`.

## Running the Automation

Run the signup test with a visible browser:

```bash
npx playwright test tests/signup.spec.ts --headed
```

Run in headless mode:

```bash
npx playwright test tests/signup.spec.ts
```

Run with Playwright's HTML report:

```bash
npx playwright test tests/signup.spec.ts --reporter=html
npx playwright show-report
```

## Test Data

The test uses configurable account, agency, experience, and verification details.

Use test accounts and sample documents only. Do not publish actual passwords, OAuth tokens, or private account information.

## Test Results

Test execution reports and screenshots are generated during test execution.

The final test report should reflect the actual test result. Do not describe the registration as successful unless the complete signup flow has passed.

## Project Structure

```text
authorized-partner-automation/
├── config/
│   ├── signup_data.ts
│   └── gmail_otp.ts
├── tests/
│   └── signup.spec.ts
├── test-data/
├── README.md
├── package.json
├── package-lock.json
├── playwright.config.ts
└── .gitignore
```

## Author

Pratham Shrestha
