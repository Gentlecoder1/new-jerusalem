<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Church maps and address displays use the shared location module; dashboard location settings read from the existing browser draft until live setup is requested, preventing divergent map destinations.
- The shared visit banner uses a CSS-sticky scroll stage and animates clipping/opacity/transform from native scroll progress, not DOM pinning or layout dimensions, to keep text stable and route changes safe.
- The mobile app preview lives only in src/mobile-app/ plus src/routes/app.tsx and reads src/content/*, so it can be removed cleanly and shares one content source with the website.
- Keep Bible reader screens and data helpers inside src/mobile-app so the app remains removable as a separate unit.
- Public website images are Supabase Storage slots defined in `src/content/photos.ts` (`site-images/slots/<slot-key>`), managed through the relevant Dashboard content sections. Do not reintroduce Lovable-hosted asset URLs or asset-manifest image imports; add a named slot instead. Admin access is Supabase Auth plus a row in `public.admin_users`, set up by `supabase/setup.sql`.
- Connect/prayer, mobile-app and Plan a visit submissions save to Supabase `ministry_requests`/`visit_requests`; visitors may insert only, and approved admins read/manage them in the dashboard. Do not return these forms to browser localStorage.
- Editable public content publishes through Dashboard sections into Supabase `site_content`; unpublished sections use fallbacks in `src/content/site-content.ts`, and a published list replaces its sample list completely. Do not add new hardcoded sermon/event/card content outside those fallbacks.
- The accent text style (`.script`, including “Come as you are”) uses Fraunces italic; do not reintroduce Pinyon Script. Dashboard section headings/labels and page copy publish through `site_content` copy sections with placeholder fallbacks that published content replaces completely.
- Sermon video uploads go to the Supabase `site-videos` bucket (MP4/WebM/MOV, 50 MB) created by `supabase/setup.sql`; never save temporary `blob:` URLs as sermon content.
- Do not use em dashes in visible website, dashboard, metadata, or mobile-app text. Published dashboard content is normalized on fetch, while internal Connect reason values keep their exact database spelling and are displayed without an em dash.
- On desktop, the Events featured gathering section must fit within one viewport height; cap its image container accordingly instead of using a fixed tall minimum height.
- Events “Coming up next” cards have fixed heights with image containers filling the card, so long or tall images cannot change card height.
- Footer Explore links exclude Connect, Plan a visit and Giving. On mobile, the dashboard avatar opens an account dropdown containing Sign out; website and dashboard sidebars lock background scrolling while open and use dynamic viewport height.
- Dashboard design should be mobile-first and intuitive for non-technical editors: use cards selectively for overview metrics and grouped panels rather than nesting cards everywhere, with clear lists inside panels and large touch targets, show large image previews, and label every field by where it appears and what it controls on the website or mobile app. Do not show storage or database implementation text in image upload fields.
