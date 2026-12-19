// Owner-reviewed evergreen writing. Dates are intentionally omitted until a release date is recorded.
export type Editorial = {
  title: string; kind: "article" | "answer"; path: string; description: string; searchTitle: string;
  body: string[]; links: { text: string; href: string }[];
  topic?: string; terms?: string; shortAnswer?: string;
};
export const editorial: Editorial[] = [
  {
    "title": "When an AI workflow times out, did the work happen?",
    "kind": "article",
    "body": [
      "Treat a timeout as an unknown outcome, not a failed action. Imagine an AI workflow asks a billing system to create an invoice and never gets a reply. The invoice may have failed, or it may already exist and the reply was lost. Retrying without checking which happened can issue the invoice twice.",
      "I’d design around the business event rather than the green tick in the workflow tool. If the task is to issue one invoice, the meaningful outcome is finding that invoice in the billing system with the expected reference. Knowing that an HTTP request was sent tells you much less.",
      "### Give the workflow a stable reference",
      "Assign a reference that stays the same when a run retries. Store it before sending the request. If the destination supports an idempotency key, send the same key on the retry under its API contract. If it supports lookup by reference, check what it recorded before deciding what to do next. A retry is safe only when you know how the destination handles repeated requests. [Microsoft Azure Architecture Center: Retry pattern](https://learn.microsoft.com/azure/architecture/patterns/retry)",
      "### Give operators an honest status",
      "I’d show three outcomes: **confirmed**, **not confirmed yet**, and **needs review**. If the billing system confirms the matching invoice, close the run and keep the invoice reference. If the lookup is delayed, keep the work open and retry the lookup. If the destination offers no reliable way to confirm the action, pause before making a second write and put an operator in charge of the decision.",
      "### Test the failure that looks like success from one side",
      "In a sandbox, make the destination save the invoice and deliberately drop its reply. Restart the worker. Check that there is still only one invoice and the run doesn’t show a completed result until the destination confirms it. Repeat with a late reply. You’ll learn more from this failure than from ten clean demos.",
      "### Reconcile before choosing a second write",
      "Illustrative incident: an invoice request for billing reference INV-481 has timed out. The lookup finds one invoice, but its amount differs from the accepted quote. That is not a success and it is not a cue to create another invoice. Hold the workflow, show the discrepancy and give billing the reference and the expected amount. A lookup that returns nothing immediately is also not proof of failure if the destination updates its search index later.",
      "### Make the retry rule explicit",
      "Write down which actions can be repeated safely, which records can be looked up and how long the destination keeps its idempotency keys. Keep the same reference and payload together. If a corrected amount or customer is required, apply the system’s correction process rather than reusing an old key to mean a new invoice. Give reconciliation a deadline and an owner so uncertain work doesn’t disappear into a queue.",
      "Before launch, write one completion rule for each action the workflow can take. Name the system that proves completion, who owns an exception, and when the workflow stops retrying."
    ],
    "path": "/blog/ai-workflow-outcome-verification",
    "description": "How to tell whether an AI workflow completed an action after a timeout without creating duplicate invoices or tickets.",
    "searchTitle": "How to Verify AI Workflow Outcomes After a Timeout | Fasih ur Rehman",
    "links": [
      {
        "text": "When should a business AI agent ask a person for approval?",
        "href": "/blog/when-should-ai-agents-ask-for-approval"
      },
      {
        "text": "How to tell whether an API request completed",
        "href": "/blog/api-accepted-vs-completed"
      },
      {
        "text": "Artificial intelligence",
        "href": "/domains/ai-ml"
      },
      {
        "text": "Case studies",
        "href": "/case-studies"
      }
    ]
  },
  {
    "title": "Device as a Service: design the return before the first delivery",
    "kind": "article",
    "body": [
      "Design the return before accepting the first order. A device that arrives but cannot be used, or a returned device that nobody can match to its contract, exposes gaps that a polished ordering page won’t catch.",
      "When I think about Device as a Service, I map five handoffs: **demand, quote to order, delivery, in-life support and exit**. Each needs an owner and an event that tells the next team it can begin. Those handoffs are more useful than a wall of features.",
      "### Specify what happens when the quote changes",
      "Record who needs the device, what workload it must support, which locations it must reach and what support is included. At quote acceptance, freeze the agreed configuration, price and service terms. If stock changes later, make the substitution visible and request approval instead of silently changing the order.",
      "### Track delivery and readiness separately",
      "The courier knows when a box arrived. IT knows whether the device has been enrolled and made available to the employee. Record those events separately. For a managed Windows fleet, Microsoft’s Autopilot documentation is an example of how enrollment and policy play a role across assignment and reuse, but deployment tools don’t replace order or asset tracking. [Microsoft Learn: Windows Autopilot Reset](https://learn.microsoft.com/en-us/windows/deployment/windows-autopilot/windows-autopilot-reset)",
      "### Design the exit while writing the contract",
      "Define who triggers a return, what gets checked at handover and which party keeps the evidence that data was handled appropriately. Decide how damaged or missing units are treated. Where a buyback applies, keep the original asset record linked to pickup, assessment and settlement.",
      "### Model the device record across teams",
      "Illustrative rollout: an employee orders a standard laptop and the agreed model is unavailable after quote acceptance. Keep the original commercial line and its approval history. Record the proposed substitute separately, check the support and compatibility terms, and obtain required approval before changing what ships. At dispatch, bind the actual serial number to the accepted line; at handover, record delivery and enrollment as separate outcomes.",
      "### Rehearse a normal return and an exception",
      "For media handling, the [NIST Guidelines for Media Sanitization](https://csrc.nist.gov/pubs/sp/800/88/r2/final) describe selecting controls based on the sensitivity of the information and the media. Use the guidance to inform your own evidence requirements; a collection scan by itself is not evidence that data was sanitized.",
      "Before launch, run one scheduled refresh and one lost-device or disputed-condition scenario. Ask operations to show which serial was assigned, whether a replacement is usable, who now has custody and whether the return is closed or disputed. If a return was collected but evidence is missing, record that exception without marking the asset as settled. Keep service readiness, custody and commercial settlement distinct.",
      "For the pilot, measure time from confirmed delivery to ready-to-use and from return request to closed asset record. Select one test order today and trace its identifiers through both metrics before scheduling a rollout."
    ],
    "path": "/blog/device-as-a-service-lifecycle",
    "description": "How an enterprise Device as a Service offer moves from demand and quoting to onboarding, support, returns and buyback.",
    "searchTitle": "Device as a Service: The Enterprise Device Lifecycle | Fasih ur Rehman",
    "links": [
      {
        "text": "Is Device as a Service just leasing?",
        "href": "/blog/device-as-a-service-vs-leasing"
      },
      {
        "text": "Where lead-to-order meets order-to-delivery",
        "href": "/blog/lead-to-order-vs-order-to-delivery"
      },
      {
        "text": "Device as a Service",
        "href": "/domains/telecom"
      },
      {
        "text": "Enterprise architecture",
        "href": "/domains/enterprise-ict"
      }
    ]
  },
  {
    "title": "When should a business AI agent ask a person for approval?",
    "kind": "answer",
    "body": [
      "**My answer:** I’d make approval depend on the action and its consequences. An agent can prepare a quote, sort a ticket or summarize a conversation without asking every time. If it’s about to send a binding quote, issue a refund or change access, I’d put a person in the loop until there’s a clear policy for safe cases.",
      "An approval screen should say what will happen, who or what it affects, what evidence the agent used and what can be reversed. “Approve AI recommendation” is not enough for someone to make a decision. I’d also give the operator a way to edit or reject the proposed action and record what they chose.",
      "### Give the approver a decision, not a rubber stamp",
      "Illustrative refund: show the amount, currency, order, reason, policy version and what will happen next. Let the person approve, edit or reject. If the account, amount or policy changes after approval, ask again before execution. Start by listing the actions your agent can actually take, and name which of them must never run without approval."
    ],
    "path": "/blog/when-should-ai-agents-ask-for-approval",
    "description": "A practical approval rule for AI agents that send messages, change records or take operational actions.",
    "searchTitle": "When should a business AI agent ask a person for approval? | Fasih ur Rehman",
    "links": [
      {
        "text": "When an AI workflow times out, did the work happen?",
        "href": "/blog/ai-workflow-outcome-verification"
      }
    ]
  },
  {
    "title": "Is Device as a Service just leasing?",
    "kind": "answer",
    "body": [
      "**My answer:** Leasing typically describes how the business pays for the hardware over time. Device as a Service describes the broader offer when the supplier also takes responsibility for agreed parts of the lifecycle, such as provisioning, support, refresh or returns. Offers differ; the name alone won’t tell you what is included.",
      "I’d compare them using a real scenario: a device fails on a busy day and an employee needs a replacement. Who handles the ticket, who supplies the replacement, and what response or restoration time is in the contract? If both offers leave that work to your IT team, the label matters less than the terms.",
      "### Ask both vendors to price the same incident",
      "Put one failed laptop into both quotes. Ask who supplies a loaner, whether travel or accidental damage is excluded, who is responsible for data at return and what happens if a device is missing. Compare the monthly price alongside those obligations and any end-of-term charges. If the vendor can’t point to the written commitment, don’t score it as an included service."
    ],
    "path": "/blog/device-as-a-service-vs-leasing",
    "description": "How Device as a Service differs from device leasing, and which contract terms to compare.",
    "searchTitle": "Is Device as a Service just leasing? | Fasih ur Rehman",
    "links": [
      {
        "text": "Device as a Service: design the return before the first delivery",
        "href": "/blog/device-as-a-service-lifecycle"
      }
    ]
  },
  {
    "title": "How is a product architect different from a project manager?",
    "kind": "answer",
    "body": [
      "**My answer:** A product architect decides how a product’s capabilities, rules and integrations should fit together. A project manager makes the work deliverable: who owns it, what depends on what, what is at risk and when it can go live. One person can do both, but the responsibilities are different.",
      "In a device-ordering product, an architecture decision is what should happen when a customer accepts a quote but the model goes out of stock. A delivery decision is whether the team can ship the substitution path this release, who will test it and how support will handle exceptions if it isn’t ready. I want both decisions recorded, so an unresolved design question doesn’t get mistaken for a delivery delay.",
      "### Capture the two decisions separately",
      "Use two acceptance checks on the same example. Product: no replacement ships without the required commercial approval. Delivery: a named owner has tested that path with support, and the release plan says what happens if approval is unavailable. Titles vary across companies; these artifacts reveal who is doing the work more reliably than the title does."
    ],
    "path": "/blog/product-architect-vs-project-manager",
    "description": "The difference between product architecture and project management, with an enterprise rollout example.",
    "searchTitle": "How is a product architect different from a project manager? | Fasih ur Rehman",
    "links": [
      {
        "text": "Career",
        "href": "/career"
      },
      {
        "text": "Case studies",
        "href": "/case-studies"
      }
    ]
  },
  {
    "title": "What should an AI handoff to a human actually include?",
    "kind": "article",
    "body": [
      "A handoff is complete when a person can continue the customer’s case without starting over, not when a ticket leaves the bot’s queue. If the next agent asks for the order number again, the transfer happened but the working context didn’t travel.",
      "The first thing I’d measure is how often a customer has to repeat information after a transfer. A handoff with a low wait time can still feel slow if the customer has to explain the whole issue again.",
      "### Carry the customer’s question and the system’s evidence",
      "In a support inbox, I’d give the next agent four pieces of information: what the customer wants, which facts are verified, what the assistant already tried, and why the case needs a person. Keep the original conversation a tap away. If the assistant inferred something, label it as an inference instead of slipping it into the verified facts.",
      "Take a delayed delivery. A useful handoff says the customer asked when it would arrive, the tracking service last reported a depot scan yesterday, and the assistant didn’t change the address or offer compensation. The agent can review the evidence and decide what to do next.",
      "### Change who owns the conversation",
      "As soon as a human takes over, make the owner visible and stop autonomous outgoing replies unless the agent hands control back. Make escalation easy for the customer without requiring them to know an exact keyword. If the queue is closed, tell the customer what can actually happen next instead of implying a person is already there.",
      "### Use a handoff record people can scan",
      "Illustrative case: customer goal, replace a delivered device that will not start; verified, approved order and device serial matched, last contact this morning; attempted, power check completed; unknown, eligibility for a free replacement; requested decision, choose the correct replacement path. Give each verified field a reference or timestamp where possible. Don’t copy passwords, tokens or unnecessary identity data into the summary.",
      "### Verify ownership during the transfer",
      "Test a conversation where the customer sends another message while the case is moving to the human queue. Confirm the message appears once, the customer sees a truthful waiting status, and the automation cannot send a second reply after the human has picked up the conversation. If the queue can’t accept it, show how the case will be followed up and give the team a visible retry or recovery path.",
      "Before rollout, review a small batch of transferred cases with frontline agents. Ask which facts they had to look up again, which customers had to repeat themselves, and whether any automated reply interrupted the human conversation."
    ],
    "path": "/blog/ai-to-human-handoff-customer-support",
    "description": "What to put in an AI handoff so a support agent can take over without asking the customer to start again.",
    "searchTitle": "AI-to-Human Handoff in Customer Support | Fasih ur Rehman",
    "links": [
      {
        "text": "When to require human approval",
        "href": "/blog/when-should-ai-agents-ask-for-approval"
      },
      {
        "text": "Artificial intelligence",
        "href": "/domains/ai-ml"
      }
    ]
  },
  {
    "title": "A better way to choose the first enterprise AI pilot",
    "kind": "article",
    "body": [
      "Start with a frequent, reversible task that one team already knows how to measure. A pilot for every department changes the model, data, workflow and permissions at once; a good demo won’t tell you which part is safe to run.",
      "### Look for a task you can already evaluate",
      "Pick work the team does often enough to give you a baseline. For a service desk, that might mean summarizing incoming tickets and suggesting which queue should handle them. Compare against the current practice: wrong-queue rate, time to assign and escalation rate. Keep the definitions stable during the test.",
      "A poor first pilot is a workflow whose successful outcome is hard to observe, or where a wrong decision causes expensive harm. Take changes to access permissions. The assistant may help prepare a recommendation, but I wouldn’t let it grant access automatically just to make the demo feel more advanced.",
      "### Make the comparison fair",
      "Start in a mode where the assistant produces a recommendation without changing live systems. Show it the messy cases, not just the polished sample tickets. Ask operators to review a meaningful slice of the output and record what they corrected. The team needs to see where the assistant is confidently wrong as well as where it helps.",
      "Decide in advance when the test stops. If routing improves but sensitive data reaches the wrong people, that is a reason to stop, not a detail to defer. If people use the tool but keep redoing its output, measure that extra work instead of calling usage a success.",
      "### Agree what improvement and failure mean before testing",
      "An illustrative service-desk pilot can compare AI-suggested routing with the team’s normal routing on the same labeled sample. Track how often the first queue is correct, the time taken to assign a ticket, and the human time spent correcting the suggestion. Check ambiguous and high-impact cases separately; a good overall average must not hide a dangerous misroute.",
      "### Use the outcome to choose the next release",
      "Name the person who can pause the pilot, the evidence required to restart and what reviewers record at the end of each run. If the assistant reduces routing time but correction effort rises, revise the input rules and repeat the comparison rather than expanding to a second team. For risk-management framing, see the [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework).",
      "Choose one workflow to test next week. Write its owner, baseline, stop trigger and release condition on one page. If those are hard to agree on, the next step is clarifying the workflow, not choosing a model."
    ],
    "path": "/blog/choose-first-enterprise-ai-pilot",
    "description": "Pick an enterprise AI pilot with a named owner, a useful baseline and a clear stop rule before committing to a rollout.",
    "searchTitle": "How to Choose Your First Enterprise AI Pilot | Fasih ur Rehman",
    "links": [
      {
        "text": "NIST AI Risk Management Framework",
        "href": "https://www.nist.gov/itl/ai-risk-management-framework"
      }
    ]
  },
  {
    "title": "What is the difference between lead-to-order and order-to-delivery?",
    "kind": "answer",
    "body": [
      "**My answer:** Lead-to-order turns demand into an accepted commercial commitment. It may include qualification, a quote, approvals and order creation. Order-to-delivery starts from the agreed order and coordinates fulfilment, activation or handover. The boundary matters because a signed quote is not the same event as a device becoming usable.",
      "In a telecom offer, I’d pass the accepted configuration, customer identifiers, delivery locations and agreed service terms into the order once, rather than have fulfilment re-enter them. I’d also define which team owns a mismatch. A stock substitution is a product and commercial decision before it’s a logistics task.",
      "### Define the contract between the stages",
      "Illustrative telecom order: the customer accepts ten devices for two sites. Pass the quote version, line IDs, quantities, service dates, location references and exceptions to fulfillment. If a site is missing, keep the commercial acceptance intact but put fulfillment into a known exception state. Agree on separate timestamps for accepted order and ready for use before reporting turnaround.",
      "For teams comparing interface designs, [TM Forum’s Product Ordering Management API](https://www.tmforum.org/open-digital-architecture/open-apis/product-ordering-management-api-TMF622/v5.0) is an industry reference for product order management, not a requirement to adopt that specific API."
    ],
    "path": "/blog/lead-to-order-vs-order-to-delivery",
    "description": "Where lead-to-order ends and order-to-delivery starts, with an enterprise telecom example.",
    "searchTitle": "What is the difference between lead-to-order and order-to-delivery? | Fasih ur Rehman",
    "links": [
      {
        "text": "Device as a Service",
        "href": "/domains/telecom"
      }
    ]
  },
  {
    "title": "What is the difference between an API accepting a request and completing it?",
    "kind": "answer",
    "body": [
      "**My answer:** When an asynchronous API returns HTTP 202, it acknowledges the request for processing. It doesn’t say that the business action succeeded. [HTTP Semantics: 202 Accepted](https://www.rfc-editor.org/rfc/rfc9110.html#name-202-accepted) The service may expose a status URL or deliver a later event that tells you the actual result. [Microsoft Azure Architecture Center: Asynchronous Request-Reply pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply)",
      "I’d show the customer a status such as **received** as soon as the request is acknowledged and **completed** only when there is confirmation from the system doing the work. If a customer might submit again while they wait, show the request reference and expected next update. A user clicking twice because the interface looks frozen is a design issue as much as an API issue.",
      "### Define the status the user can act on",
      "Illustrative example: a device replacement API returns HTTP 202 and gives the customer request R-481. Show “request received” and use the documented status mechanism to watch for fulfillment, failure or cancellation. Don’t show “shipped” until the fulfillment record confirms it. If the status check itself times out, keep the outcome unknown and reconcile the same request ID rather than asking the user to submit again."
    ],
    "path": "/blog/api-accepted-vs-completed",
    "description": "Why an HTTP 202 response doesn’t mean a customer order or workflow has finished.",
    "searchTitle": "What is the difference between an API accepting a request and completing it? | Fasih ur Rehman",
    "links": [
      {
        "text": "When an AI workflow times out, did the work happen?",
        "href": "/blog/ai-workflow-outcome-verification"
      }
    ]
  },
  {
    "title": "What evidence should an AI audit trail keep?",
    "kind": "answer",
    "body": [
      "**My answer:** I want an audit trail to answer five questions: what triggered the action, what the assistant proposed, which rule or person approved it, what the system actually did and what confirmed the outcome. A chat transcript may help, but it doesn’t replace the event record.",
      "For example, if an assistant recommends sending a replacement device, keep the case reference, the relevant policy version, the approving role and the resulting order ID. You don’t need to put every line of the customer’s conversation into the log. Decide who can read the audit trail, what fields need redaction and when the record expires. An audit log mustn’t become a second, less controlled copy of customer data.",
      "### Reconstruct an action without storing everything",
      "Illustrative record: case C-81 → proposed replacement → policy v3 and authorized approver → replacement order R-291 → order system confirmation. Add timestamps and references so reviewers can distinguish a proposal from an actual change. Before launch, ask an auditor to reconstruct one approved case and one rejected case using only the authorized record. If they need raw customer messages by default, revisit the record design.",
      "When choosing fields to exclude, the [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) lists examples such as access tokens, passwords and sensitive personal data. Record the evidence you need, not credentials or full transcripts."
    ],
    "path": "/blog/what-an-ai-audit-trail-should-record",
    "description": "What to log so a person can reconstruct an AI-assisted business decision without retaining unnecessary personal data.",
    "searchTitle": "What evidence should an AI audit trail keep? | Fasih ur Rehman",
    "links": [
      {
        "text": "When should a business AI agent ask a person for approval?",
        "href": "/blog/when-should-ai-agents-ask-for-approval"
      },
      {
        "text": "NIST AI Risk Management Framework",
        "href": "https://www.nist.gov/itl/ai-risk-management-framework"
      }
    ]
  },
  {
    "title": "Which quote did the customer actually accept?",
    "kind": "article",
    "body": [
      "Store the version the customer accepted, not a link to whatever quote happens to be current. Without a version boundary, a sales edit can quietly change the configuration, price or service terms that fulfillment thinks it should deliver.",
      "### Separate the proposal from the accepted commitment",
      "Each revision needs its own identifier and a record of the commercial terms that changed. In an illustrative device order, revision 2 includes an on-site support tier, but revision 3 changes it to remote support. Both records can exist; only the accepted one should create the fulfillment instruction. Capture the accepting party, time and approved revision, and keep any expiration rule visible before acceptance.",
      "### Handle a substitution as a decision",
      "Suppose stock is short after rev 2 is accepted. Do not replace the configured model inside the accepted snapshot. Record the proposed substitute, check whether it meets the agreed requirements and route changes to the person who can approve them. Keep the original order reference while tracking the amendment separately. For an industry example of product-order structures rather than a universal operating rule, see the [TM Forum Product Ordering Management API](https://www.tmforum.org/open-digital-architecture/open-apis/product-ordering-management-api-TMF622/v5.0).",
      "### Test the race before launching",
      "Open the same quote in two sessions. Revise the quote in the first and try accepting the previous version in the second. The intended result is explicit: accept the displayed version if still valid, or explain why it must be refreshed. Then retry acceptance for the same version. Check that only one order was created and that the downstream team can see exactly what was agreed."
    ],
    "path": "/blog/quote-versions-in-enterprise-ordering",
    "description": "A product design for preserving quote versions, approving substitutions and handing accepted terms to fulfillment.",
    "searchTitle": "Which quote did the customer actually accept? | Fasih ur Rehman",
    "links": [
      {
        "text": "Where lead-to-order meets delivery",
        "href": "/blog/lead-to-order-vs-order-to-delivery"
      },
      {
        "text": "When an edit becomes a change order",
        "href": "/blog/when-to-use-a-change-order"
      }
    ],
    "topic": "Telecom & devices",
    "terms": "quote version acceptance SKU substitution commercial baseline reprice"
  },
  {
    "title": "When is a delivered device actually ready?",
    "kind": "article",
    "body": [
      "Do not measure a device program by boxes delivered alone. In a managed rollout the relevant question is whether the named employee can use the service they were promised, including the access and policies needed for their job.",
      "### Publish a short readiness checklist",
      "Treat delivery, enrollment, policy application and assignment as distinct signals. A reasonable checklist for an illustrative rollout is: serial matches the accepted order; device is assigned to the right user; the required management profile is applied; the user has the access needed for initial sign-in; support can see the asset. These gates vary by workload. [Microsoft’s Windows Autopilot overview](https://learn.microsoft.com/en-us/autopilot/overview) describes one approach to device setup and preconfiguration; it does not decide your business readiness standard.",
      "### Give each exception an owner",
      "Consider a laptop that is delivered and enrolled but cannot reach the VPN. Show the last confirmed state and assign the access issue to the team that can fix it. Avoid resetting the entire device journey just because one dependency failed. Make a blocked gate clear to the employee and separate device availability from availability of a particular application.",
      "### Report usable delivery alongside dispatch",
      "Record how long it takes to move from confirmed delivery to readiness, and count units stuck at each gate. For a small pilot, inspect the longest delays as well as the median. Before expanding, run one clean handoff and one failed access handoff with support and verify their queues match what the employee was told."
    ],
    "path": "/blog/readiness-gates-for-device-activation",
    "description": "How to structure device readiness gates, own exceptions and report what users can use.",
    "searchTitle": "When is a delivered device actually ready? | Fasih ur Rehman",
    "links": [
      {
        "text": "The full device lifecycle",
        "href": "/blog/device-as-a-service-lifecycle"
      },
      {
        "text": "A useful readiness signal",
        "href": "/blog/what-proves-device-readiness"
      }
    ],
    "topic": "Telecom & devices",
    "terms": "activation equipment provisioning enrollment readiness adoption telemetry"
  },
  {
    "title": "How to recover a workflow that only half finished",
    "kind": "article",
    "body": [
      "An interrupted workflow may leave behind real commitments. Decide which actions can be completed, which can be offset and which require human review. Simply rerunning or restoring everything can undo legitimate work that happened in the meantime.",
      "### Record effects, not just step names",
      "In an illustrative device replacement flow, inventory was reserved and the support case was moved forward, but the courier rejected the pickup request. Record the reservation ID, case state and carrier failure. Verify before proceeding: if the carrier already assigned a pickup, continue from the known state instead of guessing based on the workflow pointer.",
      "### Design compensation as a separate operation",
      "Releasing the reservation may be the correct response if pickup can’t be booked, but check that another operator hasn’t reallocated it meanwhile. Some actions can’t be reversed cleanly: a customer notification can be followed by a correction, but it cannot be unsent. [Microsoft’s Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction) recommends planning compensation for work across systems rather than assuming the entire process can be rolled back like one database transaction.",
      "### Test recovery when recovery itself fails",
      "Try an already-completed booking, a denied reservation release and an unavailable dependency. Verify the workflow records what is known, can retry a safe compensation without duplicating effects, and gives operators a specific next action after escalation. Before launch, assign real owners to the operations that cannot repair themselves."
    ],
    "path": "/blog/recovering-partial-workflow-changes",
    "description": "A decision guide for continuing, compensating or escalating partial workflow changes.",
    "searchTitle": "How to recover a workflow that only half finished | Fasih ur Rehman",
    "links": [
      {
        "text": "Verify an uncertain outcome before a retry",
        "href": "/blog/ai-workflow-outcome-verification"
      },
      {
        "text": "What a compensating action can do",
        "href": "/blog/what-is-workflow-compensation"
      }
    ],
    "topic": "AI & automation",
    "terms": "compensate recover partial failure rollback reversal operation remediate"
  },
  {
    "title": "Which metric shows whether AI support helped?",
    "kind": "article",
    "body": [
      "Start with whether people got their problem solved, not whether the assistant kept them out of a human queue. A bot can contain a conversation because the user left, because the issue was resolved, or because escalation was too hard. Those are different reporting outcomes.",
      "### Define the unit and the confirmation",
      "Pick a case type and a measurement window. For an illustrative service desk pilot, success might mean a password reset that the customer confirms, or a documented fix with a successful sign-in signal where that signal is available and appropriate. Count unresolved exits separately. Use only evidence your team can actually see, and describe any cases you cannot confidently classify.",
      "### Pair speed with rework",
      "Measure time to first useful action, then pair it with repeat contact or reopening for the same issue, and sample for incorrect answers. Compare the current process with the pilot on the same categories and include time the receiving human spent correcting the bot’s record. Use measures the support owner can connect to a decision. [Google’s SRE guidance on service-level objectives](https://sre.google/sre-book/service-level-objectives/) offers a useful distinction between the metric you measure and the target you set.",
      "### Decide what the dashboard should trigger",
      "If first response gets faster while reopenings rise, inspect a sample by issue type before scaling. If the bot delays escalations that should have been immediate, change routing and retest that slice independently. Agree on a weekly review owner and a stop rule for harmful cases before the assistant starts influencing live routing."
    ],
    "path": "/blog/measuring-ai-support-outcomes",
    "description": "A measurement plan that separates bot containment from resolved work and repeat contacts.",
    "searchTitle": "Which metric shows whether AI support helped? | Fasih ur Rehman",
    "links": [
      {
        "text": "What a handoff should contain",
        "href": "/blog/ai-to-human-handoff-customer-support"
      },
      {
        "text": "Read the containment rate correctly",
        "href": "/blog/is-ai-support-containment-resolution"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "service desk measurement containment reopened repeat contact resolution handle time"
  },
  {
    "title": "When should an order edit become a change order?",
    "kind": "answer",
    "body": [
      "**My answer:** Use a tracked amendment when an edit changes something the buyer agreed to, such as the model, quantity, price or service obligation. Keep clerical corrections traceable without treating them as new commercial commitments.",
      "### Check which promises change",
      "Illustrative case: correcting a contact’s spelling need not reopen the price. Replacing an approved model with a different warranty does. Compare the proposed revision with the accepted snapshot, notify the appropriate owner and require the agreed approval before releasing the amended instruction."
    ],
    "path": "/blog/when-to-use-a-change-order",
    "description": "A boundary between housekeeping edits and changes that affect accepted commercial terms.",
    "searchTitle": "When should an order edit become a change order? | Fasih ur Rehman",
    "links": [
      {
        "text": "Design quote versions for enterprise orders",
        "href": "/blog/quote-versions-in-enterprise-ordering"
      }
    ],
    "topic": "Telecom & devices",
    "terms": "order amendment quote accepted change scope",
    "shortAnswer": "Use a tracked amendment when an edit changes something the buyer agreed to, such as the model, quantity, price or service obligation. Keep clerical corrections traceable without treating them as new commercial commitments."
  },
  {
    "title": "What’s the simplest evidence a managed device is ready?",
    "kind": "answer",
    "body": [
      "**My answer:** A useful minimum is that the device is linked to the intended user, has its required controls and can be used for the job it was issued for. An arrival scan alone does not show that.",
      "### Test a role-specific task",
      "For an illustrative field worker, check that the device enrolled under the expected identity and opens the approved field application. A receipt says where the box is; enrollment records and a tested role-specific task say more about readiness. [Microsoft Windows Autopilot overview](https://learn.microsoft.com/en-us/autopilot/overview) describes one Windows provisioning approach."
    ],
    "path": "/blog/what-proves-device-readiness",
    "description": "How to choose a practical readiness signal beyond arrival or warehouse dispatch.",
    "searchTitle": "What’s the simplest evidence a managed device is ready? | Fasih ur Rehman",
    "links": [
      {
        "text": "Readiness gates for managed devices",
        "href": "/blog/readiness-gates-for-device-activation"
      }
    ],
    "topic": "Telecom & devices",
    "terms": "proof readiness enrollment serial device ready employee access",
    "shortAnswer": "A useful minimum is that the device is linked to the intended user, has its required controls and can be used for the job it was issued for. An arrival scan alone does not show that."
  },
  {
    "title": "What is a compensating action in a workflow?",
    "kind": "answer",
    "body": [
      "**My answer:** It is a new action that offsets the effect of a completed step, such as releasing a reservation that is no longer needed. It is not necessarily a return to the exact prior state.",
      "### Check before reversing",
      "If fulfillment reserved a device but booking failed, confirm whether the reservation is still active and reached no shipment before releasing it. If the customer already received a notice, send a correction instead of pretending the first message never happened. See [Microsoft’s Compensating Transaction pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)."
    ],
    "path": "/blog/what-is-workflow-compensation",
    "description": "The difference between compensating for a real side effect and assuming an entire workflow can roll back.",
    "searchTitle": "What is a compensating action in a workflow? | Fasih ur Rehman",
    "links": [
      {
        "text": "Recover a partially completed workflow",
        "href": "/blog/recovering-partial-workflow-changes"
      }
    ],
    "topic": "AI & automation",
    "terms": "compensating transaction undo workflow reservation refund rollback",
    "shortAnswer": "It is a new action that offsets the effect of a completed step, such as releasing a reservation that is no longer needed. It is not necessarily a return to the exact prior state."
  },
  {
    "title": "Is AI support containment the same as resolution?",
    "kind": "answer",
    "body": [
      "**My answer:** No. Containment usually describes whether a conversation stayed outside a human queue under your measurement rules. Resolution asks whether the actual issue was fixed.",
      "### Spot-check contained cases",
      "Separate confirmed resolutions from unanswered exits and cases that reopen. For example, leaving a chat after an irrelevant reply should not count as a verified fix. Use a defined follow-up window and describe gaps where neither customer confirmation nor system evidence is available."
    ],
    "path": "/blog/is-ai-support-containment-resolution",
    "description": "How to distinguish issues solved by automation from conversations that never reached a human.",
    "searchTitle": "Is AI support containment the same as resolution? | Fasih ur Rehman",
    "links": [
      {
        "text": "Measure outcomes in AI support",
        "href": "/blog/measuring-ai-support-outcomes"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "deflection containment resolution support escalations reopen",
    "shortAnswer": "No. Containment usually describes whether a conversation stayed outside a human queue under your measurement rules. Resolution asks whether the actual issue was fixed."
  },
  {
    "title": "Is a trace ID the same as a business operation ID?",
    "kind": "answer",
    "body": [
      "**My answer:** No. A trace ID identifies a technical trace. A business operation ID identifies the action the customer or operator is tracking, which may span multiple technical attempts or traces.",
      "### Keep both, with different lifetimes",
      "Use a stable replacement-request ID across retries and link it to separate attempt traces. Support can look up the replacement; engineers can diagnose individual calls. [OpenTelemetry’s trace model](https://opentelemetry.io/docs/concepts/signals/traces/) describes traces and spans, not how your business should identify an order or request."
    ],
    "path": "/blog/operation-id-vs-trace-id",
    "description": "When an operation reference and a telemetry trace serve different jobs.",
    "searchTitle": "Is a trace ID the same as a business operation ID? | Fasih ur Rehman",
    "links": [
      {
        "text": "Recover a partially completed workflow",
        "href": "/blog/recovering-partial-workflow-changes"
      }
    ],
    "topic": "AI & automation",
    "terms": "trace correlation business operation ID observability telemetry spans",
    "shortAnswer": "No. A trace ID identifies a technical trace. A business operation ID identifies the action the customer or operator is tracking, which may span multiple technical attempts or traces."
  },
  {
    "title": "When should a human approval expire?",
    "kind": "answer",
    "body": [
      "**My answer:** Require fresh approval if an agreed time limit passes or the material details of the action change. Approval of one amount or recipient is not approval of a different one.",
      "### Bind approval to what was seen",
      "Illustrative refund: approved amount 75, invoice A-11, customer C-22. If the workflow proposes 95 or changes the recipient, block execution and show what changed. Use [NIST’s AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) for broader governance framing; time limits and material-change rules are your policy decisions."
    ],
    "path": "/blog/when-human-approval-expires",
    "description": "Rules for treating approval as specific to the action reviewed, not a permanent permission.",
    "searchTitle": "When should a human approval expire? | Fasih ur Rehman",
    "links": [
      {
        "text": "When a business agent should ask for approval",
        "href": "/blog/when-should-ai-agents-ask-for-approval"
      }
    ],
    "topic": "AI & automation",
    "terms": "approval expiration material change scope stale permission refund",
    "shortAnswer": "Require fresh approval if an agreed time limit passes or the material details of the action change. Approval of one amount or recipient is not approval of a different one."
  },
  {
    "title": "Does retrying an API make the action idempotent?",
    "kind": "answer",
    "body": [
      "**My answer:** No. Retrying means making another attempt. Idempotency concerns whether repeating the same request has the intended effect of doing it once. Verify what your endpoint actually guarantees.",
      "### Rehearse a lost response",
      "Try repeating a request after a sandbox task completes but loses its reply. Inspect the resulting record, not just the HTTP code. The [HTTP Semantics standard on idempotent methods](https://www.rfc-editor.org/rfc/rfc9110.html#name-idempotent-methods) defines method semantics; an application’s idempotency keys, expiry window and replay behavior are separate contract details."
    ],
    "path": "/blog/workflow-retry-vs-idempotency",
    "description": "Why a retry policy and a guarantee about repeated business effects are separate.",
    "searchTitle": "Does retrying an API make the action idempotent? | Fasih ur Rehman",
    "links": [
      {
        "text": "Verify an uncertain AI workflow outcome",
        "href": "/blog/ai-workflow-outcome-verification"
      }
    ],
    "topic": "AI & automation",
    "terms": "retry idempotency POST duplicate request repeated safe replay",
    "shortAnswer": "No. Retrying means making another attempt. Idempotency concerns whether repeating the same request has the intended effect of doing it once. Verify what your endpoint actually guarantees."
  },
  {
    "title": "When should an API use If-Match?",
    "kind": "answer",
    "body": [
      "**My answer:** Use it when an update must only apply to the version the caller reviewed. The API can refuse the change if the version no longer matches instead of overwriting a newer record.",
      "### Make the conflict visible",
      "If two sales staff update the same quote, show the second editor what changed and let them reconcile it rather than repeating their edit over the new version. [HTTP Semantics: If-Match](https://www.rfc-editor.org/rfc/rfc9110.html#name-if-match) defines the conditional header; it does not define your quote approval policy."
    ],
    "path": "/blog/when-api-needs-if-match",
    "description": "How conditional updates protect someone from overwriting a version they did not review.",
    "searchTitle": "When should an API use If-Match? | Fasih ur Rehman",
    "links": [
      {
        "text": "Keep accepted quote versions distinct",
        "href": "/blog/quote-versions-in-enterprise-ordering"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "if match etag optimistic concurrency precondition lost update version",
    "shortAnswer": "Use it when an update must only apply to the version the caller reviewed. The API can refuse the change if the version no longer matches instead of overwriting a newer record."
  },
  {
    "title": "What should a pending status tell the customer?",
    "kind": "answer",
    "body": [
      "**My answer:** Say what was received, what is known, and what the customer can do next. Include a reference if useful. Do not promise a completion time you cannot support.",
      "### Show progress without forcing another click",
      "For example: “Request R-481 received. We’re checking device availability. Keep this reference if you need help.” Treat timeout or failure as separate states. [W3C guidance on status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) explains why important status changes should be available to assistive technology without moving focus."
    ],
    "path": "/blog/actionable-pending-status",
    "description": "How to describe an asynchronous action without implying a successful outcome.",
    "searchTitle": "What should a pending status tell the customer? | Fasih ur Rehman",
    "links": [
      {
        "text": "What an accepted API request actually means",
        "href": "/blog/api-accepted-vs-completed"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "pending status message progress reference ETA accessible update",
    "shortAnswer": "Say what was received, what is known, and what the customer can do next. Include a reference if useful. Do not promise a completion time you cannot support."
  },
  {
    "title": "Should a support handoff log the full conversation?",
    "kind": "answer",
    "body": [
      "**My answer:** Not by default. Pass the facts needed to continue, the next decision, and an access-controlled link to the underlying case if more context is necessary.",
      "### Separate summaries from raw evidence",
      "For a lost-device case, include the case reference, confirmed device serial and recovery request. Keep payment details, passwords and tokens out. The [OWASP Logging Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) provides examples of sensitive values that should not be directly recorded in ordinary logs."
    ],
    "path": "/blog/what-to-log-at-handoff",
    "description": "How to preserve useful context without duplicating sensitive data across tools.",
    "searchTitle": "Should a support handoff log the full conversation? | Fasih ur Rehman",
    "links": [
      {
        "text": "Design an AI-to-human handoff",
        "href": "/blog/ai-to-human-handoff-customer-support"
      }
    ],
    "topic": "AI & automation",
    "terms": "handoff logging redaction transcript privacy minimal support context",
    "shortAnswer": "Not by default. Pass the facts needed to continue, the next decision, and an access-controlled link to the underlying case if more context is necessary."
  },
  {
    "title": "What’s a useful guardrail for AI ticket routing?",
    "kind": "answer",
    "body": [
      "**My answer:** Define which cases must bypass automation, and make uncertain cases land in a real, staffed queue. A confidence score is not a replacement for a policy decision.",
      "### Test an exception on purpose",
      "In an illustrative pilot, always send suspected account takeover to the security queue and route contradictory case details to triage. Test a missed high-priority case as well as normal assignments. Use [NIST’s AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) as governance guidance, not as a claim that it mandates a particular queue or threshold."
    ],
    "path": "/blog/what-is-a-routing-guardrail",
    "description": "A simple operating rule for uncertain or high-priority support cases.",
    "searchTitle": "What’s a useful guardrail for AI ticket routing? | Fasih ur Rehman",
    "links": [
      {
        "text": "Choose an enterprise AI pilot",
        "href": "/blog/choose-first-enterprise-ai-pilot"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "routing guardrail escalation safety service desk uncertain classifier queue",
    "shortAnswer": "Define which cases must bypass automation, and make uncertain cases land in a real, staffed queue. A confidence score is not a replacement for a policy decision."
  },
  {
    "title": "Why track reopened cases alongside support speed?",
    "kind": "answer",
    "body": [
      "**My answer:** A fast initial reply can hide unresolved work. Tracking cases reopened for the same issue helps reveal whether faster responses came at the cost of durable resolution.",
      "### Define what counts as the same issue",
      "Choose a time window and sample whether the reopened case is the same issue or a new request. Review by issue type before blending numbers; repeated device enrollment failures can be hidden by fast, clean responses elsewhere. Use results to change the runbook, not simply reassess the team’s speed."
    ],
    "path": "/blog/why-track-reopened-support-cases",
    "description": "How to spot fast initial replies that leave an issue unresolved.",
    "searchTitle": "Why track reopened cases alongside support speed? | Fasih ur Rehman",
    "links": [
      {
        "text": "Measure outcomes in AI support",
        "href": "/blog/measuring-ai-support-outcomes"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "reopen repeated contact resolution quality speed support SLA",
    "shortAnswer": "A fast initial reply can hide unresolved work. Tracking cases reopened for the same issue helps reveal whether faster responses came at the cost of durable resolution."
  }
];
