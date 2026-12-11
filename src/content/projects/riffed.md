---
title: Riffed
summary: A music discussion platform where users join album-specific threads and general conversations.
technologies:
  - Next.js and TypeScript
  - Supabase and PostgreSQL
  - Tailwind CSS
  - Deezer API
order: 1
---

## My Contributions

I developed two thread types, integrated Supabase Auth for user
authentication, and wrote SQL aggregations to power a **most discussed**
view.

I also built a responsive grid interface across album and discussion
views and implemented a server-side proxy to retrieve album metadata
from the Deezer API.

## Technical Focus

This project connected user authentication, discussion data, and
external album metadata within one application. SQL aggregations
supported a view of which albums generated the most discussion.

## Challenges and Lessons

One challenge was writing the SQL query for the most discussed view. I
needed to aggregate discussion activity by album and order the results
by discussion count. This helped me better understand how SQL
aggregations can turn application data into useful features.
