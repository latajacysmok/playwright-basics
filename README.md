# Playwright Basics


## About the project


This repository contains automated UI and API tests written with TypeScript and Playwright.


The project was created to practice test automation techniques, improve TypeScript skills, and explore different testing approaches. It covers browser-based testing, API testing, request validation, and cross-browser testing.


## Tech stack


**TypeScript** – programming language
**Playwright** – UI and API test automation
**Zod** – API response validation and schema definition
**Node.js** – JavaScript runtime
## Test coverage


### UI testing


Homepage content and navigation
User authentication (successful and unsuccessful login)
Login and logout flow
Access control and redirection
Dynamic content loading
Element visibility and URL validation
### API testing


GET, POST, PUT, PATCH, and DELETE requests
Retrieving and filtering resources
HTTP status code validation
Request and response content type validation
API response schema validation with Zod
Negative scenarios and invalid response data
Authentication and booking management
### Cross-browser testing


Tests are configured to run in three browser engines:


Chromium
Firefox
WebKit
## Project structure


```text
playwright-basics/
├── tests/
│   ├── api.spec.ts
│   ├── dynamic-loading.spec.ts
│   ├── example.spec.ts
│   └── restful-booker.spec.ts
├── .gitignore
├── package.json
├── package-lock.json
├── playwright.config.ts
└── README.md
```

## Getting started


### Prerequisites


- Node.js
- npm


### Installation


Clone the repository:


```bash
git clone <https://github.com/latajacysmok/playwright-basics>
cd playwright-basics
```


Install dependencies:


```bash
npm install
```


Install Playwright browsers:


```bash
npx playwright install
```


## Running tests


Run all tests:


```bash
npm test
```


Run tests in a specific browser:


```bash
npx playwright test --project=chromium
```


Run a specific test file:


```bash
npx playwright test tests/api.spec.ts
```


Run tests in UI mode:


```bash
npm run test:ui
```


## Test report


Generate and open the HTML report:


```bash
npm run report
```


Playwright is configured to collect traces when tests fail, which helps investigate and debug test failures.