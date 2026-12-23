# R416 – Ticket Breakdown with start, end and total time

Replaces the "Ticket time" section of the Day End report and period exports: numbered tickets with status, each start – end · duration, a total when there are several parts, then "Tickets: N · Total time". Tickets without a timer show the logged time only. "Total Entries" stays last.

## Status
Done. Tested: r411, r181 (fake cloud). Not tested on a real iPhone or the real cloud.

Fix: the report drawn at app start had no Ticket Breakdown until something changed; it is now redrawn once the ticket code has loaded (test r416b).
