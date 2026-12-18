# Cinema Booking App

A full-stack cinema ticket booking app: users sign up or sign in with Google, browse the movies on show, pick seats on a seat map, and receive their ticket with a QR code by email.

**Stack:** Django, Django REST Framework, PostgreSQL, React, Google OAuth, SendGrid, drf-spectacular (Swagger)

## Features

- Email/password sign-up with token authentication, plus Google sign-in
- Movie list and movie detail pages
- Interactive seat selection per screening room, with booked seats blocked
- Bookings stored per user, with a unique booking number
- Ticket QR code generated on the server
- Ticket confirmation email sent through SendGrid
- User profile page with booking history and editable account details
- Interactive API docs at `/api/docs/`

## Running locally

Requires Python 3, Node.js and PostgreSQL.

```bash
# Backend (http://localhost:8000)
cd movie_cinema_api/MovieAPI
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp MovieAPI/.env.example MovieAPI/.env   # then fill in the keys
python manage.py migrate
python manage.py runserver

# Frontend (http://localhost:3000), in a second terminal
cd movie_cinema_api/movie_app
npm install
npm start
```

Set the PostgreSQL credentials in `movie_cinema_api/MovieAPI/MovieAPI/settings.py` (`DATABASES`).

### Environment variables

| Variable | Used for |
|---|---|
| `GOOGLE_OAUTH_CLIENT_ID` | Google sign-in |
| `SENDGRID_API_KEY` | Sending ticket emails |

## Project structure

```
movie_cinema_api/
  MovieAPI/            Django backend
    core/              User, Venue and Booking models
    user/              Sign-up, token auth, Google OAuth
    venue/             Seat availability per room
    booking/           Creating bookings
    prof/              User tickets, QR codes, ticket emails
  movie_app/           React frontend
    src/components/    login, sign-up, mainscreen, movie_info, seats, profile
```
