# TypeScript Organization Management System

A console-based Organization Management System implemented using
TypeScript and Object-Oriented Programming concepts.

## Features

- Add employees.
- Retrieve a specific employee.
- Retrieve all employees.
- Update employees.
- Delete employees.
- Unique employee ID validation.
- Single CEO validation.
- Reporting hierarchy validation.
- Engineer cannot have reportees.
- Invalid employee reference validation.
- Empty field validation.
- Date format and date validity validation.
- Employees with reportees cannot be deleted.
- Strict TypeScript configuration.
- JSDoc documentation.

## MCQ

- Created MCQ text file to share answers for all MCQ questions.

## How to run the project

- Build: `npm run build`
- Start: `npm start`

## Organization Hierarchy

```text
CEO
 |
 +-- Director
      |
      +-- Manager
           |
           +-- Lead
                |
                +-- Engineer