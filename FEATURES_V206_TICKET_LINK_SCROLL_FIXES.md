# R206 - ticket link box, scroll fixes, HR top, Deals list overlap

## Done
- Tickets Attended (Day End hour entry and Quick Add, phone and desktop): new box "Ticket HubSpot link" directly under "HubSpot deal link". Paste works like the deal link box. Stored on the entry as `tlink`; kept when editing. Cleaned like the deal link (only a link is kept). Reports unchanged.
- Tickets section on phone and desktop: could not scroll (old board class `dl-board` locked the page). Removed for tickets (`script-12-tickets.js`). Deals scroll forced on in phone CSS as well.
- HR & Time on phone: page starts below the phone's top safe area (`#hrOv` padding in `style-58-r205-layout.css`).
- Desktop Deals list: Reach column widened (buttons ran into the HubSpot column), table min width 1150px.

## Status
- Tested in Chromium (phone 390, desktop 1366): box position, saving `tlink`, tickets scroll (scrollTop moves), Deals list columns, HR top with a simulated 47px safe area. r191, r194, r181 pass.
- Not tested on a real iPhone (the safe-area value and Deals touch scrolling are unverified there). Not tested against the real cloud.
- The ticket link box has no "open link" arrow button (the deal link box does).
