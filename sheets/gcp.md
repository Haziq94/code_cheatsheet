---
id: gcp
order: 16
color: "#188038"
ink: "#ffffff"
name: Google Cloud
version: gcloud CLI
lang: bash
file: gcloud.sh
aliases: gcp gcloud google
---

## Get started

### Sign in
Lines that end in `\` continue on the next line in Bash. In PowerShell, join them into one line.
<!-- tags: login authenticate credentials application default adc whoami logout | task: cloud-login -->
```bash
gcloud auth login
gcloud auth application-default login    # so code on this computer can sign in too

gcloud auth list                         # which account am I using?
gcloud auth revoke
```

### Create or choose a project
Project IDs are shared by everyone on Google Cloud. Most services need billing turned on.
<!-- tags: account switch default region config billing configurations | task: cloud-project -->
```bash
gcloud projects create «my-app-123» --name "«My app»"
gcloud projects list
gcloud config set project «my-app-123»
gcloud config set run/region «europe-west2»

gcloud billing accounts list
gcloud billing projects link «my-app-123» --billing-account «0X0X0X-0X0X0X-0X0X0X»

# keep a set of defaults for each project
gcloud config configurations create «work»
gcloud config configurations activate «work»
```

### Turn on a service
Each service is off in a new project. Turn it on once.
<!-- tags: enable api services list run storage -->
```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com \
  artifactregistry.googleapis.com «secretmanager».googleapis.com

gcloud services list --enabled
```

### Choose what a command prints
<!-- tags: output json table text format filter value variable -->
```bash
gcloud run services list --format json
gcloud projects list --format "table(projectId, name)"

# only the running servers, with two fields each
gcloud compute instances list --filter "status=RUNNING" \
  --format "value(name, zone)"

PROJECT=$(gcloud config get-value project)    # save one value
```

### Find the right command
<!-- tags: help docs options search interactive update components -->
```bash
gcloud help
gcloud run deploy --help
gcloud help -- «sign url»        # search the help
gcloud cheat-sheet

gcloud components update
```

## Files (Cloud Storage)

### Create a bucket
Bucket names are shared by everyone on Google Cloud, so pick an unusual one.
<!-- tags: storage make list versioning private public access -->
```bash
gcloud storage buckets create gs://«my-bucket» --location «europe-west2» \
  --uniform-bucket-level-access --public-access-prevention

gcloud storage ls
gcloud storage ls --recursive gs://«my-bucket»

# keep old versions of changed files
gcloud storage buckets update gs://«my-bucket» --versioning
```

### Upload and download files
<!-- tags: storage copy sync folder rsync cp rm gsutil | task: cloud-upload -->
```bash
gcloud storage cp «photo.jpg» gs://«my-bucket»/images/
gcloud storage cp gs://«my-bucket»/images/«photo.jpg» .
gcloud storage cp --recursive «dist» gs://«my-bucket»
gcloud storage rm gs://«my-bucket»/images/«photo.jpg»

# copy only what changed, and delete what is gone
gcloud storage rsync «dist» gs://«my-bucket» --recursive \
  --delete-unmatched-destination-objects --dry-run    # look first, then remove --dry-run
```

### Share a private file
The link is signed as a service account that can read the file. You need the Service Account Token Creator role on it.
<!-- tags: storage signed url temporary link expire download | task: cloud-share -->
```bash
gcloud storage sign-url gs://«my-bucket»/«report.pdf» --duration 1h \
  --impersonate-service-account «app»@«my-app-123».iam.gserviceaccount.com
```

### Store files from code
It uses `gcloud auth application-default login` on your computer, and the app's own identity in Google Cloud.
<!-- tags: storage sdk javascript node upload download -->
```js
import { Storage } from "@google-cloud/storage";

const bucket = new Storage().bucket("«my-bucket»");

await bucket.upload("«report.pdf»", {
  destination: "reports/«report.pdf»",
  metadata: { contentType: "application/pdf" },
});
await bucket.file("reports/«report.pdf»").download({ destination: "copy.pdf" });

const [files] = await bucket.getFiles({ prefix: "reports/" });
console.log(files.map((file) => file.name));
```

### Let a website upload to a bucket
Browsers need this rule before a page can use an upload link from another address.
<!-- tags: storage cors browser origin fetch put -->
```bash
cat > cors.json <<'EOF'
[{
  "origin": ["«https://example.com»"],
  "method": ["GET", "PUT"],
  "responseHeader": ["Content-Type"],
  "maxAgeSeconds": 3600
}]
EOF
gcloud storage buckets update gs://«my-bucket» --cors-file cors.json
```

## Functions and containers (Cloud Run)

### Write a function
<!-- tags: cloud run functions http serverless api javascript node | task: cloud-function -->
```js
// index.js, after: npm install @google-cloud/functions-framework
const functions = require("@google-cloud/functions-framework");

functions.http("«hello»", (req, res) => {
  const name = req.query.name ?? "«World»";
  console.log("Called with", name);    // goes to Cloud Logging

  res.json({ message: `Hello, ${name}!` });
});

// try it on your computer: npx functions-framework --target=«hello»
```

### Deploy a function
Leave out `--allow-unauthenticated` to keep it private.
<!-- tags: cloud run functions create update publish source serverless | task: cloud-deploy-function -->
```bash
gcloud run deploy «hello» --source . --function «hello» \
  --base-image nodejs24 --region «europe-west2» --allow-unauthenticated

curl "$(gcloud run services describe «hello» --region «europe-west2» \
  --format 'value(status.url)')?name=Ada"
```

### Deploy the app in this folder
Google builds it for you, with or without a `Dockerfile`. The app must listen on the `PORT` variable.
<!-- tags: cloud run source build web service website -->
```bash
gcloud run deploy «my-app» --source . --region «europe-west2» --allow-unauthenticated
```

### Push an image
Google builds the image for you, so you do not need Docker.
<!-- tags: docker artifact registry build tag cloud build | task: cloud-image -->
```bash
REPO=«europe-west2»-docker.pkg.dev/«my-app-123»/«apps»

gcloud artifacts repositories create «apps» --repository-format docker \
  --location «europe-west2»
gcloud builds submit --tag $REPO/«my-app»:«v1»

# or build and push it yourself
gcloud auth configure-docker «europe-west2»-docker.pkg.dev
docker build --platform linux/amd64 -t $REPO/«my-app»:«v1» .
docker push $REPO/«my-app»:«v1»
```

### Run a container
<!-- tags: docker cloud run deploy web service scale zero | task: cloud-container -->
```bash
gcloud run deploy «my-app» --region «europe-west2» \
  --image «europe-west2»-docker.pkg.dev/«my-app-123»/«apps»/«my-app»:«v1» \
  --port «3000» --memory 512Mi --min-instances 0 --max-instances 5 \
  --allow-unauthenticated
```

### Set environment variables
`--set-env-vars` replaces the whole list, and `--update-env-vars` keeps the others.
<!-- tags: cloud run config settings env secret | task: cloud-config -->
```bash
gcloud run services update «my-app» --region «europe-west2» \
  --update-env-vars STAGE=«production»,LOG_LEVEL=«info»

gcloud run services update «my-app» --region «europe-west2» \
  --remove-env-vars LOG_LEVEL
```

### Go back to the last version
<!-- tags: cloud run revision traffic rollback undo canary split release -->
```bash
gcloud run revisions list --service «my-app» --region «europe-west2»
gcloud run services update-traffic «my-app» --region «europe-west2» \
  --to-revisions «my-app-00041-abc»=100

# try a new version without sending people to it
gcloud run deploy «my-app» --source . --region «europe-west2» --no-traffic --tag next
gcloud run services update-traffic «my-app» --region «europe-west2» --to-latest
```

### Run code on a schedule
The times are minute, hour, day, month, weekday. The service account needs the Cloud Run Invoker role.
<!-- tags: cron timer scheduler nightly every job http | task: cloud-schedule -->
```bash
gcloud scheduler jobs create http «nightly» --location «europe-west2» \
  --schedule "0 2 * * *" --time-zone "«Europe/London»" \
  --uri "«https://my-app-abc.a.run.app/cleanup»" --http-method POST \
  --oidc-service-account-email «app»@«my-app-123».iam.gserviceaccount.com

gcloud scheduler jobs run «nightly» --location «europe-west2»    # run it now
```

### Run a job until it finishes
For work that is not a web app, such as a report or a migration.
<!-- tags: cloud run jobs batch task script execute -->
```bash
gcloud run jobs deploy «report» --source . --region «europe-west2» \
  --tasks 1 --max-retries 3 --task-timeout 30m

gcloud run jobs execute «report» --region «europe-west2» --wait
```

## Servers (Compute Engine)

### Create a server
<!-- tags: vm virtual machine instance linux debian e2 | task: cloud-vm -->
```bash
gcloud compute instances create «web» --zone «europe-west2-a» \
  --machine-type «e2-micro» --tags web \
  --image-family debian-13 --image-project debian-cloud
```

### Connect to a server
It makes the SSH key for you.
<!-- tags: ssh vm terminal shell copy scp iap tunnel port forward -->
```bash
gcloud compute ssh «web» --zone «europe-west2-a»
gcloud compute ssh «web» --zone «europe-west2-a» --command "«df -h»"
gcloud compute scp «app.zip» «web»:~ --zone «europe-west2-a»

# a server without a public address
gcloud compute ssh «web» --zone «europe-west2-a» --tunnel-through-iap
```

### Stop and delete servers
A stopped server still costs money for its disk.
<!-- tags: vm instances start reset list cost -->
```bash
gcloud compute instances list
gcloud compute instances stop «web» --zone «europe-west2-a»
gcloud compute instances start «web» --zone «europe-west2-a»
gcloud compute instances delete «web» --zone «europe-west2-a»
```

### Open a port
The rule applies to servers with this tag. `0.0.0.0/0` means everyone, so use it for web traffic only.
<!-- tags: vm firewall inbound allow ip network rule -->
```bash
gcloud compute firewall-rules create allow-web \
  --allow tcp:80,tcp:443 --target-tags web --source-ranges 0.0.0.0/0

# for one address only
gcloud compute firewall-rules create allow-me \
  --allow tcp:22 --target-tags web --source-ranges «203.0.113.7»/32
```

## Databases

### Create a SQL database
<!-- tags: cloud sql postgres postgresql mysql relational connect | task: cloud-sql -->
```bash
gcloud sql instances create «my-db» --database-version POSTGRES_17 \
  --edition ENTERPRISE --tier db-f1-micro --region «europe-west2»

gcloud sql databases create «app» --instance «my-db»
gcloud sql users set-password postgres --instance «my-db» --prompt-for-password

gcloud sql connect «my-db» --user postgres --database «app»
```

### Store and find documents
Create the database once with `gcloud firestore databases create --location europe-west2`.
<!-- tags: firestore nosql document javascript node add query where | task: cloud-nosql -->
```js
import { FieldValue, Firestore } from "@google-cloud/firestore";

const notes = new Firestore().collection("«notes»");

const added = await notes.add({
  userId: "«ada»",
  text: "Buy milk",
  createdAt: FieldValue.serverTimestamp(),
});
await added.update({ done: true });

// this query needs an index: the first error has a link that creates it
const found = await notes
  .where("userId", "==", "«ada»")
  .orderBy("createdAt", "desc")
  .limit(10)
  .get();
for (const doc of found.docs) console.log(doc.id, doc.data().text);
```

### Query large tables
You pay for the data a query reads, so choose columns instead of `*`. `--dry_run` shows how much that is.
<!-- tags: bigquery bq sql analytics csv load import public dataset -->
```bash
bq --location=«EU» mk --dataset «shop»
bq load --autodetect --source_format=CSV «shop».«orders» «orders.csv»

SQL='SELECT country, SUM(total) AS sales
FROM «shop».«orders»
GROUP BY country
ORDER BY sales DESC'

bq query --use_legacy_sql=false --dry_run "$SQL"
bq --format=csv query --use_legacy_sql=false "$SQL"
```

## Secrets and messages

### Keep a secret
Typing a secret in a command leaves it in your shell history, so read it from a file.
<!-- tags: secret manager password api key token store version | task: cloud-secret -->
```bash
gcloud secrets create «api-key» --data-file «key.txt»
gcloud secrets versions add «api-key» --data-file «key.txt»    # change it

gcloud secrets versions access latest --secret «api-key»
```

### Use a secret in an app
The app reads `API_KEY` like any other environment variable.
<!-- tags: secret manager cloud run env variable access role -->
```bash
gcloud secrets add-iam-policy-binding «api-key» \
  --member serviceAccount:«app»@«my-app-123».iam.gserviceaccount.com \
  --role roles/secretmanager.secretAccessor

gcloud run services update «my-app» --region «europe-west2» \
  --update-secrets API_KEY=«api-key»:latest
```

### Send work to a queue
Pub/Sub sends each message to every subscription.
<!-- tags: pubsub pub sub topic subscription message background worker publish pull | task: cloud-queue -->
```bash
gcloud pubsub topics create «jobs»
gcloud pubsub subscriptions create «jobs-worker» --topic «jobs» --ack-deadline 60

gcloud pubsub topics publish «jobs» --message '{ "orderId": 42 }'
gcloud pubsub subscriptions pull «jobs-worker» --auto-ack --limit 10

# or send each message to a web address
gcloud pubsub subscriptions create «jobs-push» --topic «jobs» \
  --push-endpoint "«https://my-app-abc.a.run.app/jobs»"
```

### Send and receive messages in code
<!-- tags: pubsub pub sub javascript node publish listen worker ack -->
```js
import { PubSub } from "@google-cloud/pubsub";

const pubsub = new PubSub();

await pubsub.topic("«jobs»").publishMessage({ json: { orderId: 42 } });

const subscription = pubsub.subscription("«jobs-worker»");
subscription.on("message", (message) => {
  console.log("Got", JSON.parse(message.data.toString()));
  message.ack();    // or it comes back
});
subscription.on("error", console.error);
```

## Access

### Give an app access
The app gets its own identity, so there is no key to store.
<!-- tags: iam service account role permission binding least privilege | task: cloud-access -->
```bash
APP=«app»@«my-app-123».iam.gserviceaccount.com

gcloud iam service-accounts create «app» --display-name "«My app»"

gcloud storage buckets add-iam-policy-binding gs://«my-bucket» \
  --member serviceAccount:$APP --role «roles/storage.objectViewer»
gcloud projects add-iam-policy-binding «my-app-123» \
  --member serviceAccount:$APP --role «roles/datastore.user» --condition None

gcloud run services update «my-app» --region «europe-west2» --service-account $APP
```

### Deploy from GitHub Actions
GitHub signs in with a short-lived token, so there is no key to store.
<!-- tags: ci cd workflow oidc workload identity federation pipeline cloud run | task: cloud-ci -->
```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  id-token: write
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: google-github-actions/auth@v3
        with:
          workload_identity_provider: projects/«123456789»/locations/global/workloadIdentityPools/github/providers/github
          service_account: «deployer»@«my-app-123».iam.gserviceaccount.com
      - uses: google-github-actions/deploy-cloudrun@v3
        with:
          service: «my-app»
          region: «europe-west2»
          source: .
```

### Let GitHub sign in to Google Cloud
Do this once. The condition limits it to your own repositories.
<!-- tags: oidc workload identity pool provider federation github actions service account -->
```bash
gcloud iam workload-identity-pools create github --location global

gcloud iam workload-identity-pools providers create-oidc github \
  --location global --workload-identity-pool github \
  --issuer-uri https://token.actions.githubusercontent.com \
  --attribute-mapping "google.subject=assertion.sub,attribute.repository=assertion.repository" \
  --attribute-condition "assertion.repository_owner == '«owner»'"

POOL=projects/«123456789»/locations/global/workloadIdentityPools/github
gcloud iam service-accounts add-iam-policy-binding \
  «deployer»@«my-app-123».iam.gserviceaccount.com \
  --role roles/iam.workloadIdentityUser \
  --member "principalSet://iam.googleapis.com/$POOL/attribute.repository/«owner»/«name»"
```

## Run and watch

### Describe resources in a file
Run `terraform init` once, then `terraform plan` to look and `terraform apply` to change things.
<!-- tags: terraform infrastructure as code hcl bucket cloud run | task: cloud-iac -->
```hcl
# main.tf
terraform {
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.0"
    }
  }
}

provider "google" {
  project = "«my-app-123»"
  region  = "«europe-west2»"
}

resource "google_storage_bucket" "files" {
  name                        = "«my-bucket»"
  location                    = "«europe-west2»"
  uniform_bucket_level_access = true
}

resource "google_cloud_run_v2_service" "app" {
  name     = "«my-app»"
  location = "«europe-west2»"
  template {
    containers {
      image = "us-docker.pkg.dev/cloudrun/container/hello"
    }
  }
}

output "url" {
  value = google_cloud_run_v2_service.app.uri
}
```

### Read logs
<!-- tags: cloud logging run tail follow live search error severity | task: cloud-logs -->
```bash
gcloud run services logs read «my-app» --region «europe-west2» --limit 50
gcloud beta run services logs tail «my-app» --region «europe-west2»

# errors from everything in the project, for the last day
gcloud logging read "severity>=ERROR" --freshness 1d --limit 20 \
  --format "table(timestamp, resource.labels.service_name, textPayload)"
```

### Get a cost warning
This emails the billing administrators at 50% and 80% of the budget. It does not stop anything.
<!-- tags: budget billing money alert price spend limit | task: cloud-budget -->
```bash
gcloud billing budgets create --billing-account «0X0X0X-0X0X0X-0X0X0X» \
  --display-name "«Monthly»" --budget-amount «20USD» \
  --threshold-rule percent=0.5 --threshold-rule percent=0.8
```

### Call an AI model
Turn on `aiplatform.googleapis.com` first. The model names are in the Model Garden page.
<!-- tags: gemini vertex agent platform llm chat generate prompt javascript | task: cloud-ai -->
```js
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  enterprise: true,    // Google Cloud, instead of a Gemini API key
  project: "«my-app-123»",
  location: "global",
});

const response = await ai.models.generateContent({
  model: "«model-name»",
  contents: "«What is a container?»",
  config: { systemInstruction: "Answer in one sentence." },
});
console.log(response.text);
```

### Delete everything you made
You have 30 days to change your mind with `gcloud projects undelete`.
<!-- tags: clean up remove destroy project cost stop paying | task: cloud-delete -->
```bash
gcloud projects delete «my-app-123»

# or only some of it
gcloud run services delete «my-app» --region «europe-west2»
gcloud storage rm --recursive gs://«my-bucket»      # the bucket and its files
gcloud sql instances delete «my-db»
```
