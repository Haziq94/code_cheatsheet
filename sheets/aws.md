---
id: aws
order: 14
color: "#EC7211"
ink: "#1c1c1e"
name: AWS
version: AWS CLI 2.32+
lang: bash
file: aws.sh
aliases: aws amazon
---

## Get started

### Sign in
Lines that end in `\` continue on the next line in Bash. In PowerShell, join them into one line.
<!-- tags: login authenticate credentials sso identity center whoami logout | task: cloud-login -->
```bash
aws login                      # with your normal console sign-in
aws configure sso              # or your company's access portal
aws sso login                  # to sign in there again later

aws sts get-caller-identity    # which account am I using?
aws logout
```

### Choose an account and region
<!-- tags: profile switch default environment AWS_PROFILE AWS_REGION config | task: cloud-project -->
```bash
aws login --profile «work»       # one profile for each account
aws configure list-profiles

export AWS_PROFILE=«work»        # for this terminal
export AWS_REGION=«eu-west-1»

aws configure set region «eu-west-1» --profile «work»    # for good
aws s3 ls --profile «work»       # for one command
```

### Choose what a command prints
<!-- tags: output json table text query filter jmespath pager -->
```bash
aws ec2 describe-instances --output table
aws lambda list-functions --query "Functions[].FunctionName" --output text

# only the running servers, with two fields each
aws ec2 describe-instances --output text \
  --query "Reservations[].Instances[] | [?State.Name=='running'].[InstanceId,InstanceType]"

export AWS_PAGER=""            # print it all, without a pager
```

### Find the right command
<!-- tags: help docs autocomplete prompt options skeleton -->
```bash
aws help
aws s3 help
aws lambda create-function help

aws lambda create-function --generate-cli-skeleton    # every option, as JSON
aws «s3api» --cli-auto-prompt                           # suggestions as you type
```

## Files (S3)

### Create a bucket
Bucket names are shared by everyone on AWS, so pick an unusual one. New buckets are private.
<!-- tags: s3 storage make list versioning mb ls -->
```bash
aws s3 mb s3://«my-bucket» --region «eu-west-1»
aws s3 ls
aws s3 ls s3://«my-bucket» --recursive --human-readable --summarize

# keep old versions of changed files
aws s3api put-bucket-versioning --bucket «my-bucket» \
  --versioning-configuration Status=Enabled
```

### Upload and download files
<!-- tags: s3 copy sync folder cp rm storage object | task: cloud-upload -->
```bash
aws s3 cp «photo.jpg» s3://«my-bucket»/images/
aws s3 cp s3://«my-bucket»/images/«photo.jpg» .
aws s3 cp «dist» s3://«my-bucket» --recursive
aws s3 rm s3://«my-bucket»/images/«photo.jpg»

# copy only what changed, and delete what is gone
aws s3 sync «dist» s3://«my-bucket» --delete --dryrun    # look first
aws s3 sync «dist» s3://«my-bucket» --delete
```

### Share a private file
The link stops working after this time, or sooner if your own sign-in ends first.
<!-- tags: s3 presigned url temporary link expire download | task: cloud-share -->
```bash
aws s3 presign s3://«my-bucket»/«report.pdf» --expires-in 3600    # seconds
```

### Store files from code
<!-- tags: s3 sdk javascript node putobject getobject upload download -->
```js
import { readFile, writeFile } from "node:fs/promises";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({});
const Bucket = "«my-bucket»";

await s3.send(new PutObjectCommand({
  Bucket,
  Key: "«report.pdf»",
  Body: await readFile("«report.pdf»"),
  ContentType: "application/pdf",
}));

const file = await s3.send(new GetObjectCommand({ Bucket, Key: "«report.pdf»" }));
await writeFile("copy.pdf", await file.Body.transformToByteArray());
```

### Let a website upload to a bucket
Browsers need this rule before a page can use an upload link from another address.
<!-- tags: s3 cors browser origin fetch put -->
```bash
aws s3api put-bucket-cors --bucket «my-bucket» --cors-configuration '{
  "CORSRules": [{
    "AllowedOrigins": ["«https://example.com»"],
    "AllowedMethods": ["GET", "PUT"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }]
}'
```

### Clear the CloudFront cache
<!-- tags: cdn invalidate invalidation refresh website distribution -->
```bash
aws cloudfront list-distributions \
  --query "DistributionList.Items[].[Id,DomainName]" --output text

aws cloudfront create-invalidation --distribution-id «E1ABCDEF» --paths "/*"
```

## Functions (Lambda)

### Write a function
<!-- tags: lambda handler serverless api javascript node | task: cloud-function -->
```js
// index.mjs
export const handler = async (event) => {
  const name = event.queryStringParameters?.name ?? "«World»";
  console.log("Called with", name);    // goes to CloudWatch Logs

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: `Hello, ${name}!` }),
  };
};
```

### Deploy a function
"Give an app access" shows how to make the role.
<!-- tags: lambda create update zip publish serverless | task: cloud-deploy-function -->
```bash
zip function.zip index.mjs
aws lambda create-function --function-name «hello» \
  --runtime nodejs24.x --handler index.handler \
  --role arn:aws:iam::«123456789012»:role/«app-role» \
  --zip-file fileb://function.zip

# after a change
zip function.zip index.mjs
aws lambda update-function-code --function-name «hello» \
  --zip-file fileb://function.zip
```

### Call a function
<!-- tags: lambda invoke run test payload event -->
```bash
aws lambda invoke --function-name «hello» \
  --cli-binary-format raw-in-base64-out \
  --payload '{ "queryStringParameters": { "name": "«Ada»" } }' \
  response.json

cat response.json
```

### Give a function a web address
This makes it public. Both permissions are needed.
<!-- tags: lambda function url https endpoint public api permission -->
```bash
aws lambda create-function-url-config --function-name «hello» --auth-type NONE

aws lambda add-permission --function-name «hello» --statement-id public-url \
  --action lambda:InvokeFunctionUrl --principal "*" --function-url-auth-type NONE
aws lambda add-permission --function-name «hello» --statement-id public-call \
  --action lambda:InvokeFunction --principal "*" --invoked-via-function-url
```

### Set environment variables
This replaces the whole list, so include the ones you want to keep.
<!-- tags: lambda config settings env timeout memory | task: cloud-config -->
```bash
aws lambda update-function-configuration --function-name «hello» \
  --environment "Variables={STAGE=«production»,TABLE=«notes»}" \
  --timeout 30 --memory-size 512

aws lambda get-function-configuration --function-name «hello» \
  --query "Environment.Variables"
```

### Run a function on a schedule
The times are minute, hour, day, month, weekday, year. The role must be allowed to call the function.
<!-- tags: cron timer eventbridge scheduler nightly every rate | task: cloud-schedule -->
```bash
aws scheduler create-schedule --name «nightly» \
  --schedule-expression "cron(0 2 * * ? *)" \
  --schedule-expression-timezone "«Europe/London»" \
  --flexible-time-window Mode=OFF \
  --target '{
    "Arn": "arn:aws:lambda:«eu-west-1»:«123456789012»:function:«hello»",
    "RoleArn": "arn:aws:iam::«123456789012»:role/«scheduler-role»"
  }'

# or: --schedule-expression "rate(15 minutes)"
```

### Describe functions in a file (SAM)
Needs the SAM CLI. Run `sam build`, then `sam deploy --guided`. It makes the role and web address for you.
<!-- tags: serverless application model template yaml api gateway infrastructure -->
```yaml
# template.yaml
AWSTemplateFormatVersion: "2010-09-09"
Transform: AWS::Serverless-2016-10-31

Resources:
  «Hello»:
    Type: AWS::Serverless::Function
    Properties:
      CodeUri: src/
      Handler: index.handler
      Runtime: nodejs24.x
      Events:
        Web:
          Type: HttpApi
          Properties:
            Path: /«hello»
            Method: get

Outputs:
  Url:
    Value: !Sub "https://${ServerlessHttpApi}.execute-api.${AWS::Region}.amazonaws.com/«hello»"
```

## Containers

### Push an image
<!-- tags: docker ecr registry build tag repository | task: cloud-image -->
```bash
REGISTRY=«123456789012».dkr.ecr.«eu-west-1».amazonaws.com

aws ecr create-repository --repository-name «my-app»
aws ecr get-login-password | docker login --username AWS --password-stdin $REGISTRY

docker build --platform linux/amd64 -t $REGISTRY/«my-app»:«v1» .
docker push $REGISTRY/«my-app»:«v1»
```

### Run a container
ECS Express Mode adds the web address, load balancer and scaling. Use it for new apps, because App Runner no longer takes new customers.
<!-- tags: docker ecs express fargate deploy web service apprunner | task: cloud-container -->
```bash
ROLES=arn:aws:iam::«123456789012»:role

aws ecs create-express-gateway-service --service-name «my-app» \
  --primary-container '{
    "image": "«123456789012».dkr.ecr.«eu-west-1».amazonaws.com/«my-app»:«v1»",
    "containerPort": «3000»
  }' \
  --health-check-path "/" \
  --execution-role-arn $ROLES/ecsTaskExecutionRole \
  --infrastructure-role-arn $ROLES/ecsInfrastructureRoleForExpressServices \
  --monitor-resources
```

### Make the two container roles
Run this once in each account, before the first container.
<!-- tags: ecs iam execution infrastructure role express trust policy -->
```bash
trust() {
  echo '{ "Version": "2012-10-17", "Statement": [{ "Effect": "Allow",
    "Principal": { "Service": "'"$1"'" }, "Action": "sts:AssumeRole" }] }'
}
POLICIES=arn:aws:iam::aws:policy/service-role

aws iam create-role --role-name ecsTaskExecutionRole \
  --assume-role-policy-document "$(trust ecs-tasks.amazonaws.com)"
aws iam attach-role-policy --role-name ecsTaskExecutionRole \
  --policy-arn $POLICIES/AmazonECSTaskExecutionRolePolicy

aws iam create-role --role-name ecsInfrastructureRoleForExpressServices \
  --assume-role-policy-document "$(trust ecs.amazonaws.com)"
aws iam attach-role-policy --role-name ecsInfrastructureRoleForExpressServices \
  --policy-arn $POLICIES/AmazonECSInfrastructureRoleforExpressGatewayServices
```

## Servers (EC2)

### Create a server
Make the role for EC2 in the console, with the `AmazonSSMManagedInstanceCore` policy. Then you can connect without a key.
<!-- tags: ec2 virtual machine vm instance launch linux ami | task: cloud-vm -->
```bash
AMI=/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64

aws ec2 run-instances --image-id resolve:ssm:$AMI \
  --instance-type «t3.micro» \
  --iam-instance-profile Name=«server-role» \
  --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=«web»}]"
```

### Connect to a server
No open ports or SSH keys. Needs the Session Manager plugin.
<!-- tags: ec2 ssh ssm session shell terminal port forward tunnel -->
```bash
aws ssm start-session --target «i-0123456789abcdef0»

# reach port 5432 on the server through localhost:5432
aws ssm start-session --target «i-0123456789abcdef0» \
  --document-name AWS-StartPortForwardingSession \
  --parameters portNumber=5432,localPortNumber=5432
```

### List, stop and delete servers
A stopped server still costs money for its disk. Terminating deletes it.
<!-- tags: ec2 instances start reboot terminate describe -->
```bash
aws ec2 describe-instances --output text \
  --query "Reservations[].Instances[].[InstanceId,State.Name,PublicIpAddress]"

aws ec2 stop-instances --instance-ids «i-0123456789abcdef0»
aws ec2 start-instances --instance-ids «i-0123456789abcdef0»
aws ec2 wait instance-running --instance-ids «i-0123456789abcdef0»
aws ec2 terminate-instances --instance-ids «i-0123456789abcdef0»
```

### Open a port
`0.0.0.0/0` means everyone. Use it for web traffic only.
<!-- tags: ec2 security group firewall ingress inbound allow ip -->
```bash
aws ec2 create-security-group --group-name «web» --description "Web traffic"
aws ec2 authorize-security-group-ingress --group-name «web» \
  --protocol tcp --port 443 --cidr 0.0.0.0/0

# for one address only
aws ec2 authorize-security-group-ingress --group-name «web» \
  --protocol tcp --port 5432 --cidr «203.0.113.7»/32
```

## Databases

### Create a SQL database
AWS makes the password and keeps it in Secrets Manager.
<!-- tags: rds postgres postgresql mysql relational | task: cloud-sql -->
```bash
aws rds create-db-instance --db-instance-identifier «my-db» \
  --engine postgres --db-instance-class db.t4g.micro --allocated-storage 20 \
  --db-name «app» --master-username «appadmin» --manage-master-user-password

aws rds wait db-instance-available --db-instance-identifier «my-db»
aws rds describe-db-instances --db-instance-identifier «my-db» --output text \
  --query "DBInstances[0].[Endpoint.Address,MasterUserSecret.SecretArn]"
```

### Create a table without a schema
You only name the key fields. `PAY_PER_REQUEST` costs nothing while it is idle, apart from storage.
<!-- tags: dynamodb nosql document key value create put get query -->
```bash
aws dynamodb create-table --table-name «notes» \
  --attribute-definitions AttributeName=userId,AttributeType=S \
                          AttributeName=createdAt,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
               AttributeName=createdAt,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST
aws dynamodb wait table-exists --table-name «notes»

aws dynamodb scan --table-name «notes» --max-items 10
```

### Store and find documents
<!-- tags: dynamodb nosql sdk javascript node put get query update delete | task: cloud-nosql -->
```js
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TableName = "«notes»";

await db.send(new PutCommand({
  TableName,
  Item: { userId: "«ada»", createdAt: new Date().toISOString(), text: "Buy milk" },
}));

const { Items } = await db.send(new QueryCommand({
  TableName,
  KeyConditionExpression: "userId = :id",
  ExpressionAttributeValues: { ":id": "«ada»" },
  ScanIndexForward: false,    // newest first
  Limit: 10,
}));
console.log(Items);
```

## Secrets and messages

### Keep a secret
Typing a secret in a command leaves it in your shell history, so read it from a file.
<!-- tags: secrets manager password api key token store | task: cloud-secret -->
```bash
aws secretsmanager create-secret --name «prod/api-key» --secret-string file://«key.txt»
aws secretsmanager put-secret-value --secret-id «prod/api-key» --secret-string file://«key.txt»

aws secretsmanager get-secret-value --secret-id «prod/api-key» \
  --query SecretString --output text
```

### Keep a setting
Parameter Store has no charge for standard parameters.
<!-- tags: ssm parameter store config value secure string -->
```bash
aws ssm put-parameter --name «/prod/log-level» --value «info» --type String --overwrite
aws ssm put-parameter --name «/prod»/token --value file://«token.txt» --type SecureString

aws ssm get-parameter --name «/prod»/token --with-decryption \
  --query Parameter.Value --output text
aws ssm get-parameters-by-path --path «/prod» --recursive
```

### Send work to a queue
Delete a message after you handle it, or it comes back.
<!-- tags: sqs message job background worker receive | task: cloud-queue -->
```bash
aws sqs create-queue --queue-name «jobs»
URL=$(aws sqs get-queue-url --queue-name «jobs» --query QueueUrl --output text)

aws sqs send-message --queue-url "$URL" --message-body '{ "orderId": 42 }'
aws sqs receive-message --queue-url "$URL" --wait-time-seconds 10

aws sqs delete-message --queue-url "$URL" --receipt-handle "«receipt-handle»"
```

### Send yourself an email alert
AWS emails a link first. Nothing arrives until you confirm it.
<!-- tags: sns topic notify notification publish subscribe -->
```bash
TOPIC=$(aws sns create-topic --name «alerts» --query TopicArn --output text)
aws sns subscribe --topic-arn "$TOPIC" --protocol email \
  --notification-endpoint «you@example.com»

aws sns publish --topic-arn "$TOPIC" --subject "«Backup failed»" --message "Check the log."
```

## Access

### Give an app access
The first command says who may use the role, here Lambda. The second says what the role can do.
<!-- tags: iam role policy permission trust lambda least privilege | task: cloud-access -->
```bash
aws iam create-role --role-name «app-role» --assume-role-policy-document '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "lambda.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}'

aws iam put-role-policy --role-name «app-role» --policy-name app \
  --policy-document file://policy.json

# lets a function write its logs
aws iam attach-role-policy --role-name «app-role» \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
```

### Allow only what is needed
Save this as `policy.json`. For S3, the bucket and the files in it are separate resources.
<!-- tags: iam policy json permission least privilege s3 dynamodb -->
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::«my-bucket»/*"
    },
    {
      "Effect": "Allow",
      "Action": "s3:ListBucket",
      "Resource": "arn:aws:s3:::«my-bucket»"
    },
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetItem", "dynamodb:PutItem", "dynamodb:Query"],
      "Resource": "arn:aws:dynamodb:«eu-west-1»:«123456789012»:table/«notes»"
    }
  ]
}
```

### Deploy from GitHub Actions
GitHub signs in with a short-lived token, so there is no key to store. The role must trust your repository.
<!-- tags: ci cd workflow oidc role pipeline automatic s3 | task: cloud-ci -->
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
      - uses: aws-actions/configure-aws-credentials@v6
        with:
          role-to-assume: arn:aws:iam::«123456789012»:role/«github-deploy»
          aws-region: «eu-west-1»
      - run: aws s3 sync «dist» s3://«my-bucket» --delete
```

### Let GitHub use a role
Do this once. Only the branch in the last part of the condition can use the role.
<!-- tags: oidc identity provider trust github actions iam -->
```bash
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com --client-id-list sts.amazonaws.com

aws iam create-role --role-name «github-deploy» --assume-role-policy-document '{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Federated": "arn:aws:iam::«123456789012»:oidc-provider/token.actions.githubusercontent.com" },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": { "StringEquals": {
      "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
      "token.actions.githubusercontent.com:sub": "repo:«owner/name»:ref:refs/heads/main"
    } }
  }]
}'
```

## Run and watch

### Describe resources in a file
Deploy the same file again to change things.
<!-- tags: cloudformation infrastructure as code template yaml stack | task: cloud-iac -->
```yaml
# template.yaml, deploy with:
#   aws cloudformation deploy --stack-name «my-app» --template-file template.yaml
Parameters:
  Stage:
    Type: String
    Default: «dev»

Resources:
  Files:
    Type: AWS::S3::Bucket
    DeletionPolicy: Retain          # keep the files if the stack is deleted
    UpdateReplacePolicy: Retain
  Notes:
    Type: AWS::DynamoDB::Table
    Properties:
      TableName: !Sub "«notes»-${Stage}"
      BillingMode: PAY_PER_REQUEST
      AttributeDefinitions:
        - { AttributeName: id, AttributeType: S }
      KeySchema:
        - { AttributeName: id, KeyType: HASH }

Outputs:
  BucketName:
    Value: !Ref Files
```

### Check and undo a stack
<!-- tags: cloudformation changeset preview events error outputs parameters -->
```bash
# show the changes without making them
aws cloudformation deploy --stack-name «my-app» --template-file template.yaml \
  --parameter-overrides Stage=«dev» --no-execute-changeset

aws cloudformation describe-stacks --stack-name «my-app» --query "Stacks[0].Outputs"

# why did it fail?
aws cloudformation describe-stack-events --stack-name «my-app» --output table \
  --query "StackEvents[?contains(ResourceStatus, 'FAILED')].[LogicalResourceId,ResourceStatusReason]"
```

### Read logs
<!-- tags: cloudwatch lambda tail follow live search error | task: cloud-logs -->
```bash
aws logs tail /aws/lambda/«hello» --follow
aws logs tail /aws/lambda/«hello» --since 1h --filter-pattern "«ERROR»"

aws logs put-retention-policy --log-group-name /aws/lambda/«hello» \
  --retention-in-days 14      # logs are kept for ever by default
```

### Search logs with a query
Save it in CloudWatch under Logs Insights, or run it with `aws logs start-query`.
<!-- tags: cloudwatch logs insights count errors group -->
```text
fields @timestamp, @message
| filter @message like /«ERROR»/
| stats count(*) as errors by bin(1h)
| sort errors desc
| limit 20
```

### Get a cost warning
This sends an email when you pass 80% of the budget. It does not stop anything.
<!-- tags: budget billing money alert price spend limit | task: cloud-budget -->
```bash
aws budgets create-budget --account-id «123456789012» \
  --budget '{
    "BudgetName": "«monthly»", "BudgetType": "COST", "TimeUnit": "MONTHLY",
    "BudgetLimit": { "Amount": "«20»", "Unit": "USD" }
  }' \
  --notifications-with-subscribers '[{
    "Notification": { "NotificationType": "ACTUAL", "Threshold": 80,
      "ComparisonOperator": "GREATER_THAN", "ThresholdType": "PERCENTAGE" },
    "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "«you@example.com»" }]
  }]'
```

### See what you spent
Each of these requests costs one US cent.
<!-- tags: cost explorer billing price money service bill -->
```bash
aws ce get-cost-and-usage --granularity MONTHLY --metrics UnblendedCost \
  --time-period Start=«2026-12-01»,End=«2027-01-01» \
  --group-by Type=DIMENSION,Key=SERVICE --output text \
  --query "ResultsByTime[0].Groups[].[Keys[0],Metrics.UnblendedCost.Amount]"
```

### Call an AI model
List the models first with `aws bedrock list-inference-profiles`.
<!-- tags: bedrock llm chat generate prompt converse javascript | task: cloud-ai -->
```js
import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";

const bedrock = new BedrockRuntimeClient({ region: "«eu-west-1»" });

const reply = await bedrock.send(new ConverseCommand({
  modelId: "«model-id»",
  system: [{ text: "Answer in one sentence." }],
  messages: [{ role: "user", content: [{ text: "«What is a container?»" }] }],
  inferenceConfig: { maxTokens: 300 },
}));

console.log(reply.output.message.content.map((part) => part.text ?? "").join(""));
```

### Delete everything you made
Look at the list first. Deleting cannot be undone.
<!-- tags: clean up remove destroy stack bucket cost stop paying | task: cloud-delete -->
```bash
aws cloudformation delete-stack --stack-name «my-app»
aws cloudformation wait stack-delete-complete --stack-name «my-app»

aws s3 rb s3://«my-bucket» --force      # the bucket and its files
aws lambda delete-function --function-name «hello»

# what is left with this tag?
aws resourcegroupstaggingapi get-resources --tag-filters Key=«project»,Values=«my-app» \
  --query "ResourceTagMappingList[].ResourceARN" --output text
```
