# Talentfarm Student Registration

## Included files
- `index.html`
- `public/styles.css`
- `public/app.js`
- `public/options.json` (78 college/course/year/semester/branch/section combinations)
- `api/register.js`
- `package.json`
- `vercel.json`

## Google Sheet
Spreadsheet ID: `1aWm9m03xpZJlCjVa3Ad8zWemd4u2WJyAQkKWZYi2e0w`
Tab name: `Responses`

Create a tab named `Responses`. The API creates the header row automatically if row 1 is empty.
Share the spreadsheet with the service-account email as Editor.

## Vercel Environment Variables
- `GOOGLE_SHEET_ID` = `1aWm9m03xpZJlCjVa3Ad8zWemd4u2WJyAQkKWZYi2e0w`
- `GOOGLE_SERVICE_ACCOUNT_EMAIL` = your existing service-account email
- `GOOGLE_PRIVATE_KEY` = your existing private key (keep secret)
- Optional: `GOOGLE_WORKSHEET` = `Responses`

## Deploy
Upload these files to your existing GitHub project, preserving `public/talentfarm-logo.png` if present. Then commit and push:
`git add .`
`git commit -m "Update college registration options and new Google Sheet"`
`git push`

The existing spreadsheet is not modified by this project.
