# Expense Splitter

A responsive frontend scaffold for tracking shared expenses with friends. Built with Next.js App Router, React, TypeScript, Tailwind CSS, React Hook Form, and Zod.

## Run locally

    npm install
    npm run dev

Open http://localhost:3000.

## Routes

- /groups — groups and balances
- /groups/new — create a group
- /groups/[groupId] — group details, members, expenses, and suggested repayments
- /groups/[groupId]/expenses/new — add an expense with equal or custom shares
- /groups/[groupId]/expenses/[expenseId] — expense details
- /groups/[groupId]/settlements/new — record a mock settlement
- /login — mock sign-in form

## Mock data boundary

Frontend types live in lib/types.ts; fixtures live in lib/mock-data.ts; typed data-access functions live in lib/data.ts. No backend, database, authentication provider, or balance calculation is included.
