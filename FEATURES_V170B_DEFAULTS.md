# R170b - the owner's set-up becomes the default for every new sign-up

## Problem
A new account got every Quick Add row switched on (Recent, Call outcome with 6 buttons, Contact with 6 buttons) - many repeated lines and columns.

## Plan (read from the owner's live settings)
Quick Add (`hub_qa_cfg_v1`): Recent off, Quick notes on, Templates off, Call outcome off (all 6 outcomes off), Contact off (all 6 contact buttons kept on for when the row is turned on), compact on, icons style, labels on, max 2 outcomes, suggestions as chips, last-used rows, typing preview near.
Features (`hub_feat_v1`): Call outcome tile on deals off; everything else on.
Tab order (`hub_order_v1`): Deals, Lost, Tickets, Dashboard, Day End, Deals board, Tasks, Analytics (then newer sections).
Dashboard (`dash_v1`): the Churn tile hidden.
Only accounts with nothing saved are affected: anything already saved (including every setting the owner changed) wins. "Reset" in Settings > Quick Add now returns to these defaults.

## Status
- Done: all four defaults above (`hub/script-69-settings.js`, `script-15-header.js`, `script-20-dash-builder.js`).
- Tested (`r170b.test`): a fresh account has the same Quick Add settings, the same hidden-row CSS, the same tab order and the same feature switches as an account holding the owner's saved values; saved settings are not overridden; no page errors. r170, r169, r154, r155 still pass.
- Not done / not tested: not checked against a real new sign-up on the real cloud or on a real iPhone. Other Settings (days off, goals, palette, density, rocket, privacy) were left at their app defaults: the owner's values there are the app defaults already or are personal targets (goals 50 / 5).
