# Bun & Board Fast Food Demo

## Run locally

From the repository root, run:

```sh
npm run dev
```

The React frontend includes menu search and categories, a shopping cart,
delivery or pickup selection, customer details, and a demo order confirmation.
Orders are inserted into the Supabase `public.orders` table. They are not sent
to a restaurant or kitchen system.

## Connect order storage

In the Supabase Dashboard, open **SQL Editor**, create a new query, paste the
contents of `supabase/orders.sql`, and run it. Then restart Vite with
`npm run dev`. The app uses the Project URL and publishable key from
`.env.local`; never put a `service_role` secret in frontend code.

The `orders` table allows customers to submit orders but does not allow the
public browser client to read them. For a live restaurant, add a trusted
backend/Edge Function to validate menu prices and protect against spam before
processing or fulfilling orders.

The optional `supabase/profiles.sql` file is unrelated to food ordering.
