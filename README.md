# MMS 2026–2028 Placement Notifications

Next.js 14 (App Router) + MongoDB Atlas (Mongoose). Admins post opportunities; students sign in and tick off eLearn / Google Form applications.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in `MONGODB_URI`, `AUTH_SECRET`, `ELEARN_URL`.
3. Create the super admin accounts (these usernames cannot be self-registered): `npm run seed:admin -- kmehta1902 yourpassword "Your Name"` and, if needed, `npm run seed:admin -- kartikm1902 yourpassword "Your Name"`
4. `npm run dev` and open http://localhost:3000

Only `kmehta1902` and `kartikm1902` (see `SUPER_ADMINS` in `lib/constants.js`) can add or remove admins and approve which admins may add, edit or delete companies. Other admins can view admin-only details. Admins change their own password under **Admin → My password** (current password required, last 5 passwords cannot be reused).

## Notes
- Each opportunity can have a placement process date (leave empty for "To be decided"). The schedule section lists every company whose process has not happened yet, even after the eLearn deadline.
- Auto-delete: once a company's placement date has passed (after that day ends, IST), the company and its application records are permanently deleted the next time the dashboard or admin page loads. Companies with no date are never deleted.
- Course committees (PSEC and DepPSec contacts) are managed under Admin > Committees, and each company can be assigned to a course. This data is only ever sent to signed-in admins: the public API removes it in the database query.
- Live/past split uses the eLearn deadline. Live is sorted nearest first, past is most recently closed first.
- Application status is self-reported by students (eLearn and Google Form give no data back to this site).
- Edit the specialisation list in `lib/constants.js`.
