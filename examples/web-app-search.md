# add search to the customers page

Domain: Web apps

## Asked

Nothing. The request left no decision worth asking about.

## Sent instead

**Original request:** add search to the customers page

**Goal:** Let users of the customers page quickly find a customer by typing part of their details.

**Search behaviour**
- Add a labelled search input above the customer list, with a clear button.
- Match partial text, ignoring letter case and leading or trailing spaces, against the customer's identifying fields such as name and email.
- Search all customers, not only the rows already loaded. If the list is paged on the server, filter in the query and reset to page 1.
- Update results as the user types, after a pause of about 300 ms. Never let an older response overwrite a newer one.

**States and fit**
- Keep the search term in the page address so reload and back restore it.
- Show loading and error states, and a no-results message that names the term and offers to clear it.
- Keep the existing list layout, sorting, filters and access rules. Search must only return customers the user can already see.

**Assumed, correct if wrong**
- A customers page with a list of customers already exists.
- Customers have at least a name and an email; match whichever identifying fields the list actually shows.

**Out of scope:** New filters or advanced search; Typo-tolerant or full-text ranked search; Highlighting matched text; Search on other pages.

**Done when**
- Typing part of a name in any letter case shows that customer, even if they were not on the first page.
- Clearing the search restores the full list.
- A term with no matches shows the no-results message.
- Reloading the page with a search active keeps the term and results.

Check any existing code first and stay consistent with what is there. Keep the change contained: whatever is not mentioned here should stay as it was. If something assumed above does not exist yet and the request cannot work without it, add the simplest version and say so. If a point would need a wider change than that, tell me instead of doing it.
