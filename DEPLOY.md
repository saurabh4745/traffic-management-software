# Deployment (GCP)

Project: `itms-traffic-261208-22134` · Region: `asia-south1`

| Part | Service | URL |
|---|---|---|
| Frontend | Firebase Hosting | https://itms-traffic-261208-22134.web.app |
| Backend API | Cloud Run (`itms-api`) | https://itms-api-525134415268.asia-south1.run.app |
| Drone videos | Cloud Storage | `gs://itms-traffic-261208-22134-videos` |
| Secrets | Secret Manager | `MONGODB_URI`, `GEMINI_API_KEY`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `AUTHORITY_EMAIL` |
| Database | MongoDB Atlas | cluster `health`, db `trafficDB` |

## Redeploy backend
```bash
cd backend
gcloud run deploy itms-api --source . --project itms-traffic-261208-22134 --region asia-south1
```
(Env vars and secrets are kept from the previous revision.)

## Redeploy frontend
```bash
cd drone-traffic-system
VITE_API_URL=https://itms-api-525134415268.asia-south1.run.app \
VITE_VIDEO_BASE_URL=https://storage.googleapis.com/itms-traffic-261208-22134-videos \
npm run build
rm -rf dist/videos            # videos are served from the bucket, don't upload them
firebase deploy --only hosting
```

## Update a secret
```bash
printf '%s' 'NEW_VALUE' | gcloud secrets versions add GEMINI_API_KEY --data-file=- --project itms-traffic-261208-22134
gcloud run services update itms-api --region asia-south1 --project itms-traffic-261208-22134   # picks up :latest
```

## Notes
- Never put API keys in `VITE_*` variables or docs: they end up in the public JavaScript.
- Gemini is called only from the backend (`/api/reports/analyze-frame`, rate limited).
- Backend CORS origins come from the `CORS_ORIGINS` env var on Cloud Run.
