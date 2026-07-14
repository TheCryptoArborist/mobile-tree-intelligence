# TREE Audit Stamp Sui Plan

## Overview

TREE Audit Stamp is planned as a public proof layer for Mobile Tree Permit Tracker snapshots. The current site should remain a normal public civic information website. Users should never need a wallet to view permit records, maps, application pages, or integrity logs.

The future Sui integration should anchor a snapshot hash, not the permit data itself. The on-chain record should prove that a specific privacy-safe snapshot existed at a specific time.

## What Should Be Stored On-Chain

- `snapshot_hash`: SHA-256 hash of the normalized public snapshot JSON.
- `snapshot_date`: date represented by the snapshot.
- `record_count`: number of public permit/application records in the snapshot.
- `snapshot_uri`: optional public URI for a redacted public snapshot file.
- `stamped_by`: TREE audit wallet address.
- `created_at`: timestamp supplied by the stamping transaction or event.

## What Should Not Be Stored On-Chain

- Full permit records.
- Homeowner names.
- Applicant names.
- Contractor names.
- Full private-property addresses.
- Photos.
- Redacted fields.
- Admin-only notes.
- Internal review notes.
- Sensitive geolocation beyond the public/generalized location rules already used by the site.

## Suggested Contract Fields

- `id`
- `snapshot_hash`
- `snapshot_date`
- `record_count`
- `snapshot_uri`
- `stamped_by`
- `created_at`

## Suggested Functions

- `create_registry(admin_cap)`: create the TREE audit registry.
- `stamp_snapshot(registry, snapshot_hash, snapshot_date, record_count, snapshot_uri)`: add a new audit stamp.
- `update_snapshot_uri(registry, stamp_id, snapshot_uri)`: update an optional public snapshot URI if needed.
- `pause_stamping(admin_cap, registry)`: emergency pause for new stamps.
- `transfer_admin(admin_cap, new_admin)`: transfer control of the audit registry.

## Privacy Warnings

The Move contract must reject or avoid large arbitrary JSON payloads. The UI and server code should treat on-chain storage as permanent public publication. Only proof fields belong on-chain.

Private-property map points should remain generalized or block-level in the public site. Future on-chain stamping must not weaken that rule.

## Gas Considerations

Keep each stamp small. Store fixed fields and a compact hash string. Avoid storing arrays of application numbers or document lists on-chain. If a public snapshot URI is used, keep it short and point to the redacted public snapshot file rather than duplicating data.

## Explorer Link Strategy

After a successful Sui transaction, save:

- `blockchain_network`
- `blockchain_tx_hash`
- `blockchain_contract_address`
- `blockchain_explorer_url`
- `blockchain_timestamp`

The integrity log should link to the Sui explorer only after the transaction is confirmed.

## TREE Branding Guidelines

- Present TREE Audit Stamp as an integrity and transparency layer, not a replacement for official records.
- Do not token-gate public permit information.
- Do not require wallets for public users.
- Keep copy calm, civic, and non-official.
- Use TREE to describe the audit/proof layer only, not ownership or authority over City records.
