# Activity 5 — Fluent ORM Dashboard

## Run the Laravel backend
1. Open a terminal in `laravel-backend`.
2. Install PHP dependencies: `composer install`.
3. Copy `.env.example` to `.env` if you do not already have a local environment file.
4. Generate the app key: `php artisan key:generate`.
5. Configure your database in `.env`, then run `php artisan migrate --seed`.
6. Start Laravel: `php artisan serve`.

The API is expected at `http://127.0.0.1:8000/api/v1`.

## Run the React dashboard
1. Open another terminal in `laravel-frontend`.
2. Install JavaScript dependencies: `npm install`.
3. Start React: `npm start`.

The dashboard opens at `http://localhost:3000`. It loads the dashboard metrics and query tables from the Laravel API. If the API uses a different address, create a `.env` file in `laravel-frontend` with:

`REACT_APP_API_URL=http://127.0.0.1:8000/api/v1`

Restart the React development server after changing this value.

## Dashboard contents
- Summary cards: total, average, highest, and lowest product price
- Category total and average price charts
- Price range and price distribution charts
- Most expensive products and lowest price by category
- Product search and pagination
- Query result tables for the Eloquent queries in the Activity 5 API

Dependencies folders (`vendor` and `node_modules`) are not included in this ZIP; install them using the commands above.
