# Ward's Tours website: handover document

This is a plain-language summary of how the website is put together and what you would need if you ever wanted another developer or another host to look after it. It describes the proposed arrangement. The points marked "to agree" should be settled in writing before launch.

## Website files

- The website is a folder of ordinary web files: pages (HTML), styles (CSS), scripts (JavaScript) and photos. There is no special software needed to open them.
- "Export My Website" in the dashboard downloads that folder as one ZIP file whenever you want a copy.
- Notes for developers are included in the export (`downloads/DEVELOPER.md`). A qualified web developer can read them and take over the site.
- To agree: who keeps the master copy of the files, and that you receive a copy at launch and after any major change.

## Hosting

- Because the pages are ordinary files, they can be hosted by almost any web host. They do not depend on one company.
- The dashboard needs a small amount of server software to save your changes and photos. That part would be set up at launch.
- To agree: which hosting company is used, whose name the account is in, and the monthly cost.

## Domain management

- Your domain, wardstours.com, stays registered to you. Nothing in this proposal requires moving it to another registrar.
- At launch only the settings that point the domain to the website change. Your email settings are left as they are.
- To agree: who makes that change, and that you keep the registrar sign-in.

## Content storage

- Everything you can change (words, tours, photos, pickup details, questions, reviews, settings) is stored separately from the design.
- It can be downloaded from the dashboard as a JSON file (all content) and a CSV spreadsheet (tours).
- In this demonstration your changes are stored in your own web browser. On the finished website they would be stored on a server so every visitor sees them.

## Backups

- Every time you publish, the dashboard keeps a copy of the website as it was. You can preview any earlier version and restore it.
- You can download your content, your tours, your photos and the whole website at any time.
- To agree: automatic server backups, how often they run, how long they are kept and where.

## Booking integration

- Your bookings, availability, prices and payments stay in your existing Bokun account exactly as they are today.
- The website only links to, or displays, your Bokun booking pages. Each tour has one booking link that you paste in.
- If you add or change a product in Bokun, copy its link into the tour in the dashboard. Nothing else needs to change.
- No other payment system is involved.

## Administrator access

- The demonstration has no sign-in because it is a private preview.
- The finished dashboard would open with your own email address and password. You could add a second person, such as a staff member, with their own sign-in.
- To agree: who holds administrator access, how a forgotten password is reset, and that access for anyone else can be removed by you.

## Migration procedures

If you ever want to move the website to a different developer or host:

1. Download "Export My Website" from the dashboard. This contains the pages, design files, photos and your content.
2. Give the ZIP file to the new developer together with `downloads/DEVELOPER.md`.
3. They upload the files to the new host and connect the dashboard to its storage.
4. Point your domain to the new host.

Your booking system is not affected by any of this, because it is separate from the website.

## What this document does not promise

This is a description of how the demonstration works and how a finished site would normally be arranged. It is not a contract. Ownership of the files, hosting terms, costs, support and security responsibilities should be written into the agreement for the project.
