"""Count actual bookings from a private, normalized local CSV. Never upload the input."""
import csv
import sys
from collections import Counter

def summarize(rows):
    # One row per booking, with its current status at the time of export.
    seen = set()
    counts = Counter()
    for line, row in enumerate(rows, start=2):
        uid = row['booking_id'].strip()
        if not uid or uid in seen:
            raise ValueError(f'Row {line} needs a unique booking ID')
        seen.add(uid)
        if row['status'].strip().lower() not in {'accepted', 'confirmed'}:
            continue
        if row['utm_source'].strip().lower() != 'maheralghazawi.com':
            counts['unattributed or other source'] += 1
            continue
        campaign = row['utm_campaign'].strip()
        placement = row['utm_content'].strip()
        if campaign not in {'cv-screening', 'apollo-crm', 'whatsapp-odoo', 'portfolio'}:
            campaign = 'unknown'
        if placement not in {'ar-hero', 'ar-footer', 'en-hero', 'en-footer'}:
            placement = 'unknown'
        counts[f'website / {campaign} / {placement}'] += 1
    return counts

if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8-sig', newline='') as source:
        rows = csv.DictReader(source)
        required = {'booking_id', 'status', 'utm_source', 'utm_campaign', 'utm_content'}
        if not required.issubset(rows.fieldnames or []):
            sys.exit('Required columns: ' + ', '.join(sorted(required)))
        counts = summarize(rows)
    print('Confirmed website bookings:', sum(n for k,n in counts.items() if k.startswith('website /')))
    for key in sorted(counts):
        print(key, counts[key])
