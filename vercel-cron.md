# Vercel cron (disabled)

To re-enable, add this to `vercel.json` under a `crons` key:

```json
"crons": [
  {
    "path": "/api/cron/update-matchup-winners",
    "schedule": "0 5 * * 1"
  }
]
```

Full `vercel.json` example:

```json
{
  "crons": [
    {
      "path": "/api/cron/update-matchup-winners",
      "schedule": "0 5 * * 1"
    }
  ]
}
```

Schedule: Mondays at 05:00 UTC.
