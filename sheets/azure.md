---
id: azure
order: 15
color: "#0067B8"
ink: "#ffffff"
name: Azure
version: Azure CLI 2.80+
lang: bash
file: azure.sh
aliases: azure az microsoft
---

## Get started

### Sign in
Lines that end in `\` continue on the next line in Bash. In PowerShell, join them into one line.
<!-- tags: login authenticate credentials device code whoami logout entra | task: cloud-login -->
```bash
az login
az login --use-device-code      # when there is no browser here

az account show                 # which subscription am I using?
az logout
```

### Choose a subscription and region
<!-- tags: account switch default config location project | task: cloud-project -->
```bash
az account list --output table
az account set --subscription "«My subscription»"

# stop repeating these in every command
az config set defaults.location=«uksouth» defaults.group=«my-app-rg»
az account list-locations --query "[].name" --output tsv
```

### Create a resource group
Everything in Azure lives in a group. Delete the group and you delete what is in it.
<!-- tags: rg folder container create list resources -->
```bash
az group create --name «my-app-rg» --location «uksouth»
az group list --output table
az resource list --resource-group «my-app-rg» --output table
```

### Choose what a command prints
<!-- tags: output json table tsv query filter jmespath variable -->
```bash
az vm list --output table
az vm list --query "[].name" --output tsv

# only the running servers, with two fields each
az vm list --show-details --output table \
  --query "[?powerState=='VM running'].{Name:name, Size:hardwareProfile.vmSize}"

ID=$(az group show --name «my-app-rg» --query id --output tsv)    # save one value
```

### Find the right command
<!-- tags: help docs options examples version upgrade extension -->
```bash
az --help
az storage --help
az storage account create --help    # options, with examples at the end

az version
az upgrade
```

## Files (Blob Storage)

### Create a storage account
Account names use 3 to 24 lowercase letters and numbers, and are shared by everyone on Azure.
<!-- tags: blob container storage bucket role access data contributor -->
```bash
az storage account create --name «mystorage123» --resource-group «my-app-rg» \
  --sku Standard_LRS --allow-blob-public-access false

# owning the account does not let you read files, so add yourself
az role assignment create --role "Storage Blob Data Contributor" \
  --assignee "$(az ad signed-in-user show --query id --output tsv)" \
  --scope "$(az storage account show --name «mystorage123» --query id --output tsv)"

az storage container create --name «files» --account-name «mystorage123» --auth-mode login
```

### Upload and download files
`--auth-mode login` uses your own sign-in instead of a key.
<!-- tags: blob copy sync folder batch storage delete list | task: cloud-upload -->
```bash
export AZURE_STORAGE_ACCOUNT=«mystorage123» AZURE_STORAGE_AUTH_MODE=login

az storage blob upload --container-name «files» --file «photo.jpg» --name images/«photo.jpg»
az storage blob download --container-name «files» --name images/«photo.jpg» --file copy.jpg
az storage blob list --container-name «files» --output table
az storage blob delete --container-name «files» --name images/«photo.jpg»

# a whole folder
az storage blob upload-batch --source «dist» --destination «files» --overwrite
mkdir backup
az storage blob download-batch --source «files» --destination backup
```

### Share a private file
The longest you can ask for this way is 7 days.
<!-- tags: blob sas signed url temporary link expire download | task: cloud-share -->
```bash
az storage blob generate-sas --account-name «mystorage123» \
  --container-name «files» --name «report.pdf» \
  --permissions r --expiry «2027-01-31T18:00Z» \
  --auth-mode login --as-user --full-uri --output tsv
```

### Store files from code
`DefaultAzureCredential` uses your `az login` on your computer, and the app's own identity in Azure.
<!-- tags: blob sdk javascript node upload download identity -->
```js
import { DefaultAzureCredential } from "@azure/identity";
import { BlobServiceClient } from "@azure/storage-blob";

const service = new BlobServiceClient(
  "https://«mystorage123».blob.core.windows.net",
  new DefaultAzureCredential(),
);
const file = service.getContainerClient("«files»").getBlockBlobClient("«report.pdf»");

await file.uploadFile("«report.pdf»", {
  blobHTTPHeaders: { blobContentType: "application/pdf" },
});
await file.downloadToFile("copy.pdf");
```

## Web apps

### Deploy a web app
Run it in the project folder. Run it again after a change.
<!-- tags: app service webapp up node python publish site hosting -->
```bash
az webapp list-runtimes --os-type linux

az webapp up --name «my-app-123» --resource-group «my-app-rg» \
  --runtime "«NODE:24-lts»" --sku «B1»
az webapp browse --name «my-app-123» --resource-group «my-app-rg»
```

### Set environment variables
The app restarts when you change one.
<!-- tags: app settings config env web function container | task: cloud-config -->
```bash
az webapp config appsettings set --name «my-app» --resource-group «my-app-rg» \
  --settings STAGE=«production» LOG_LEVEL=«info»

az functionapp config appsettings set --name «my-app» --resource-group «my-app-rg» \
  --settings STAGE=«production»

az containerapp update --name «my-app» --resource-group «my-app-rg» \
  --set-env-vars STAGE=«production»
```

### Host a static site
Good for a React or plain HTML build. The first command makes the site, the last one uploads it.
<!-- tags: static web apps swa react vite html spa free -->
```bash
az staticwebapp create --name «my-site» --resource-group «my-app-rg» \
  --location «westeurope» --sku Free

TOKEN=$(az staticwebapp secrets list --name «my-site» --resource-group «my-app-rg» \
  --query properties.apiKey --output tsv)
npx @azure/static-web-apps-cli deploy «dist» --deployment-token "$TOKEN" --env production
```

### Go back to the last version
Deploy to a slot, try it there, then swap. Swap again to go back. Needs the Standard plan or higher.
<!-- tags: slot staging swap rollback undo app service release -->
```bash
az webapp deployment slot create --name «my-app» --resource-group «my-app-rg» --slot staging
az webapp deploy --name «my-app» --resource-group «my-app-rg» --slot staging \
  --src-path «app.zip» --type zip

az webapp deployment slot swap --name «my-app» --resource-group «my-app-rg» \
  --slot staging --target-slot production
```

## Functions

### Write a function
<!-- tags: http trigger serverless api javascript node | task: cloud-function -->
```js
// src/functions/«hello».js
const { app } = require("@azure/functions");

app.http("«hello»", {
  methods: ["GET", "POST"],
  authLevel: "anonymous",    // "function" asks for a key
  handler: async (request, context) => {
    const name = request.query.get("name") ?? "«World»";
    context.log("Called with", name);

    return { jsonBody: { message: `Hello, ${name}!` } };
  },
});
```

### Deploy a function
Needs the Azure Functions Core Tools for the `func` commands.
<!-- tags: functionapp create publish flex consumption serverless start local | task: cloud-deploy-function -->
```bash
func init «my-functions» --worker-runtime node --language javascript
cd «my-functions»
func new --name «hello» --template "HTTP trigger"
func start                      # try it on your computer

az functionapp create --name «my-functions-123» --resource-group «my-app-rg» \
  --storage-account «mystorage123» --flexconsumption-location «uksouth» \
  --runtime node --runtime-version 24

func azure functionapp publish «my-functions-123»
```

### Run a function on a schedule
The times are second, minute, hour, day, month, weekday, in UTC.
<!-- tags: cron timer trigger nightly every job | task: cloud-schedule -->
```js
const { app } = require("@azure/functions");

app.timer("«nightly»", {
  schedule: "0 0 2 * * *",    // 02:00 every day
  handler: async (timer, context) => {
    if (timer.isPastDue) context.log("Running late");
    context.log("«Cleaning up»");
  },
});
```

### Run code when a file arrives
The storage account also needs an Event Grid subscription that points at the function.
<!-- tags: blob trigger upload event storage queue output -->
```js
const { app, output } = require("@azure/functions");

const jobs = output.storageQueue({
  queueName: "«jobs»",
  connection: "AzureWebJobsStorage",
});

app.storageBlob("«onUpload»", {
  path: "«files»/{name}",
  connection: "AzureWebJobsStorage",
  source: "EventGrid",
  return: jobs,
  handler: async (blob, context) => {
    context.log(`${context.triggerMetadata.name} has ${blob.length} bytes`);
    return { file: context.triggerMetadata.name };    // goes to the queue
  },
});
```

## Containers

### Push an image
Azure builds the image for you, so you do not need Docker.
<!-- tags: docker acr registry build tag | task: cloud-image -->
```bash
az acr create --name «myregistry123» --resource-group «my-app-rg» --sku Basic
az acr build --registry «myregistry123» --image «my-app»:«v1» .

# or build and push it yourself
az acr login --name «myregistry123»
docker build -t «myregistry123».azurecr.io/«my-app»:«v1» .
docker push «myregistry123».azurecr.io/«my-app»:«v1»
```

### Run a container
It makes the registry and environment for you, builds the folder and prints the web address.
<!-- tags: docker container apps aca deploy web service source | task: cloud-container -->
```bash
# from the code in this folder
az containerapp up --name «my-app» --resource-group «my-app-rg» \
  --source . --ingress external --target-port «3000»

# from an image that exists
az containerapp up --name «my-app» --resource-group «my-app-rg» \
  --image «myregistry123».azurecr.io/«my-app»:«v1» --ingress external --target-port «3000»
```

### Scale and update a container
<!-- tags: container apps replicas revision restart shell exec zero -->
```bash
az containerapp update --name «my-app» --resource-group «my-app-rg» \
  --image «myregistry123».azurecr.io/«my-app»:«v2» \
  --min-replicas 0 --max-replicas 5      # 0 means it can sleep when idle

az containerapp revision list --name «my-app» --resource-group «my-app-rg» --output table
az containerapp exec --name «my-app» --resource-group «my-app-rg» --command sh
```

### Run a container on a schedule
<!-- tags: container apps job cron batch nightly start -->
```bash
az containerapp job create --name «nightly» --resource-group «my-app-rg» \
  --environment «my-env» --image «myregistry123».azurecr.io/«my-job»:«v1» \
  --trigger-type Schedule --cron-expression "0 2 * * *" \
  --replica-timeout 1800 --cpu 0.5 --memory 1Gi

az containerapp job start --name «nightly» --resource-group «my-app-rg»    # run it now
```

## Servers

### Create a server
<!-- tags: vm virtual machine linux ubuntu ssh key size | task: cloud-vm -->
```bash
az vm create --name «web» --resource-group «my-app-rg» \
  --image Ubuntu2404 --size «Standard_B1s» \
  --admin-username azureuser --generate-ssh-keys

ssh azureuser@"$(az vm show --show-details --name «web» --resource-group «my-app-rg» \
  --query publicIps --output tsv)"
```

### Run a command on a server
This works without SSH.
<!-- tags: vm script shell remote execute -->
```bash
az vm run-command invoke --name «web» --resource-group «my-app-rg» \
  --command-id RunShellScript --scripts "«df -h»" \
  --query "value[0].message" --output tsv
```

### Stop and delete servers
`stop` alone keeps charging you. `deallocate` stops the charge for the server, but not its disk.
<!-- tags: vm start deallocate resize auto shutdown cost -->
```bash
az vm deallocate --name «web» --resource-group «my-app-rg»
az vm start --name «web» --resource-group «my-app-rg»
az vm auto-shutdown --name «web» --resource-group «my-app-rg» --time «1900»    # UTC
az vm delete --name «web» --resource-group «my-app-rg» --yes
```

### Open a port
<!-- tags: vm firewall network security group nsg inbound allow ip -->
```bash
az vm open-port --name «web» --resource-group «my-app-rg» --port 443

# for one address only
az network nsg rule create --nsg-name «web»NSG --resource-group «my-app-rg» \
  --name allow-me --priority 300 --access Allow --protocol Tcp \
  --source-address-prefixes «203.0.113.7» --destination-port-ranges 22
```

## Databases

### Create a SQL database
Leave out the password and Azure makes one. It is shown once, in the output.
<!-- tags: postgres postgresql flexible server relational connect firewall | task: cloud-sql -->
```bash
az postgres flexible-server create --name «my-db-123» --resource-group «my-app-rg» \
  --tier Burstable --sku-name Standard_B1ms --storage-size 32 \
  --admin-user «appadmin» --public-access «203.0.113.7»

az postgres flexible-server db create --server-name «my-db-123» \
  --resource-group «my-app-rg» --name «app»

psql "host=«my-db-123».postgres.database.azure.com dbname=«app» user=«appadmin» sslmode=require"
```

### Create a table without a schema
<!-- tags: cosmos db nosql document create container partition key serverless -->
```bash
az cosmosdb create --name «my-cosmos-123» --resource-group «my-app-rg» \
  --capabilities EnableServerless
az cosmosdb sql database create --account-name «my-cosmos-123» \
  --resource-group «my-app-rg» --name «app»
az cosmosdb sql container create --account-name «my-cosmos-123» \
  --resource-group «my-app-rg» --database-name «app» \
  --name «notes» --partition-key-path /userId

# let yourself read and write the data
az cosmosdb sql role assignment create --account-name «my-cosmos-123» \
  --resource-group «my-app-rg» --scope "/" \
  --role-definition-name "Cosmos DB Built-in Data Contributor" \
  --principal-id "$(az ad signed-in-user show --query id --output tsv)"
```

### Store and find documents
<!-- tags: cosmos db nosql sdk javascript node query insert upsert | task: cloud-nosql -->
```js
import { randomUUID } from "node:crypto";
import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";

const client = new CosmosClient({
  endpoint: "https://«my-cosmos-123».documents.azure.com",
  aadCredentials: new DefaultAzureCredential(),
});
const notes = client.database("«app»").container("«notes»");

await notes.items.create({ id: randomUUID(), userId: "«ada»", text: "Buy milk" });

const { resources } = await notes.items.query({
  query: "SELECT TOP 10 * FROM n WHERE n.userId = @id ORDER BY n._ts DESC",
  parameters: [{ name: "@id", value: "«ada»" }],
}).fetchAll();
console.log(resources);
```

## Secrets and messages

### Keep a secret
Typing a secret in a command leaves it in your shell history, so read it from a file.
<!-- tags: key vault password api key token store | task: cloud-secret -->
```bash
az keyvault create --name «my-vault-123» --resource-group «my-app-rg»
az role assignment create --role "Key Vault Secrets Officer" \
  --assignee "$(az ad signed-in-user show --query id --output tsv)" \
  --scope "$(az keyvault show --name «my-vault-123» --query id --output tsv)"

az keyvault secret set --vault-name «my-vault-123» --name «api-key» --file «key.txt»
az keyvault secret show --vault-name «my-vault-123» --name «api-key» \
  --query value --output tsv
```

### Use a secret in an app
The app reads `API_KEY` like any other environment variable. It needs its own identity with the Key Vault Secrets User role.
<!-- tags: key vault reference app settings javascript sdk getsecret -->
```bash
az webapp config appsettings set --name «my-app» --resource-group «my-app-rg» --settings \
  "API_KEY=@Microsoft.KeyVault(VaultName=«my-vault-123»;SecretName=«api-key»)"
```

### Send work to a queue
<!-- tags: service bus message job background worker receive javascript | task: cloud-queue -->
```js
import { DefaultAzureCredential } from "@azure/identity";
import { ServiceBusClient } from "@azure/service-bus";

const bus = new ServiceBusClient(
  "«my-bus-123».servicebus.windows.net",
  new DefaultAzureCredential(),
);

await bus.createSender("«jobs»").sendMessages({ body: { orderId: 42 } });

bus.createReceiver("«jobs»").subscribe({
  processMessage: async (message) => console.log("Got", message.body),
  processError: async ({ error }) => console.error(error),
});
```

### Create a queue
<!-- tags: service bus namespace topic message -->
```bash
az servicebus namespace create --name «my-bus-123» --resource-group «my-app-rg» --sku Basic
az servicebus queue create --name «jobs» --namespace-name «my-bus-123» \
  --resource-group «my-app-rg»

# let yourself send and receive
az role assignment create --role "Azure Service Bus Data Owner" \
  --assignee "$(az ad signed-in-user show --query id --output tsv)" \
  --scope "$(az servicebus namespace show --name «my-bus-123» \
    --resource-group «my-app-rg» --query id --output tsv)"
```

## Access

### Give an app access
The app gets its own identity, so there is no password to store. Roles can take a few minutes to work.
<!-- tags: managed identity role assignment rbac permission least privilege | task: cloud-access -->
```bash
APP=$(az webapp identity assign --name «my-app» --resource-group «my-app-rg» \
  --query principalId --output tsv)

az role assignment create --role "«Storage Blob Data Reader»" \
  --assignee-object-id "$APP" --assignee-principal-type ServicePrincipal \
  --scope "$(az storage account show --name «mystorage123» --query id --output tsv)"

az role assignment list --assignee "$APP" --all --output table
```

### Deploy from GitHub Actions
GitHub signs in with a short-lived token, so there is no password to store.
<!-- tags: ci cd workflow oidc pipeline automatic web app | task: cloud-ci -->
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
      - uses: azure/login@v3
        with:
          client-id: ${{ secrets.AZURE_CLIENT_ID }}
          tenant-id: ${{ secrets.AZURE_TENANT_ID }}
          subscription-id: ${{ secrets.AZURE_SUBSCRIPTION_ID }}
      - run: npm ci && npm run build
      - uses: azure/webapps-deploy@v3
        with:
          app-name: «my-app»
```

### Let GitHub sign in to Azure
Do this once. The last command prints the three values to save as GitHub secrets.
<!-- tags: oidc federated credential app registration service principal github actions -->
```bash
APP=$(az ad app create --display-name «github-deploy» --query appId --output tsv)
az ad sp create --id "$APP"

az ad app federated-credential create --id "$APP" --parameters '{
  "name": "main",
  "issuer": "https://token.actions.githubusercontent.com",
  "subject": "repo:«owner/name»:ref:refs/heads/main",
  "audiences": ["api://AzureADTokenExchange"]
}'

az role assignment create --role Contributor --assignee "$APP" \
  --scope "$(az group show --name «my-app-rg» --query id --output tsv)"

az account show --query "{tenant:tenantId, subscription:id, client:'$APP'}"
```

## Run and watch

### Describe resources in a file
Deploy the same file again to change things.
<!-- tags: bicep infrastructure as code template arm storage | task: cloud-iac -->
```bicep
// main.bicep, deploy with:
//   az deployment group create --resource-group «my-app-rg» --template-file main.bicep
@description('Added to the end of every name')
param stage string = '«dev»'
param location string = resourceGroup().location

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: '«myapp»${stage}${uniqueString(resourceGroup().id)}'
  location: location
  sku: { name: 'Standard_LRS' }
  kind: 'StorageV2'
  properties: {
    allowBlobPublicAccess: false
    minimumTlsVersion: 'TLS1_2'
  }

  resource blobs 'blobServices' = {
    name: 'default'

    resource files 'containers' = {
      name: '«files»'
    }
  }
}

output storageName string = storage.name
```

### Preview and check a deployment
<!-- tags: bicep what-if changes outputs error operations parameters -->
```bash
# show the changes without making them
az deployment group what-if --resource-group «my-app-rg» \
  --template-file main.bicep --parameters stage=«dev»

az deployment group show --resource-group «my-app-rg» --name main \
  --query properties.outputs

# why did it fail?
az deployment operation group list --resource-group «my-app-rg» --name main \
  --query "[?properties.provisioningState=='Failed'].properties.statusMessage"
```

### Read logs
<!-- tags: tail follow live stream web container function error | task: cloud-logs -->
```bash
az webapp log config --name «my-app» --resource-group «my-app-rg» \
  --application-logging filesystem --level information
az webapp log tail --name «my-app» --resource-group «my-app-rg»

az containerapp logs show --name «my-app» --resource-group «my-app-rg» --follow --tail 100
func azure functionapp logstream «my-app»
```

### Search logs with a query
Run this in the Logs page of Application Insights.
<!-- tags: kql kusto application insights monitor errors count slow requests -->
```kql
requests
| where timestamp > ago(24h)
| where success == false
| summarize errors = count(), slowest = max(duration) by name, resultCode
| order by errors desc
| take 20

// the errors behind them
exceptions
| where timestamp > ago(24h) and outerMessage contains "«timeout»"
| project timestamp, type, outerMessage, operation_Id
```

### Get a cost warning
This sends an email when you pass 80% of the budget. It does not stop anything.
<!-- tags: budget billing money alert price spend limit bicep | task: cloud-budget -->
```bicep
// budget.bicep, deploy with:
//   az deployment sub create --location «uksouth» --template-file budget.bicep
targetScope = 'subscription'

param firstDay string = '«2027-01-01»'    // the first day of a month

resource budget 'Microsoft.Consumption/budgets@2023-11-01' = {
  name: '«monthly»'
  properties: {
    category: 'Cost'
    amount: «20»
    timeGrain: 'Monthly'
    timePeriod: { startDate: firstDay }
    notifications: {
      almostThere: {
        enabled: true
        operator: 'GreaterThan'
        threshold: 80
        contactEmails: ['«you@example.com»']
      }
    }
  }
}
```

### Call an AI model
Deploy a model in Microsoft Foundry first. `model` is the name you gave that deployment.
<!-- tags: openai foundry llm chat generate prompt responses javascript | task: cloud-ai -->
```js
import { DefaultAzureCredential, getBearerTokenProvider } from "@azure/identity";
import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://«my-resource».openai.azure.com/openai/v1/",
  apiKey: getBearerTokenProvider(
    new DefaultAzureCredential(),
    "https://ai.azure.com/.default",
  ),
});

const response = await client.responses.create({
  model: "«my-deployment»",
  instructions: "Answer in one sentence.",
  input: "«What is a container?»",
});
console.log(response.output_text);
```

### Delete everything you made
Look at the list first. Deleting cannot be undone.
<!-- tags: clean up remove destroy resource group cost stop paying purge | task: cloud-delete -->
```bash
az resource list --resource-group «my-app-rg» --output table
az group delete --name «my-app-rg»

# a deleted vault keeps its name until you purge it
az keyvault list-deleted --output table
az keyvault purge --name «my-vault-123»
```
