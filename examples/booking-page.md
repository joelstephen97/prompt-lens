# make a page where customers can book a time

Domain: Web apps

## Asked

| Question | Answer in bold |
|---|---|
| Software development > Web apps: how far should this go? To change the area, type its name. | Quick: small, with the usual mistakes avoided<br>**Solid: cover what an expert would insist on**<br>As typed |
| How should bookings be handled? | **Own booking page, saved by us (recommended)**<br>Embed a booking service<br>Request a time, I confirm |

## Sent instead

**Original request:** make a page where customers can book a time

**Get these right**
- Prevent double booking on the server: enforce no overlap atomically, with a database constraint or transaction, and offer another time when a slot was just taken.
- Store times in UTC with the business's IANA time zone, show that zone on the page, and generate slots correctly across daylight-saving changes.
- Compute offered slots from opening hours, appointment length and existing bookings, excluding past times; revalidate on submit. Mark placeholder hours and length as editable assumptions.
- Never claim a booking or confirmation email that did not happen: save bookings persistently, and show success only after the server confirms.
- Keep other customers' details out of availability responses, and rate-limit booking submissions so bots cannot fill the calendar.
- Make slot picking work by keyboard and on a 360 px phone: real buttons, labelled fields, and entries kept after an error.

**Decided by me**
- Bookings: Own booking page, saved by us. Build the slot picker and form with server-side storage of bookings and no double booking.

**Assumed, correct if wrong**
- One business, one bookable calendar: only one customer can hold a given time, with no choice of staff or rooms.
- Customers book without creating an account, and no payment is taken.

The decisions above are settled, so don't ask about them again. Build the smallest thing that does this well. Handle the points above inside it, and add nothing else: no extra features, options, files or tests. If something exists already, fit into it and leave the rest as it was. Tell me in a line or two what you left out.
