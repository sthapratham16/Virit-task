# Authorized Partner Signup Automation

## About the Project

This project is built to automate the signup process of the Authorized Partner website using Playwright and TypeScript.

The main goal is to reduce manual work and test whether the complete registration process works correctly. The automation handles the registration form, email OTP verification, agency information, professional experience, and document uploads.

The script covers the following steps:

1. Accept Terms and Conditions.
2. Fill in the account registration details.
3. Verify the email using an OTP received through Gmail.
4. Enter agency details.
5. Fill in professional experience and performance information.
6. Complete verification and preference details.
7. Upload the required business documents.
8. Submit the registration form.

## Tools and Technologies

I used the following tools and technologies for this project:

- **TypeScript** – For writing the automation script.
- **Playwright** – For browser automation and testing.
- **Node.js** – To run the project.
- **Gmail API** – To retrieve the email verification OTP automatically.
- **Playwright Test** – To execute and manage the test cases.

## Requirements

Before running this project, make sure you have installed:

- Node.js and npm
- Visual Studio Code (or any code editor)
- Google Cloud project with Gmail API enabled
- Gmail OAuth credentials for accessing the verification email

## Project Setup

First, clone the repository from GitHub:

git clone YOUR_GITHUB_REPOSITORY_URL
cd authorized-partner-automation

Install the project dependencies:

npm install

Install the required Playwright browsers:

npx playwright install


## Configuration

Before running the script, some configurations need to be completed.

1. Update the registration details in `config/signup_data.ts`.
2. Set up Gmail API access using Google Cloud.
3. Add the Gmail OAuth credentials to the project locally.
4. Run the authentication script to connect the Gmail account.
5. Make sure the required documents are available inside the `test-data` folder.

The Gmail credentials and generated token files are required for automatic OTP retrieval. These files are kept locally and should not be uploaded to GitHub.

## How to Run

To run the signup automation with the browser visible:

npx playwright test tests/signup_automation_script.ts --headed

To run the test in headless mode:

npx playwright test tests/signup_automation.spec.ts


To generate and view the Playwright HTML test report:

npx playwright test tests/signup.spec.ts --reporter=html
npx playwright show-report


## Test Data

The registration information is maintained separately in `config/signup_data.ts`, so it can be changed without modifying the main automation script.

The test uses sample agency information and business documents for registration. A valid test email account is also required because the script retrieves the OTP from Gmail during registration.

## Project Folder Structure

```text
authorized-partner-automation/
│
├── config/
│   ├── signup_data.ts
│   └── gmail_otp.ts
│
├── tests/
│   └── signup.spec.ts
│
├── test-data/
│   ├── company-registration.pdf
│   └── education-certificates.pdf
│
├── README.md
├── package.json
├── package-lock.json
├── playwright.config.ts
└── .gitignore
```

## Test Results

The automation prints the execution progress in the terminal. Playwright also generates test results, screenshots, and an HTML report that can be used to check whether the registration process passed or failed.

## Author

**Pratham Shrestha**
