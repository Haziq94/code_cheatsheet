---
id: copilot
order: 17
color: "#B5285E"
ink: "#ffffff"
name: Copilot Studio
version: Late 2026
lang: powerfx
file: formulas.txt
aliases: copilot powerfx mcs
---

## Formulas (Power Fx)

### Use a variable
In a message, write `{Topic.name}`. In a formula box, leave out the braces.
<!-- tags: topic global system environment scope prefix set store | task: variables -->
```powerfx
Topic.«name»                   // only in this topic
Global.«userEmail»             // in every topic
Env.«new_ApiUrl»               // set outside the agent, for each environment

System.Activity.Text         // what the person just typed
System.User.DisplayName      // needs sign-in
System.Conversation.Id
```

### Handle a missing value
<!-- tags: blank empty null default fallback coalesce isblank | task: missing -->
```powerfx
Coalesce(Topic.«name», "there")
IsBlank(Topic.«name»)            // never set, or empty text
IsEmpty(Topic.«orders»)          // a table with no rows
If(IsBlank(Topic.«name»), "Hello", "Hello " & Topic.«name»)
Blank()                        // to clear a variable
```

### Put values in a string
<!-- tags: concatenate join text format number date currency interpolate | task: string-format -->
```powerfx
"Hi " & Topic.«name» & ", welcome back"
$"Hi {Topic.«name»}, you have {CountRows(Topic.«orders»)} orders"

Text(1234.5, "#,##0.00")           // 1,234.50
Text(0.256, "0%")                  // 26%
Text(Today(), "d mmmm yyyy")       // 24 December 2026
"First line" & Char(10) & "Second line"
```

### Change and cut text
<!-- tags: upper lower trim replace substitute length left right mid starts contains -->
```powerfx
Upper(Topic.«name»)                  // also Lower and Proper
Trim(Topic.«name»)
Len(Topic.«name»)
Left("INV-2041", 3)                // INV
Mid("INV-2041", 5)                 // 2041, the first letter is 1
Substitute("a-b-c", "-", " ")      // a b c

"invoice" in Lower(System.Activity.Text)     // true if it contains it
StartsWith(Topic.«code», "INV")
```

### Split and join
`Split` gives a table with one column called `Value`.
<!-- tags: list comma separated table concat text | task: split-join -->
```powerfx
Split("red,green,blue", ",")
Index(Split("red,green,blue", ","), 2).Value            // green
Concat(Topic.«colours», Value, ", ")                      // red, green, blue
Concat(Topic.«orders», $"- {item}: {total}", Char(10))    // one line each
```

### Check text with a pattern
`IsMatch` must match the whole text, unless you add `MatchOptions.Contains`.
<!-- tags: regex regular expression validate email extract find number | task: regex -->
```powerfx
IsMatch(Topic.«code», "INV-\d{4}")
IsMatch(System.Activity.Text, "INV-\d{4}", MatchOptions.Contains)

Match("Order INV-2041 is late", "INV-\d{4}").FullMatch      // INV-2041
Match("Order INV-2041 is late", "INV-(?<id>\d{4})").id      // 2041
CountRows(MatchAll("1, 22 and 333", "\d+"))                 // 3
```

### Choose with If
<!-- tags: condition and or not compare else | task: if -->
```powerfx
If(Topic.«total» > 100, "Free delivery", "Delivery is $5")

If(
    Topic.«total» > 100, "Free delivery",
    Topic.«total» > 50, "Delivery is $2",
    "Delivery is $5"
)

Topic.«total» > 100 && Topic.«country» = "«UK»"      // also || and !
```

### Match one of several values
<!-- tags: switch case options choice lookup | task: match -->
```powerfx
Switch(
    Lower(Topic.«status»),
    "new", "We have your order",
    "sent", "It is on the way",
    "Ask us about this order"        // anything else
)

Topic.«country» in ["UK", "Ireland", "France"]
```

### Work with numbers
<!-- tags: math maths round sum average value convert parse integer random -->
```powerfx
Value("12.50")                    // text to number
Round(12.345, 2)                  // 12.35, also RoundUp and RoundDown
Mod(7, 2)                         // 1
Max(3, 9, 4)
Sum(Topic.«orders», total)          // also Average, Min and Max
RandBetween(1, 6)
```

### Work with dates
<!-- tags: today now add days difference format parse weekday | task: dates -->
```powerfx
Today()
DateAdd(Today(), 14, TimeUnit.Days)
DateDiff(Today(), Date(2027, 1, 1), TimeUnit.Days)
DateValue("2026-12-24")
Text(Now(), "yyyy-mm-dd hh:mm")
Weekday(Today()) in [1, 7]                       // Sunday or Saturday

Topic.«bookingDate» >= DateAdd(Today(), 14, TimeUnit.Days)
```

## Lists and data

### Make a list
Every row must have the same fields.
<!-- tags: table record array first last count rows index | task: list -->
```powerfx
["red", "green", "blue"]                  // a table with a Value column
{ item: "Mug", total: 12 }                // one record
[{ item: "Mug", total: 12 }, { item: "Pen", total: 3 }]

First(Topic.«orders»).item                  // Mug
Index(Topic.«orders», 2).total              // 3, the first row is 1
CountRows(Topic.«orders»)
Table(Topic.«orders», { item: "Cap", total: 9 })      // add a row
```

### Transform and filter a list
<!-- tags: map forall filter lookup search distinct table where find | task: map-filter -->
```powerfx
Filter(Topic.«orders», total > 10)
LookUp(Topic.«orders», item = "Mug").total            // the first match
ForAll(Topic.«orders», { name: Upper(item), tax: total * 0.2 })
AddColumns(Topic.«orders», tax, total * 0.2)
Distinct(Topic.«orders», item)
CountIf(Topic.«orders», total > 10)
```

### Sort a list
<!-- tags: order ascending descending top firstn | task: sort -->
```powerfx
Sort(Topic.«orders», total)
Sort(Topic.«orders», total, SortOrder.Descending)
FirstN(Sort(Topic.«orders», total, SortOrder.Descending), 3)      // top three
```

### Read and write JSON
Values from `ParseJSON` have no type until you convert them.
<!-- tags: parse json object text table untyped api | task: json -->
```powerfx
Text(ParseJSON(Topic.«body»).name)
Value(ParseJSON(Topic.«body»).total)
Text(Index(ParseJSON(Topic.«body»).tags, 1))

ForAll(
    Table(ParseJSON(Topic.«body»).orders),
    { item: Text(ThisRecord.Value.item), total: Value(ThisRecord.Value.total) }
)

JSON({ name: Topic.«name», total: 12 })
```

### Handle errors
<!-- tags: iferror iserror try catch fallback divide zero | task: errors -->
```powerfx
IfError(Value(Topic.«answer»), 0)              // 0 if it is not a number
IfError(1 / Topic.«count», 0)
IsError(DateValue(Topic.«answer»))
IsBlankOrError(Value(Topic.«answer»))
```

### Know who is asking
The name and email are only there when people sign in.
<!-- tags: system variables user email channel teams language test mode -->
```powerfx
System.User.DisplayName
System.User.Email
System.User.Language
System.Activity.Channel           // Teams, web and so on
System.Conversation.InTestMode    // true in the test pane
System.LastMessage.Text
System.Bot.Name
```

## Topics

### Write a topic
Open a topic, then More, then Open code editor. Topics belong to agents on the standard harness.
<!-- tags: yaml trigger phrases message start new recognized intent -->
```yaml
kind: AdaptiveDialog
modelDescription: Tells people the opening hours of a shop.
beginDialog:
  kind: OnRecognizedIntent
  id: main
  intent:
    displayName: «Opening hours»
    triggerQueries:
      - when are you open
      - opening hours
  actions:
    - kind: SendActivity
      id: sendHours
      activity: We are open from «9 to 5», {System.User.DisplayName}.
```

### Ask a question
`init:` makes the variable the first time you use it. Each `id` must be different.
<!-- tags: yaml input choices options buttons entity prompt variable email number -->
```yaml
    - kind: Question
      id: askEmail
      variable: init:Topic.«email»
      prompt: What is your email address?
      entity: EmailPrebuiltEntity    # also Number, Boolean, DateTime, String

    - kind: Question
      id: askSize
      variable: init:Topic.«size»
      prompt: Which size?
      entity:
        kind: EmbeddedEntity
        definition:
          kind: ClosedListEntity
          items:
            - { id: small, displayName: Small }
            - { id: large, displayName: Large, synonyms: [big, "xl"] }
```

### Branch on an answer
The first condition that is true wins.
<!-- tags: yaml condition if else group compare choice -->
```yaml
    - kind: ConditionGroup
      id: checkTotal
      conditions:
        - id: large
          condition: =Topic.«total» > 100
          actions:
            - kind: SendActivity
              id: sendFree
              activity: Delivery is free.
        - id: medium
          condition: =Topic.«total» > 50 && Topic.«country» = "UK"
          actions:
            - kind: SendActivity
              id: sendCheap
              activity: Delivery is $2.
      elseActions:
        - kind: SendActivity
          id: sendFull
          activity: Delivery is $5.
```

### Set a variable
A value that starts with `=` is a formula.
<!-- tags: yaml setvariable assign store global formula clear -->
```yaml
    - kind: SetVariable
      id: setGreeting
      variable: Topic.«greeting»
      value: ="Hello " & Coalesce(Topic.«name», "there")

    - kind: SetVariable
      id: setCountry
      variable: Global.«country»
      value: «UK»
```

### Loop over items
Often `Concat` in one message is enough.
<!-- tags: yaml foreach each repeat table rows | task: loop -->
```yaml
    - kind: Foreach
      id: eachOrder
      items: =Topic.«orders»
      value: Topic.«order»
      index: Topic.position
      actions:
        - kind: SendActivity
          id: sendOrder
          activity: "{Topic.position}. {Topic.«order».item}"
```

### Call an API
Without `errorHandling`, a failed request ends the topic.
<!-- tags: yaml http request get rest fetch response schema status error | task: http-get -->
```yaml
    - kind: HttpRequestAction
      id: getOrder
      url: =$"«https://api.example.com»/orders/{EncodeUrl(Topic.«orderId»)}"
      headers:
        Accept: application/json
      errorHandling:
        kind: ContinueOnErrorBehavior
        statusCode: Topic.status
        errorResponseBody: Topic.error
      response: Topic.«order»
      responseSchema:
        kind: Record
        properties:
          item: String
          total: Number
          sent: Boolean
```

### Send data to an API
<!-- tags: yaml http request post json body token authorization secret -->
```yaml
    - kind: HttpRequestAction
      id: createOrder
      method: Post
      url: «https://api.example.com»/orders
      headers:
        Authorization: =$"Bearer {Env.«new_ApiToken»}"
      body:
        kind: JsonRequestContent
        content: "={ item: Topic.«item», email: System.User.Email }"
      response: Topic.created
      responseSchema:
        kind: Record
        properties:
          id: String
```

### Answer from your documents
Leave out `knowledgeSources` to search everything the agent knows.
<!-- tags: yaml generative answers knowledge search summarize sharepoint website rag -->
```yaml
    - kind: SearchAndSummarizeContent
      id: findAnswer
      userInput: =System.Activity.Text
      additionalInstructions: Answer in two sentences.
      autoSend: false
      variable: Topic.«answer»

    - kind: ConditionGroup
      id: checkAnswer
      conditions:
        - id: found
          condition: =!IsBlank(Topic.«answer»)
          actions:
            - kind: SendActivity
              id: sendAnswer
              activity: "{Topic.«answer»}"
```

### Show a form
Each `id` in the card becomes an output. Teams supports cards up to version 1.5.
<!-- tags: yaml adaptive card input date text submit fields | task: form -->
```yaml
    - kind: AdaptiveCardPrompt
      id: askBooking
      card: |-
        ={
          type: "AdaptiveCard", version: "1.5",
          body: [
            { type: "Input.Text", id: "guest", label: "Name", isRequired: true,
              errorMessage: "Enter a name", value: Topic.«name» },
            { type: "Input.Date", id: "day", label: "Date" }
          ],
          actions: [{ type: "Action.Submit", title: "Book" }]
        }
      output:
        binding:
          guest: Topic.guest
          day: Topic.day
      outputType:
        properties:
          guest: String
          day: String
```

### Show a list in a card
Use this in a message node: add an Adaptive Card, then switch to Formula.
<!-- tags: adaptive card power fx table facts dynamic repeat rows -->
```powerfx
{
  type: "AdaptiveCard",
  version: "1.5",
  body: [
    { type: "TextBlock", text: "«Your orders»", weight: "Bolder", size: "Medium" },
    {
      type: "FactSet",
      facts: ForAll(
        Topic.«orders»,
        { title: item, value: Text(total, "$#,##0.00") }
      )
    }
  ]
}
```

### Run another topic
Find the name of the other topic in its details, or in the file name in VS Code.
<!-- tags: yaml redirect call begin dialog pass input output return end -->
```yaml
    - kind: BeginDialog
      id: runPriceCheck
      dialog: «contoso_agent.topic.PriceCheck»
      input:
        binding:
          item: =Topic.«item»
      output:
        binding:
          price: Topic.price

    - kind: CancelAllDialogs    # stop here, and forget the topics before it
      id: stopAll
```

### Take inputs and return a result
The agent fills the inputs from the conversation, and asks for what is missing.
<!-- tags: yaml parameters input output arguments description tool orchestration | task: function -->
```yaml
kind: AdaptiveDialog
modelDescription: Works out the price of an order. Use it when someone asks for a price.
inputs:
  - kind: AutomaticTaskInput
    propertyName: «quantity»
    description: How many they want
    entity: NumberPrebuiltEntity
beginDialog:
  kind: OnRecognizedIntent
  id: main
  intent: {}
  actions:
    - kind: SetVariable
      id: setPrice
      variable: Topic.price
      value: =Topic.«quantity» * 4.5
inputType:
  properties:
    «quantity»: { displayName: Quantity, type: Number }
outputType:
  properties:
    price: { displayName: Price, description: The total price, type: Number }
```

### Greet people
<!-- tags: yaml welcome start conversation hello first message quick replies -->
```yaml
kind: AdaptiveDialog
beginDialog:
  kind: OnConversationStart
  id: main
  actions:
    - kind: SendActivity
      id: sendWelcome
      activity:
        text:
          - Hello, I'm {System.Bot.Name}. What do you need?
        quickReplies:
          - { kind: MessageBack, text: «Track an order» }
          - { kind: MessageBack, text: «Opening hours» }
```

### Say sorry when something breaks
This replaces the On Error system topic.
<!-- tags: yaml error handler system topic code message test mode telemetry log -->
```yaml
kind: AdaptiveDialog
beginDialog:
  kind: OnError
  id: main
  actions:
    - kind: LogCustomTelemetryEvent
      id: logError
      eventName: AgentError
      properties: "={ code: System.Error.Code, message: System.Error.Message }"
    - kind: SendActivity
      id: sendSorry
      activity: |-
        Sorry, something went wrong. Quote this number if you contact us:
        {System.Conversation.Id}
    - kind: CancelAllDialogs
      id: stopAll
```

### Hand over to a person
Connect a contact centre, such as Dynamics 365, in Settings first.
<!-- tags: yaml escalate transfer human live agent support -->
```yaml
    - kind: TransferConversationV2
      id: handOver
      transferType:
        kind: TransferToAgent
        messageToAgent: =$"{System.User.DisplayName} asked about {Topic.«item»}"
```

## Instructions and tools

### Write instructions
Say what to do, in order, and name the tools and topics to use.
<!-- tags: prompt system agent behaviour role generative markdown -->
```markdown
You help «Contoso» customers with orders and returns.

# How to answer
- Answer in three sentences or fewer, in the language of the question.
- Use only the knowledge sources. If the answer is not there, say so.

# Returns
1. Ask for the order number if you do not have it.
2. Use the «Get order» tool.
3. If the order is less than 30 days old, use «Start return».
   Otherwise explain the 30-day rule.

# Never
- Promise a refund date.
- Share details of another customer's order.
```

### Write a skill
For agents on the Microsoft Copilot or Customer Conversation harness. Upload it as `SKILL.md`, or as a ZIP with more files.
<!-- tags: skill.md frontmatter agent instructions reusable package harness -->
```markdown
---
name: «expense-check»
description: Checks an expense claim against the travel policy. Use it when someone sends a receipt or asks if a cost is allowed.
---

# Check an expense

1. Find the date, amount, currency and type of cost.
2. Compare the amount with the limits below.
3. Answer with "Allowed", "Needs approval" or "Not allowed", then one reason.

| Cost  | Limit for each day |
| ----- | ------------------ |
| Meals | 60 EUR             |
| Hotel | 180 EUR            |

If the receipt is not readable, ask for a new photo. Do not guess.
```

### Give the agent your own tools
Host this at a public HTTPS address, add authentication, then choose Tools, Add a tool, Model Context Protocol.
<!-- tags: mcp server model context protocol node javascript tool register streamable -->
```js
import { createServer } from "node:http";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod";

const handler = createMcpHandler(() => {
  const server = new McpServer({ name: "«orders»", version: "1.0.0" });

  server.registerTool("«get_order»", {
    description: "Gets the status of an order. Use it when someone asks where an order is.",
    inputSchema: z.object({ id: z.string().describe("Order number, such as INV-2041") }),
  }, async ({ id }) => {
    const order = { id, status: "sent" };    // read it from your database
    return { content: [{ type: "text", text: JSON.stringify(order) }] };
  });

  return server;
});

createServer(toNodeHandler(handler)).listen(process.env.PORT ?? 3000);
```

### Describe an API as a tool
Upload it with Add a tool, New tool, REST API. The agent reads the descriptions to decide when to call it.
<!-- tags: openapi swagger rest api json custom connector specification -->
```json
{
  "swagger": "2.0",
  "info": { "title": "«Orders»", "version": "1.0" },
  "host": "«api.example.com»",
  "basePath": "/",
  "schemes": ["https"],
  "paths": {
    "/orders/{id}": {
      "get": {
        "operationId": "GetOrder",
        "summary": "Get an order",
        "description": "Gets the status of an order. Use it when someone asks where an order is.",
        "parameters": [{
          "name": "id", "in": "path", "required": true, "type": "string",
          "description": "Order number, such as INV-2041"
        }],
        "responses": {
          "200": {
            "description": "The order",
            "schema": {
              "type": "object",
              "properties": {
                "status": { "type": "string", "description": "new, sent or delivered" }
              }
            }
          }
        }
      }
    }
  }
}
```

## Put it in a website or app

### Add a chat window
Copy the token endpoint from Channels. Anyone who can see this page can use the agent.
<!-- tags: web chat embed website direct line token html style javascript -->
```html
<div id="chat" style="height: 500px"></div>

<script src="https://cdn.botframework.com/botframework-webchat/latest/webchat.js"></script>
<script type="module">
  const tokenEndpoint = "«token-endpoint»";
  const getJson = (url) => fetch(url).then((res) => res.json());

  // the chat address depends on the region of your agent
  const site = tokenEndpoint.split("/powervirtualagents")[0];
  const version = new URL(tokenEndpoint).searchParams.get("api-version");
  const { channelUrlsById } = await getJson(
    `${site}/powervirtualagents/regionalchannelsettings?api-version=${version}`,
  );
  const { token } = await getJson(tokenEndpoint);

  WebChat.renderWebChat({
    directLine: WebChat.createDirectLine({
      token,
      domain: `${channelUrlsById.directline}v3/directline`,
    }),
    styleOptions: { accent: "#0067b8", hideUploadButton: true },
  }, document.getElementById("chat"));
</script>
```

### Tell the agent about the page
Make `Global.plan` first, and turn on "External sources can set values". The name in the event must match, without `Global.`.
<!-- tags: web chat context variable pass url query store event start -->
```js
const store = WebChat.createStore({}, ({ dispatch }) => (next) => (action) => {
  if (action.type === "DIRECT_LINE/CONNECT_FULFILLED") {
    dispatch({
      type: "WEB_CHAT/SEND_EVENT",
      payload: {
        name: "pvaSetContext",
        value: { «plan»: "pro" },
      },
    });
  }
  return next(action);
});

// then add it to the chat window: WebChat.renderWebChat({ directLine, store }, ...)
// in an iframe, add it to the address instead: ...?«plan»=pro
```

### Keep the web chat secret on the server
In Settings, Security, Web channel security, turn on "Require secured access" and copy a secret.
<!-- tags: direct line token generate secret node express backend security -->
```js
import express from "express";

const app = express();

app.post("/chat-token", async (req, res) => {
  const reply = await fetch("https://directline.botframework.com/v3/directline/tokens/generate", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.DIRECT_LINE_SECRET}` },
  });
  if (!reply.ok) return res.sendStatus(502);

  const { token, expires_in } = await reply.json();
  res.json({ token, expires_in });
});

app.listen(3000);
```

### Talk to the agent from code
Copy the connection string from Channels, App. The app registration needs `CopilotStudio.Copilots.Invoke`.
<!-- tags: agents sdk client node javascript msal token conversation stream app -->
```js
import { PublicClientApplication } from "@azure/msal-node";
import { Activity } from "@microsoft/agents-activity";
import { CopilotStudioClient } from "@microsoft/agents-copilotstudio-client";

const settings = { directConnectUrl: "«connection-string»" };

const login = new PublicClientApplication({
  auth: { clientId: "«client-id»", authority: "https://login.microsoftonline.com/«tenant-id»" },
});
const { accessToken } = await login.acquireTokenByDeviceCode({
  scopes: [CopilotStudioClient.scopeFromSettings(settings)],
  deviceCodeCallback: ({ message }) => console.log(message),
});

const agent = new CopilotStudioClient(settings, accessToken);
await agent.startConversationAsync();

const question = Activity.fromObject({ type: "message", text: "«Where is my order?»" });
for await (const reply of agent.sendActivityStreaming(question)) {
  if (reply.type === "message") console.log(reply.text);
}
```

## Manage and test

### Edit an agent as files
Needs the Power Platform CLI. The Copilot Studio extension for VS Code does the same with buttons.
<!-- tags: pac cli clone pull push sync git source control vs code workspace -->
```bash
pac auth create --environment "«HR-Dev»"
pac copilot list

pac copilot clone --bot «agent-id» --output-dir «my-agent»
cd "«my-agent»/«My Agent»"    # the folder has the agent's name

pac copilot pull      # get changes made in the browser
pac copilot push      # send yours to the agent
pac copilot publish --bot «agent-id»
```

### Move an agent to another environment
Add the agent to a solution first. Publish it again after the import.
<!-- tags: pac solution export import alm deploy production managed zip pipeline -->
```bash
pac auth create --name dev --environment "«HR-Dev»"
pac auth create --name prod --environment "«HR-Prod»"

pac auth select --name dev
pac solution export --name «HrAgent» --path «HrAgent».zip --managed

pac auth select --name prod
pac solution import --path «HrAgent».zip --publish-changes
```

### Build agents from your AI tool
This lets GitHub Copilot, or another MCP client, work with your agents. Save it as `.vscode/mcp.json`.
<!-- tags: mcp server vs code github copilot cli create manage -->
```json
{
  "servers": {
    "copilot-studio-mcp": {
      "command": "npx",
      "args": ["-y", "@microsoft/copilot-studio-mcp@latest"]
    }
  }
}
```

### Run your test sets
Make a test set in the Evaluation tab first. `TOKEN` is a Power Platform API token.
<!-- tags: evaluation api rest curl automate quality score ci | task: test -->
```bash
BOT=https://api.powerplatform.com/copilotstudio/environments/«environment-id»/bots/«agent-id»
API=api/makerevaluation
VERSION=api-version=2024-10-01

curl -H "Authorization: Bearer $TOKEN" "$BOT/$API/testsets?$VERSION"

curl -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{}' "$BOT/$API/testsets/«test-set-id»/run?$VERSION"

curl -H "Authorization: Bearer $TOKEN" "$BOT/$API/testruns/«run-id»?$VERSION"
```

### Find problems in the logs
Connect Application Insights in Settings, Advanced. Then run this in its Logs page.
<!-- tags: kql kusto application insights telemetry errors topics analytics monitor -->
```kql
customEvents
| where timestamp > ago(7d)
| where customDimensions["designMode"] == "False"    // skip the test pane
| summarize events = count(), people = dcount(user_Id) by name
| order by events desc

// your own events, from LogCustomTelemetryEvent
customEvents
| where name == "«AgentError»"
| project timestamp, customDimensions
```
