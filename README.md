# New Jerusalem

i want you to build a premium church website that has all this pages, home, about sermon, event and giving
i need the website very very premium and appealing, filled with images, it should animations if possible, reveal, scroll trigger amination, one of the important design decision would be that the hero section on the homepage, would be full screen width, with a video or images that that changes(fades in) on the background
i don;t just want the section generic like stack square boxes, the transition between section should be interesting to be point where it fills captiviting, the section where there will be cards, should not just display the card genericallly, there should be an interesting design for the cards, also where there will just be images and picture, all the picture will not be the same aspect ratio
i don't want icons, or robotic font family 
i would love you to browse design platform, like behance, pinterest and dribble to get premium design ideas

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://new-jerusalem.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a1b6a09a-4010-440d-9f33-5d025b0fdd10).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Supabase images, admin login, forms and dynamic content

Website photos and the church logo no longer use Lovable asset URLs. They are
named slots in the church's own Supabase Storage bucket (`site-images`), and an
approved admin uploads or replaces them from **Dashboard → Website images**.

To connect a Supabase project:

1. In Supabase, create the first admin login under **Authentication → Users →
   Add user** using `israeloloruntoba3@gmail.com`.
2. Run the whole [`supabase/setup.sql`](supabase/setup.sql) file in **SQL
   Editor**. It creates the public `site-images` bucket, the image-slot/admin
   tables, ministry/visit request tables, the `site_content` table, and Row
   Level Security policies that allow only approved admins to upload/change
   images, read form submissions or publish website content.
3. Copy `.env.example` to `.env.local` for local development (or add the same
   variables in your host's environment settings):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable or legacy anon key — never
     the service-role key)
4. Restart/redeploy the site, sign in at `/admin`, open **Dashboard → Website
   images**, and upload the logo and photos. Until a slot is uploaded, the site
   shows a local placeholder image.

People who sign up at `/admin` are saved as admin requests. They cannot open
the dashboard or upload until an existing admin accepts them in **Dashboard →
Admin requests**.

Connect/prayer requests, mobile-app requests and Plan a visit sign-ups are
saved to Supabase. Approved admins manage them in **Dashboard → Requests &
messages** and **Dashboard → Plan a visit sign-ups**; visitors can submit but
cannot read other people's submissions.

Dashboard sections publish to `public.site_content`. Sample/fallback content
is shown only until a section is published; publishing a list (sermons,
events, testimonies, leaders, etc.) replaces the sample list completely
rather than merging with it. Clearing a published section returns that section
to its sample fallback.
