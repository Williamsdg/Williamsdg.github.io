# Ward's Tours: link audit and recommended redirects

Checked 24 December 2026. Nothing on the live website, domain, DNS or booking system was changed.

## What exists today

wardstours.com is a single WordPress page. Its sitemap lists three addresses.

| Current address | Status today | Recommended at launch |
|---|---|---|
| `/` | Working | Stays `/` |
| `/saved-items/` | Working, but an empty leftover template page | Redirect (301) to `/` |
| `/e-floating-buttons/floating-button/` | Working, but a plugin's internal page listed in the sitemap by mistake | Redirect (301) to `/` |
| `/#our services` | Section of the home page | New pages: `/tours/` and `/transfers/` |
| `/#reviews` | Section of the home page | `/reviews/` |
| `/#faqs` | Section of the home page | `/faq/` |
| `/#contact us`, `/#contact form` | Section of the home page | `/contact/` |
| `/feed/`, `/comments/feed/` | WordPress feeds | Redirect (301) to `/` |
| `/wp-json/*`, `/xmlrpc.php`, `/wp-admin/*`, `/wp-login.php` | WordPress system addresses | Return "gone" (410). Do not redirect |
| `/wp-content/uploads/*` | Photos and logo | Keep the files at the same addresses for six months, or redirect each to its new address, so image search results and old emails do not break |

Sections reached with `#` cannot be redirected by a server. A few lines of script on the new home page can send `/#reviews` and similar addresses to the right page.

## Addresses that return "page not found" today

Visitors and search engines commonly try these. Each should lead somewhere useful on the new site.

| Address | Today | Recommended |
|---|---|---|
| `/private-island-tours/`, `/barbados-private-island-tours/`, `/island-tours/`, `/tours/` | 404 | `/tours/` |
| `/transfers/`, `/airport-transfers/` | 404 | `/transfers/` |
| `/about/` | 404 | `/about/` |
| `/services/` | 404 | `/tours/` |
| `/reviews/` | 404 | `/reviews/` |
| `/faqs/` | 404 | `/faq/` |
| `/contact/` | 404 | `/contact/` |
| `/book-now/` | 404 | `/book/` |
| `/privacy-policy/` | 404 | A privacy page should be written before launch |

If the old link that led to a missing page is known exactly, add it to this table.

## Links on the current page that need attention

| Link | Finding |
|---|---|
| Two "Book Now" buttons use `shorturl.at/jv2Cr` and `shorturl.at/suvPJ` | These go through a third-party link shortener that showed a security check instead of the booking page during testing. Recommend linking straight to Bokun. The new site does this |
| Tripadvisor link in the reviews widget: `tripadvisor.com/com\|Attraction_Review-...-Ward_s_Tours_Ltd-...` | The address is malformed (it contains `com\|`). The footer link, which uses `Ward_s_Tours_Inc`, is the working one |
| Bokun "Private Taxi Service" listing shows `bookings@wardstransportandtours.com` | A different email domain from `reservations@wardstours.com`. Worth checking it is still monitored |
| Cruise port pickup wording differs between three Bokun listings ("desk number 1", "gate number 1", "gate #1") | Agree one wording. The new site uses "gate number 1, next to the Coconut Bar" |
| Airport pickup wording differs ("in the arrivals hall" and "outside the arrivals area") | Agree one wording. The new site uses "in the arrivals hall" |

## Booking links confirmed working

| Purpose | Address |
|---|---|
| Full service list | `https://widgets.bokun.io/online-sales/620c987d-85eb-4b4e-8cdb-feeb0d0c130e/product-list/96379` |
| Barbados Private Island Tours | `.../product-list/83508` |
| Private Airport Transfers | `.../product-list/96380` |
| Private Cruise Terminal Transfers | `.../product-list/96381` |
| Private Island Tours (category) | `.../product-list/96382` |
| Private Door to Door Service | `.../product-list/96383` |

No booking was started or completed during testing.
