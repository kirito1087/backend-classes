# Backend classes + machine-round API

Node.js and Express coursework from semester 3, plus the machine-round API I built on top of it.

## What is in here

| Folder | What it is |
| --- | --- |
| `class01` - `class07` | Class exercises: Express servers, routing, middleware, MongoDB with Mongoose |
| `my-react-app` | Small React client used during class |
| `Machine-round` | A nine-endpoint user and order API (below) |

## Machine-round API

A small REST API with JWT authentication, hashed passwords and two roles (user and admin).

| Method | Route | Who | What it does |
| --- | --- | --- | --- |
| POST | `/signUp` | anyone | Create an account |
| POST | `/login` | anyone | Sign in, returns a JWT |
| GET | `/me` | signed in | Read your own profile |
| PUT | `/me` | signed in | Update your own profile |
| PATCH | `/users/:id/role` | admin | Change a user's role |
| POST | `/orders` | signed in | Place an order |
| GET | `/my-orders` | signed in | List only your own orders |
| GET | `/users/:id` | admin | Read any user |
| PUT | `/role/:id` | admin | Set a user's role |

Passwords are hashed with bcrypt, protected routes check the JWT, and admin routes check the role after the token.

## Running it

```bash
cd Machine-round
npm install
# add your MongoDB connection string and JWT secret to .env
node app.js
```
