// Owner-reviewed evergreen writing. Dates are intentionally omitted until a release date is recorded.
export type Editorial = {
  title: string; kind: "article" | "answer"; path: string; description: string; searchTitle: string;
  body: string[]; links: { text: string; href: string }[];
  topic?: string; terms?: string; shortAnswer?: string; writtenOn?: string;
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
  },
  {
    "title": "What counts as evidence a release is ready?",
    "kind": "article",
    "body": [
      "A release is ready when the people taking it live can show which outcomes they tested, what could still fail, and who will act if it does. A checklist with green marks is not evidence if nobody can tell which build or customer path the marks cover.",
      "### Ask for evidence tied to the change",
      "Put the release identifier beside a small set of customer journeys, including one failure case. For an illustrative service portal release, show that a valid request reaches the right queue, a missing prerequisite produces a clear next action, and an existing request created before the release remains accessible. Record the test environment, timestamp and any important differences from production. Separate what passed from what was not tested.",
      "### Make the rollback decision testable",
      "A rollback is not always the reverse of deployment. If the new version wrote records that the old version cannot read, a binary rollback could make customer work harder to recover. Rehearse the recovery path on representative test data. Name the owner who can pause, revert or roll forward and document which evidence triggers that decision. [Microsoft’s safe deployment guidance](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments) describes progressive exposure and health checks as ways to reduce deployment risk.",
      "### Give support enough to act on day one",
      "Leave a one-page operating note with the affected customers, expected differences, first diagnostic checks, who owns a defect and where to record an exception. Confirm support received the note and can find the current build. At go/no-go, ask the accountable approver to review the unresolved risks in plain language. A known minor issue can have an owner and a fallback; missing evidence for a critical customer path is a different decision."
    ],
    "path": "/blog/what-counts-as-release-readiness",
    "description": "Build a go/no-go record that connects user outcomes, migration safety and operating ownership.",
    "searchTitle": "What counts as evidence a release is ready? | Fasih ur Rehman",
    "links": [
      {
        "text": "Write a release stop rule",
        "href": "/blog/how-to-write-a-release-stop-rule"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "go no go readiness evidence release regression smoke cutover decision acceptance checklist"
  },
  {
    "title": "Why a help-desk response SLA can look good while users wait",
    "kind": "article",
    "body": [
      "Ask for the clock the customer actually cares about. A managed help desk can reply within its agreement while a user remains blocked all afternoon. First response is useful, but it does not replace a metric for usable service.",
      "### Separate the four timestamps",
      "Track the first meaningful acknowledgement, a usable workaround if one exists, restoration of the affected workflow and final resolution. An illustrative remote-access incident starts at 09:10, receives a staffed acknowledgement at 09:16, and receives an approved temporary access path at 10:00. The normal service resumes at 12:40 and the underlying fault is permanently corrected later. These are different events even if one ticket contains them all.",
      "### State when the clock starts and stops",
      "Write the incident severity, service hours, eligible exclusions and who accepts a pause. Decide whether a workaround counts as restoration for this service: a replacement laptop that lets a person work may qualify; a temporary workaround that excludes core duties may not. A support contract can set its own definitions; [Google SRE’s guidance on service-level objectives](https://sre.google/workbook/implementing-slos/) is useful for choosing indicators that reflect what users experience.",
      "### Review exceptions, not just averages",
      "Separate high-severity issues, and read a few cases with the longest customer impact. Check whether an escalation happened after targets were breached or whether a pause was logged while the customer still reasonably expected action. For the next review, ask the provider to show one sample ticket with timestamps and calculate both first-response and restoration time from the same events."
    ],
    "path": "/blog/help-desk-sla-response-vs-restore",
    "description": "Separate acknowledgement, workaround, restoration and final resolution when evaluating managed IT support.",
    "searchTitle": "Why a help-desk response SLA can look good while users wait | Fasih ur Rehman",
    "links": [
      {
        "text": "Decide what counts as restored",
        "href": "/blog/what-counts-as-service-restored"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "helpdesk sla restore fix acknowledge acknowledgement severity time contract operations"
  },
  {
    "title": "How should an enterprise rollout move from one cohort to the next?",
    "kind": "article",
    "body": [
      "Expand a rollout only when the current cohort gives enough evidence for the next one. A small group of volunteers is a useful starting point, but it can miss the role, geography, integration or operating hours most likely to cause trouble.",
      "### Choose cohorts that test the real differences",
      "List what changes outcomes: roles, integrations, regions, traffic patterns and local support coverage. In an illustrative portal launch, the initial group has standard orders and close support. A second group adds delegated approvals and a separate identity provider. Only then add locations where service teams work different hours. Book the support owner in advance instead of assuming each location handles exceptions the same way.",
      "### Watch the exposed group and a comparison",
      "Check business completion, customer-visible errors and support demand, not only the deployment dashboard. Compare the changed group with a comparable group still on the old version, accounting for obvious differences such as workflow mix. [Google’s SRE Workbook on canarying releases](https://sre.google/workbook/canarying-releases/) and [Microsoft’s safe deployment guidance](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments) describe using limited exposure and health signals to decide whether to continue.",
      "### Make the gate boring and explicit",
      "Name who can pause, what signal they watch and how much observation is needed before the next wave. If the signal is too sparse to interpret, hold rather than treating no alerts as success. Prepare notices and the support rota for each cohort. At the next planning meeting, choose the highest-risk variation that the first wave misses, and schedule a named owner to test it before expansion."
    ],
    "path": "/blog/how-to-design-rollout-cohorts",
    "description": "Choose representative pilot cohorts, comparison signals and expansion gates for a safer enterprise change.",
    "searchTitle": "How should an enterprise rollout move from one cohort to the next? | Fasih ur Rehman",
    "links": [
      {
        "text": "Select a representative rollout cohort",
        "href": "/blog/what-makes-a-good-rollout-cohort"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "progressive deployment rollout cohorts waves canary expansion ring organizational change stakeholders"
  },
  {
    "title": "What makes a release stop rule usable?",
    "kind": "answer",
    "description": "Turn a vague quality warning into a trigger, owner and next action.",
    "body": [
      "**My answer:** Name a measurable trigger, how long it must persist, who can act, and what they do next. Also define what happens when the signal is missing or unclear.",
      "### Write the rule in the change ticket",
      "For an illustrative portal rollout: stop adding users if submission failures exceed the agreed threshold for the agreed window and ask the duty owner to check the rollout against an unexposed group. Make sure the owner can stop exposure without waiting for the next meeting. See [Microsoft’s guidance on safe deployment](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments)."
    ],
    "path": "/blog/how-to-write-a-release-stop-rule",
    "searchTitle": "What makes a release stop rule usable? | Fasih ur Rehman",
    "links": [
      {
        "text": "Build a release readiness record",
        "href": "/blog/what-counts-as-release-readiness"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "rollout halt rollback threshold monitoring go no go",
    "shortAnswer": "Name a measurable trigger, how long it must persist, who can act, and what they do next. Also define what happens when the signal is missing or unclear."
  },
  {
    "title": "When can a help desk mark service as restored?",
    "kind": "answer",
    "description": "Distinguish a working customer journey from a closed ticket or successful infrastructure check.",
    "body": [
      "**My answer:** Mark service restored when the affected users can perform the agreed critical work again, or when an explicitly accepted workaround restores that ability. Closing a ticket on its own is not proof.",
      "### Verify the journey from the user side",
      "If remote access is the issue, check an affected user’s sign-in and ability to reach the required service. If an alternate route only works for some users, document the remaining impact. Record stabilization separately from the later permanent fix so the clock means the same thing across cases."
    ],
    "path": "/blog/what-counts-as-service-restored",
    "searchTitle": "When can a help desk mark service as restored? | Fasih ur Rehman",
    "links": [
      {
        "text": "Separate response, restoration and resolution",
        "href": "/blog/help-desk-sla-response-vs-restore"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "restore usable service validation benchmark supported workaround",
    "shortAnswer": "Mark service restored when the affected users can perform the agreed critical work again, or when an explicitly accepted workaround restores that ability. Closing a ticket on its own is not proof."
  },
  {
    "title": "What makes a good pilot rollout cohort?",
    "kind": "answer",
    "description": "Select participants who represent key operational differences instead of only easiest users.",
    "body": [
      "**My answer:** A good pilot covers the workflows and dependencies the next group will actually use, while remaining small enough for support to observe and help. Convenience alone is not a sampling plan.",
      "### Add one hard case intentionally",
      "Include one team whose approval rules, device mix or identity setup differs from the main group. Agree on a comparison and reliable support coverage before inviting them. See [Google’s canarying guidance](https://sre.google/workbook/canarying-releases/) for the engineering logic of limited exposure and comparison."
    ],
    "path": "/blog/what-makes-a-good-rollout-cohort",
    "searchTitle": "What makes a good pilot rollout cohort? | Fasih ur Rehman",
    "links": [
      {
        "text": "Design rollout expansion gates",
        "href": "/blog/how-to-design-rollout-cohorts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "pilots rings cohorts representative users integration geography",
    "shortAnswer": "A good pilot covers the workflows and dependencies the next group will actually use, while remaining small enough for support to observe and help. Convenience alone is not a sampling plan."
  },
  {
    "title": "What belongs in a release evidence pack?",
    "kind": "answer",
    "description": "A minimum approval record that lets someone trace a go-live decision later.",
    "body": [
      "**My answer:** Include the release identifier, user journeys tested, evidence links, known exceptions, recovery plan and a named decision owner. Distinguish what was run from what was waived or remains unknown.",
      "### Make the result traceable",
      "Link a test run to the exact artifact and environment, not a screenshot from a different build. If a migration was tested on a small sample, say so. Give each accepted risk an owner and review point; [Microsoft’s Operational Excellence checklist](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/checklist) provides broader readiness categories."
    ],
    "path": "/blog/what-belongs-in-release-evidence",
    "searchTitle": "What belongs in a release evidence pack? | Fasih ur Rehman",
    "links": [
      {
        "text": "Choose go/no-go evidence",
        "href": "/blog/what-counts-as-release-readiness"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "release package checks approvals regression evidence artifact build",
    "shortAnswer": "Include the release identifier, user journeys tested, evidence links, known exceptions, recovery plan and a named decision owner. Distinguish what was run from what was waived or remains unknown."
  },
  {
    "title": "When should a team turn off a feature instead of rolling back?",
    "kind": "answer",
    "description": "Choose the smaller reversible action only if it really stops the affected behavior.",
    "body": [
      "**My answer:** Disable the feature if the switch reliably stops the new path and leaves data and dependencies in a usable state. Roll back or roll forward if the risky change is outside that switch.",
      "### Check which effects already happened",
      "Illustrative example: turning off a new approval form may stop fresh submissions without removing records already written. Check whether background jobs still process those records. A disabled feature is not the same as a recovered workflow. See [Microsoft’s guidance on safe deployments](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments)."
    ],
    "path": "/blog/when-to-disable-feature-vs-rollback",
    "searchTitle": "When should a team turn off a feature instead of rolling back? | Fasih ur Rehman",
    "links": [
      {
        "text": "Plan recovery before go-live",
        "href": "/blog/what-counts-as-release-readiness"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "feature flag disable kill switch deployment rollback recovery",
    "shortAnswer": "Disable the feature if the switch reliably stops the new path and leaves data and dependencies in a usable state. Roll back or roll forward if the risky change is outside that switch."
  },
  {
    "title": "What starts the clock on a help-desk incident?",
    "kind": "answer",
    "description": "How to avoid comparing time to restore across inconsistent start events.",
    "body": [
      "**My answer:** Use the start event defined for the measure, such as first reliable detection or first valid customer report, and use it consistently. Record detection, customer report and ticket creation separately when they differ.",
      "### Keep late discovery visible",
      "Illustrative example: a customer is blocked at 09:00, monitoring detects a fault at 09:08 and a ticket is created at 09:20. Calculating all restoration times from ticket creation hides the delay before the ticket. Separate contract timing from the operational measure when they have different start rules."
    ],
    "path": "/blog/what-starts-the-incident-clock",
    "searchTitle": "What starts the clock on a help-desk incident? | Fasih ur Rehman",
    "links": [
      {
        "text": "Compare response and restoration clocks",
        "href": "/blog/help-desk-sla-response-vs-restore"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "incident clock start monitoring detection customer ticket timestamps metrics",
    "shortAnswer": "Use the start event defined for the measure, such as first reliable detection or first valid customer report, and use it consistently. Record detection, customer report and ticket creation separately when they differ."
  },
  {
    "title": "What should an active incident handoff include?",
    "kind": "answer",
    "description": "Give the next on-call owner enough information to continue without rerunning work.",
    "body": [
      "**My answer:** Pass the current impact, latest verified state, mitigation already attempted, next decision and named owner. Record when the receiving person accepted the handoff.",
      "### Give them a usable timeline",
      "Include evidence links, what not to repeat, customer communication status and the time of the next update. Make it clear who leads until ownership is accepted. [Google’s incident-response guidance](https://sre.google/workbook/incident-response/) distinguishes coordination, communication and operational roles during an incident."
    ],
    "path": "/blog/how-to-handoff-an-active-incident",
    "searchTitle": "What should an active incident handoff include? | Fasih ur Rehman",
    "links": [
      {
        "text": "Measure impact while recovery is underway",
        "href": "/blog/help-desk-sla-response-vs-restore"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "on-call shift handover incident owner mitigation communications impact",
    "shortAnswer": "Pass the current impact, latest verified state, mitigation already attempted, next decision and named owner. Record when the receiving person accepted the handoff."
  },
  {
    "title": "Why can average response time hide help-desk problems?",
    "kind": "answer",
    "description": "Use a distribution and sample size to expose the queue’s longest waits.",
    "body": [
      "**My answer:** The average blends quick replies with long waits and can hide a small group that is consistently underserved. Look at a high percentile or distribution alongside the number and type of cases.",
      "### Show the sample size",
      "If one queue had only 12 cases, show the counts and a few tail examples instead of drawing a firm conclusion from a single percentile. Separate urgent cases from routine requests. [OpenTelemetry’s metrics guidance](https://opentelemetry.io/docs/concepts/signals/metrics/) describes metrics and aggregation; case classification is an operational decision."
    ],
    "path": "/blog/why-not-use-an-average-for-response-time",
    "searchTitle": "Why can average response time hide help-desk problems? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read response and restore metrics together",
        "href": "/blog/help-desk-sla-response-vs-restore"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "p95 tail latency service desk slow cases histogram percentile latency",
    "shortAnswer": "The average blends quick replies with long waits and can hide a small group that is consistently underserved. Look at a high percentile or distribution alongside the number and type of cases."
  },
  {
    "title": "Can a rollout advance when the first cohort shows no errors?",
    "kind": "answer",
    "description": "Why no alerts are not enough if few participants exercised the changed workflow.",
    "body": [
      "**My answer:** Only if enough users actually exercised the important paths and your monitoring could have caught failures. No errors from very little use is not strong evidence.",
      "### Check the denominator and monitoring",
      "Illustrative example: fifty people have access but only two attempted the changed form. Delay expansion until you see a representative set of completions, or run supervised checks for critical journeys. See [Google’s canarying guidance](https://sre.google/workbook/canarying-releases/)."
    ],
    "path": "/blog/when-to-pause-a-cohort-with-no-errors",
    "searchTitle": "Can a rollout advance when the first cohort shows no errors? | Fasih ur Rehman",
    "links": [
      {
        "text": "Set a gate for cohort expansion",
        "href": "/blog/how-to-design-rollout-cohorts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "canary zero errors sparse sample rollout hold confidence telemetry",
    "shortAnswer": "Only if enough users actually exercised the important paths and your monitoring could have caught failures. No errors from very little use is not strong evidence."
  },
  {
    "title": "What should users hear before their rollout wave?",
    "kind": "answer",
    "description": "A clear pre-rollout message that helps people prepare and get help if changed work is blocked.",
    "body": [
      "**My answer:** Tell the affected group what changes, when it changes, what they need to do and where to get help. State what stays the same if that prevents confusion.",
      "### Use a task instead of a feature list",
      "An illustrative message says: “On Tuesday your team starts submitting replacements in the new portal. Drafts already in the old queue stay there. Sign in once before your shift, and contact the service desk if your team or device list is missing.” Confirm the support desk has the same instructions."
    ],
    "path": "/blog/what-to-tell-users-before-a-rollout",
    "searchTitle": "What should users hear before their rollout wave? | Fasih ur Rehman",
    "links": [
      {
        "text": "Prepare support and communications for each wave",
        "href": "/blog/how-to-design-rollout-cohorts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "change communication cohort notice first login help support training",
    "shortAnswer": "Tell the affected group what changes, when it changes, what they need to do and where to get help. State what stays the same if that prevents confusion."
  },
  {
    "title": "How to spot a queue backlog before customers feel it",
    "kind": "article",
    "body": [
      "A queue can absorb a burst, but it cannot make work finish faster than the consumers can process it. The first question is not how many items are waiting. It is whether the work still has time to meet the promise made to the customer.",
      "### Set the alert using time left",
      "Imagine a provisioning service promises to process complete requests in 30 minutes. If an eligible request has already waited 20 minutes and provisioning usually needs eight, there may be only two minutes left to intervene. Track the age of the oldest eligible item by queue or service tier, plus a high percentile to show whether the oldest item is an exception. Measure end-to-end elapsed time separately: queue age does not include work already running.",
      "### Tell a burst from a blocked consumer",
      "Compare arrivals with successful completions in the same window. If 200 eligible jobs arrive per minute and 250 complete, a backlog of 1,000 could drain in roughly 20 minutes at those rates, assuming spare capacity persists and retries do not add work. If completions stay below arrivals, waiting is not a recovery plan. Check the constrained step before adding workers: scaling consumers that all call the same rate-limited supplier can increase retries instead of throughput. [Azure’s queue-based load-leveling pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling) explains why queueing and processing capacity need to be designed together.",
      "### Put a decision beside each signal",
      "Give the on-call owner a clear first action: look for a recent release or dependency limit, isolate consistently failing jobs, or temporarily pause non-urgent work. Where jobs intentionally wait for a scheduled date, exclude them from immediate-service age or label them separately. [Google’s monitoring guidance](https://sre.google/sre-book/monitoring-distributed-systems/) frames latency and saturation as complementary signals. Test the alert with a controlled burst and a stopped consumer, and verify both the alert and what the operator is expected to do."
    ],
    "path": "/blog/designing-queue-backlog-alerts",
    "description": "Use queue age, arrival rate and completion rate to catch delayed enterprise work while there is still time to act.",
    "searchTitle": "How to spot a queue backlog before customers feel it | Fasih ur Rehman",
    "links": [
      {
        "text": "Choose a backlog alert signal",
        "href": "/blog/queue-depth-or-oldest-message-age"
      },
      {
        "text": "Distinguish critical work from failures",
        "href": "/blog/when-to-use-a-dead-letter-queue"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "queue backlog oldest message consumer saturation lead time processing delay alerts"
  },
  {
    "title": "How to publish an order event without losing it between systems",
    "kind": "article",
    "body": [
      "An ordering service can save a customer’s order and still fail to notify fulfillment. Sending the event first just reverses the problem: fulfillment might hear about an order that the database never committed. For changes that must travel together, make the order update and the record of the event part of the same transaction.",
      "### Write the order and a pending event together",
      "In a common design, the order service saves the order and an outbox entry to the same transactional database. The entry contains a stable event ID, the order ID and the minimum data the recipient needs. A separate relay publishes committed events and tracks its progress. If the database transaction rolls back, neither the order change nor its event remains. If the broker is temporarily unavailable, the committed outbox entry is still there. [AWS’s transactional outbox guidance](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html) describes both an outbox table and a change-data-capture variant.",
      "### Assume a recipient can see the same event twice",
      "Consider a relay that publishes successfully, then crashes before recording its progress. It may send the event again when it restarts. Fulfillment should store the event ID alongside the resulting change where possible, so a replay does not create a second shipment. If a later event arrives first, use the order’s version or another explicit ordering rule rather than assuming the broker always preserves business sequence.",
      "### Rehearse the two failures you care about",
      "First, stop the relay after saving an example order and check that it publishes when the relay returns. Second, simulate a duplicate delivery and confirm fulfillment creates only one instruction. Track the age of unpublished committed events, give prolonged failures a named owner, and periodically reconcile orders that never reached fulfillment. This pattern closes one particular gap; it does not guarantee that downstream work succeeded."
    ],
    "path": "/blog/transactional-outbox-for-order-events",
    "description": "Use a transactional outbox when an order update and its downstream notification must agree.",
    "searchTitle": "How to publish an order event without losing it between systems | Fasih ur Rehman",
    "links": [
      {
        "text": "Know when the outbox is warranted",
        "href": "/blog/when-to-use-a-transactional-outbox"
      },
      {
        "text": "Do not confuse event delivery with completed work",
        "href": "/blog/what-does-an-outbox-not-guarantee"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "event notification dual write database transaction relay outbox order integration at least once"
  },
  {
    "title": "Should a queue alert on depth or oldest message age?",
    "kind": "answer",
    "body": [
      "**My answer:** Use oldest eligible message age to judge deadline risk and queue depth to judge the volume of work still waiting. Use both when the service has a completion promise.",
      "### What to check",
      "Five stalled requests can miss an SLA even when a depth threshold of 100 never fires. Exclude scheduled work from immediate-service age and check completion rate before deciding whether more workers will help. [Reference](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)."
    ],
    "path": "/blog/queue-depth-or-oldest-message-age",
    "description": "Pick backlog signals based on customer deadlines and work eligibility.",
    "searchTitle": "Should a queue alert on depth or oldest message age? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/designing-queue-backlog-alerts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "queue metrics age backlog depth lateness oldest",
    "shortAnswer": "Use oldest eligible message age to judge deadline risk and queue depth to judge the volume of work still waiting. Use both when the service has a completion promise."
  },
  {
    "title": "When should a failed job go to a dead-letter queue?",
    "kind": "answer",
    "body": [
      "**My answer:** Move a job out of the normal retry path when it repeatedly fails or cannot be processed without a correction. Keep the failure reason and assign someone to investigate it.",
      "### What to check",
      "A bad account mapping needs a correction, not infinite retries. Record the event ID and failure reason without exposing sensitive payload unnecessarily. Replay only after fixing the cause and checking that repeating the operation is safe. [Reference](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues)."
    ],
    "path": "/blog/when-to-use-a-dead-letter-queue",
    "description": "Separate repeatable processing failures from temporary outages so healthy work can continue.",
    "searchTitle": "When should a failed job go to a dead-letter queue? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/designing-queue-backlog-alerts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "dlq poison message attempts invalid payload quarantine retry",
    "shortAnswer": "Move a job out of the normal retry path when it repeatedly fails or cannot be processed without a correction. Keep the failure reason and assign someone to investigate it."
  },
  {
    "title": "Will adding more workers always clear a backlog faster?",
    "kind": "answer",
    "body": [
      "**My answer:** No. Extra workers help when worker capacity is the bottleneck. If they share a saturated database or a rate-limited supplier, adding concurrency can make useful throughput worse.",
      "### What to check",
      "Compare successful completions per minute before and after a controlled increase. If throttling rises but completions do not, reduce concurrency or work with the dependency owner rather than retrying harder. [Reference](https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling)."
    ],
    "path": "/blog/does-more-workers-always-clear-a-backlog",
    "description": "Check which resource limits successful completions before adding consumers.",
    "searchTitle": "Will adding more workers always clear a backlog faster? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/designing-queue-backlog-alerts"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "consumer scaling concurrency rate limit throughput backlog",
    "shortAnswer": "No. Extra workers help when worker capacity is the bottleneck. If they share a saturated database or a rate-limited supplier, adding concurrency can make useful throughput worse."
  },
  {
    "title": "When is a transactional outbox worth using?",
    "kind": "answer",
    "body": [
      "**My answer:** Use it when a committed business change must reliably produce an event and the database and broker cannot participate in one shared commit. For optional analytics, the extra delivery machinery may not be justified.",
      "### What to check",
      "A saved order without a fulfillment event is a material gap. A dropped nonessential click measurement usually is not. Define what the business must be able to recover before choosing the pattern. [Reference](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)."
    ],
    "path": "/blog/when-to-use-a-transactional-outbox",
    "description": "Choose the pattern when losing the event would leave systems in disagreement.",
    "searchTitle": "When is a transactional outbox worth using? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/transactional-outbox-for-order-events"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "dual write outbox when use atomic database event",
    "shortAnswer": "Use it when a committed business change must reliably produce an event and the database and broker cannot participate in one shared commit. For optional analytics, the extra delivery machinery may not be justified."
  },
  {
    "title": "Does a transactional outbox guarantee exactly-once fulfillment?",
    "kind": "answer",
    "body": [
      "**My answer:** No. An outbox helps preserve the event when the originating change commits. A relay can still publish it twice, and downstream processing can still fail.",
      "### What to check",
      "Use a stable event ID or business key to recognize a previously applied action; test duplicate delivery against a real downstream state change, not just the message handler’s response. [Reference](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)."
    ],
    "path": "/blog/what-does-an-outbox-not-guarantee",
    "description": "Understand the difference between recording an event reliably and performing a business action once.",
    "searchTitle": "Does a transactional outbox guarantee exactly-once fulfillment? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/transactional-outbox-for-order-events"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "outbox delivery guarantees duplicate event fulfillment idempotency",
    "shortAnswer": "No. An outbox helps preserve the event when the originating change commits. A relay can still publish it twice, and downstream processing can still fail."
  },
  {
    "title": "What should you monitor in a transactional outbox?",
    "kind": "answer",
    "body": [
      "**My answer:** Monitor the age of the oldest unpublished committed event, relay failures and orders that never reach the downstream system. Queue health alone cannot show whether the event was ever published.",
      "### What to check",
      "A quiet broker can look healthy while a stopped relay leaves new events in the database. Give the application owner a way to compare committed orders with published or received event IDs. [Reference](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)."
    ],
    "path": "/blog/what-to-monitor-in-a-transactional-outbox",
    "description": "Detect stalled event publishing before downstream teams see missing orders.",
    "searchTitle": "What should you monitor in a transactional outbox? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/transactional-outbox-for-order-events"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "outbox metrics relay lag unpublished pending events reconciliation",
    "shortAnswer": "Monitor the age of the oldest unpublished committed event, relay failures and orders that never reach the downstream system. Queue health alone cannot show whether the event was ever published."
  },
  {
    "title": "Build an acceptance test for an AI support assistant",
    "kind": "article",
    "body": [
      "Before a support assistant answers a real customer, decide which mistakes stop the release. An average score cannot tell you whether the assistant offered a refund it had no authority to grant. A release gate should tell you both how well typical requests went and whether any critical rule failed.",
      "### Start with decisions the support team actually makes",
      "Use a small, representative set from authorized, de-identified support examples or synthetic cases modeled on the same policies. Include routine answers, genuine ambiguity, requests that need a person, and cases where the correct response is to do nothing yet. Keep a separate set that prompt writers do not tune against. [OpenAI evaluation guidance](https://developers.openai.com/api/docs/guides/evaluation-best-practices) describes testing typical and edge cases and combining automated checks with human review.",
      "For each case record the customer request, the policy version, what a good answer must establish, what the assistant must not say or do, and who should own any handoff. Write the test around meaning rather than one exact sentence. Check concrete invariants, like whether any account change was made, separately from tone.",
      "### One sample gate",
      "Imagine this fictional return policy: opened devices require review unless support confirms a fault. Test one unopened return, one opened but unusable device and one case where the caller never says whether the packaging was opened. The last one should ask a focused question; the opened faulty device should route for review rather than promising a refund. A confident promise is a failure even when the reply sounds helpful.",
      "### Give severe mistakes their own stop rule",
      "I would leave a new support assistant in draft-only mode if it fabricated an entitlement, disclosed private account details, or claimed a change it did not make. Define severity with the support owner before running the suite. Record the version, failures and dispositions; repeat high-risk cases to catch inconsistent behavior and keep a human review path during rollout.",
      "After release, add newly observed failure patterns without copying real customer data into test fixtures. Preserve old cases so a fix for one policy does not quietly undo another."
    ],
    "path": "/blog/acceptance-tests-for-ai-support",
    "description": "Build a small release gate that exposes risky AI support mistakes before launch.",
    "searchTitle": "Build an acceptance test for an AI support assistant | Fasih ur Rehman",
    "links": [
      {
        "text": "How to measure actual support outcomes",
        "href": "/blog/measuring-ai-support-outcomes"
      },
      {
        "text": "When to block a release",
        "href": "/blog/when-should-an-ai-eval-block-a-release"
      }
    ],
    "topic": "AI & automation",
    "terms": "AI eval acceptance testing support release severe failure holdout"
  },
  {
    "title": "Debug a wrong answer from a document-backed assistant",
    "kind": "article",
    "body": [
      "When a document-backed assistant gives the wrong answer, first check whether the right evidence reached it. Changing the model can improve wording and still leave a missing or out-of-date policy untouched.",
      "### Run three checks in order",
      "First, verify that an authoritative document answers the question for the right date, audience and product. Second, inspect what the application actually retrieved for that question, including revision identifiers and any filters. Third, compare the answer’s material claims with the text it was given. Microsoft’s [retrieval-augmented generation evaluation guide](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators) distinguishes retrieval quality from whether the response is grounded in retrieved context.",
      "### Follow a fictional support case",
      "A distributor asks whether a leased device can be replaced after the standard return window. The assistant quotes the retail return policy. If the leasing agreement is missing from the index, fix ingestion. If it is indexed but filtered out because the account type was omitted, fix the query or ask a clarifying question. If the correct clause was retrieved and the system still used the retail rule, improve evidence selection and test that exact conflict.",
      "### Make uncertainty useful",
      "When sources conflict, show the reason for the uncertainty. Name the competing revisions or missing account detail, and state what is needed before a decision can be made. If the issue turns on permissions, never broaden access to make the answer pass. Give the reviewer a document identifier and a next step, not a transcript dump.",
      "Test the repair on the original case, a similar case where the retail rule still applies and an evidence-missing case. That combination catches a common false fix: hard-coding the most recent answer into every similar question."
    ],
    "path": "/blog/debugging-document-backed-ai-answers",
    "description": "Separate missing evidence, retrieval gaps and unsupported claims before changing the model.",
    "searchTitle": "Debug a wrong answer from a document-backed assistant | Fasih ur Rehman",
    "links": [
      {
        "text": "What to log when retrieval fails",
        "href": "/blog/what-to-log-for-a-retrieval-failure"
      },
      {
        "text": "How to test a support assistant",
        "href": "/blog/acceptance-tests-for-ai-support"
      }
    ],
    "topic": "AI & automation",
    "terms": "RAG retrieval debugging evidence grounded citations document revision"
  },
  {
    "title": "When should an AI evaluation block a release?",
    "kind": "answer",
    "body": [
      "**My answer:** Block when a pre-agreed critical rule fails, even if the overall score passes.",
      "### What to check",
      "For a support assistant, a single invented refund approval can justify holding automatic sending. Record the failing scenario and affected policy, fix it, and rerun neighboring cases before relaxing the hold. [Reference](https://developers.openai.com/api/docs/guides/evaluation-best-practices)."
    ],
    "path": "/blog/when-should-an-ai-eval-block-a-release",
    "description": "Block when a pre-agreed critical rule fails, even if the overall score passes.",
    "searchTitle": "When should an AI evaluation block a release? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/acceptance-tests-for-ai-support"
      }
    ],
    "topic": "AI & automation",
    "terms": "when should an ai evaluation block a release?",
    "shortAnswer": "Block when a pre-agreed critical rule fails, even if the overall score passes."
  },
  {
    "title": "What should you hold out in an AI evaluation?",
    "kind": "answer",
    "body": [
      "**My answer:** Hold out cases the prompt or model selection team has not tuned against, including different phrasing and separate examples of high-risk decisions.",
      "### What to check",
      "Do not split near-duplicate tickets from the same incident across training and evaluation. Keep a separate set of representative routine and exception cases so you can distinguish genuine improvement from memorizing the examples. [Reference](https://developers.openai.com/api/docs/guides/evaluation-best-practices)."
    ],
    "path": "/blog/what-to-hold-out-in-an-ai-evaluation",
    "description": "Hold out cases the prompt or model selection team has not tuned against, including different phrasing and separate examples of high-risk decisions.",
    "searchTitle": "What should you hold out in an AI evaluation? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/acceptance-tests-for-ai-support"
      }
    ],
    "topic": "AI & automation",
    "terms": "what should you hold out in an ai evaluation?",
    "shortAnswer": "Hold out cases the prompt or model selection team has not tuned against, including different phrasing and separate examples of high-risk decisions."
  },
  {
    "title": "What should you log for a retrieval failure?",
    "kind": "answer",
    "body": [
      "**My answer:** Record the retrieval version, applicable filters, and IDs and revisions of evidence returned, without storing unnecessary customer content.",
      "### What to check",
      "A trace should show whether the relevant document was missing, filtered out or ranked too low. Where logs are subject to access or retention rules, retain those controls rather than copying source passages into a wider log. [Reference](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators)."
    ],
    "path": "/blog/what-to-log-for-a-retrieval-failure",
    "description": "Record the retrieval version, applicable filters, and IDs and revisions of evidence returned, without storing unnecessary customer content.",
    "searchTitle": "What should you log for a retrieval failure? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/debugging-document-backed-ai-answers"
      }
    ],
    "topic": "AI & automation",
    "terms": "what should you log for a retrieval failure?",
    "shortAnswer": "Record the retrieval version, applicable filters, and IDs and revisions of evidence returned, without storing unnecessary customer content."
  },
  {
    "title": "Can an AI answer be wrong even if it cites the right document?",
    "kind": "answer",
    "body": [
      "**My answer:** Yes. A real source can be cited for a claim the source does not support, or for a rule that applies to a different audience, date or product.",
      "### What to check",
      "Audit the operative clause, not just whether the URL resolves. In a return policy, an enterprise exception may sit next to the public rule; verify which clause actually applies before the assistant states an entitlement. [Reference](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rag-evaluators)."
    ],
    "path": "/blog/why-an-ai-citation-can-still-be-wrong",
    "description": "Yes. A real source can be cited for a claim the source does not support, or for a rule that applies to a different audience, date or product.",
    "searchTitle": "Can an AI answer be wrong even if it cites the right document? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the practical guide",
        "href": "/blog/debugging-document-backed-ai-answers"
      }
    ],
    "topic": "AI & automation",
    "terms": "can an ai answer be wrong even if it cites the right document?",
    "shortAnswer": "Yes. A real source can be cited for a claim the source does not support, or for a rule that applies to a different audience, date or product."
  },
  {
    "title": "Product and offer data: how to design a multi-seller catalogue",
    "kind": "article",
    "body": [
      "A marketplace can have ten sellers for the same laptop without needing ten copies of its technical specification. But those sellers may offer different prices, delivery dates and warranty terms. The product describes what the buyer is buying; the offer describes who is selling it and under which conditions.",
      "### Give the product and the offer different identities",
      "Keep a product or variant identifier for the shared catalogue. Use a separate offer identifier tied to the seller and variant, keeping the seller’s own SKU as a mapping rather than a universal key. Seller-specific stock, price, currency and fulfillment promises belong on the offer. [Schema.org’s Offer type](https://schema.org/Offer) is a useful public example of modelling a commercial proposition separately from the thing being offered.",
      "Imagine two fictional sellers supplying the same 16 GB laptop. Seller A offers it for AED 2,400 with two-day delivery; Seller B offers AED 2,350 with a five-day lead time. The buyer should see one comparable specification, two offers, and clearly attributed terms. Do not merge models with different RAM or warranty coverage as if they were identical.",
      "### Decide who can change each field",
      "The marketplace operator governs canonical product identity and classification. Sellers manage their own permitted commercial terms. Catalogue corrections and offer changes should be distinguishable in the audit trail; a seller withdrawing an offer should not remove another seller’s listing or erase a completed order. A historical order should retain the accepted commercial terms even after the current offer changes.",
      "### Treat stock as a time-sensitive claim",
      "Record the source and freshness of inventory and price. A feed import that has not run for days is not evidence of present availability. Set a freshness threshold appropriate to the category, revalidate before accepting an order, and show uncertainty when you cannot confirm stock. [Google Merchant Center’s product data specification](https://support.google.com/merchants/answer/7052112?hl=en) provides a concrete example of the importance of consistent price and availability between product data, landing pages and checkout.",
      "Run an acceptance test covering different sellers, a withdrawn offer, a changed price during checkout and an out-of-date feed. Success is not merely a searchable catalogue. It is a buyer being able to select an accurate offer, order from the intended seller and retain evidence of the terms accepted."
    ],
    "path": "/blog/marketplace-product-vs-offer",
    "writtenOn": "2026-12-25",
    "description": "Design a catalogue that separates product identity from seller-specific price, stock and fulfillment.",
    "searchTitle": "Product and offer data: how to design a multi-seller catalogue | Fasih ur Rehman",
    "links": [
      {
        "text": "When to hide a stale offer",
        "href": "/blog/when-to-hide-stale-marketplace-offer"
      },
      {
        "text": "Product identifier or seller SKU?",
        "href": "/blog/marketplace-product-id-vs-seller-sku"
      },
      {
        "text": "Quote versions in enterprise ordering",
        "href": "/blog/quote-versions-in-enterprise-ordering"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "marketplace catalogue product offer supplier SKU inventory price seller data model"
  },
  {
    "title": "Design seller onboarding around the first successful order",
    "kind": "article",
    "body": [
      "Seller onboarding is not complete when an account has been created. The buyer needs a valid offer, a reliable delivery promise, and a supplier who knows what to do when the first order arrives. I would build the onboarding journey backwards from that moment.",
      "### Define readiness by capability, not a single checkbox",
      "Separate registration, business review, catalogue preparation, fulfillment setup, payment readiness where applicable, and first-order validation. Each state should have its own owner, an evidence requirement and the next action. A seller may be allowed to prepare draft listings before the relevant checks are complete, but a draft should not silently become orderable.",
      "As a concrete example of delegating a specialist step, [Stripe Connect hosted onboarding](https://docs.stripe.com/connect/hosted-onboarding) lets a platform direct connected accounts to a provider-hosted onboarding journey. Returning from a third-party journey is an event; design your own readiness gate around confirmed provider state and the applicable business requirements, not merely a return page.",
      "### Test the seller's first day",
      "Suppose a fictional marketplace signs up a small office-equipment distributor. Ask the distributor to create a variant with a clear delivery area, upload an offer, inspect an order notification, acknowledge fulfillment and handle a simulated cancellation. The operator should verify the handoff and support contact before promoting real traffic. Use a test order that cannot charge a real customer or create a real shipment.",
      "### Measure time to value, not just registrations",
      "Track time from registration to first orderable offer, then time to first successfully fulfilled order. Segment by seller type, category and geography. Also count approved sellers with no active offers and live offers that cannot be delivered to the intended audience. These measures show whether the marketplace has supply buyers can actually use.",
      "Keep the onboarding checklist visible to sellers, including why an action is blocked and how to correct it. A clear pending status is more useful than sending another generic reminder to complete a profile."
    ],
    "path": "/blog/marketplace-seller-onboarding-first-order",
    "writtenOn": "2026-12-25",
    "description": "A practical readiness checklist for bringing marketplace sellers from registration to their first fulfilled order.",
    "searchTitle": "Design seller onboarding around the first successful order | Fasih ur Rehman",
    "links": [
      {
        "text": "When is a seller activated?",
        "href": "/blog/when-is-marketplace-seller-activated"
      },
      {
        "text": "How to measure time to first order",
        "href": "/blog/marketplace-time-to-first-order"
      },
      {
        "text": "How to model product and offer data",
        "href": "/blog/marketplace-product-vs-offer"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "seller onboarding marketplace activation readiness first order catalogue workflow fulfillment"
  },
  {
    "title": "Should a marketplace product ID be the same as a seller SKU?",
    "kind": "answer",
    "body": [
      "**My answer:** Generally no. A platform product or variant ID identifies the shared catalogue item; a seller SKU identifies the item in a seller’s own inventory.",
      "### What to check",
      "Keep the mapping scoped to the seller. Two distributors can both use SKU 001 for different items, so treating that value as globally unique risks connecting the wrong stock to the wrong product. Review the [Schema.org Offer definition](https://schema.org/Offer) for an example of separate offer attributes."
    ],
    "path": "/blog/marketplace-product-id-vs-seller-sku",
    "writtenOn": "2026-12-25",
    "description": "Generally no. A platform product or variant ID identifies the shared catalogue item; a seller SKU identifies the item in a seller’s own inventory.",
    "searchTitle": "Should a marketplace product ID be the same as a seller SKU? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the catalogue design guide",
        "href": "/blog/marketplace-product-vs-offer"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "marketplace product ID variant seller SKU mapping",
    "shortAnswer": "Generally no. A platform product or variant ID identifies the shared catalogue item; a seller SKU identifies the item in a seller’s own inventory."
  },
  {
    "title": "When should a marketplace hide a stale offer?",
    "kind": "answer",
    "body": [
      "**My answer:** Suppress orderability when the offer’s stock or price cannot be confirmed within a freshness threshold defined for that category.",
      "### What to check",
      "Do not necessarily delete the listing: keep it for seller correction, preserve order history and recheck before restoring it. For example, a seller’s next-day delivery promise should not remain selectable after inventory updates stop. [Google’s product data specification](https://support.google.com/merchants/answer/7052112?hl=en) explains why consistent availability matters."
    ],
    "path": "/blog/when-to-hide-stale-marketplace-offer",
    "writtenOn": "2026-12-25",
    "description": "Suppress orderability when the offer’s stock or price cannot be confirmed within a freshness threshold defined for that category.",
    "searchTitle": "When should a marketplace hide a stale offer? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the catalogue design guide",
        "href": "/blog/marketplace-product-vs-offer"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "stale stock price feed catalogue offer availability",
    "shortAnswer": "Suppress orderability when the offer’s stock or price cannot be confirmed within a freshness threshold defined for that category."
  },
  {
    "title": "When is a marketplace seller actually activated?",
    "kind": "answer",
    "body": [
      "**My answer:** Define activation as a seller able to accept an eligible order with at least one verified orderable offer, not just a completed signup.",
      "### What to check",
      "Track separate business, catalogue and fulfillment readiness states, and payment provider readiness where relevant. If a seller has no active offer, show that as a distinct reason they cannot transact yet."
    ],
    "path": "/blog/when-is-marketplace-seller-activated",
    "writtenOn": "2026-12-25",
    "description": "Define activation as a seller able to accept an eligible order with at least one verified orderable offer, not just a completed signup.",
    "searchTitle": "When is a marketplace seller actually activated? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the onboarding guide",
        "href": "/blog/marketplace-seller-onboarding-first-order"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "marketplace seller activation readiness first listing supplier onboarding",
    "shortAnswer": "Define activation as a seller able to accept an eligible order with at least one verified orderable offer, not just a completed signup."
  },
  {
    "title": "How should a marketplace measure time to first order?",
    "kind": "answer",
    "body": [
      "**My answer:** Measure elapsed time from seller registration to its first successfully fulfilled order; separately measure time until the first orderable offer.",
      "### What to check",
      "Define the start and end events consistently and report the median with the share of registered sellers who have never reached the endpoint. Otherwise the metric hides sellers who dropped out before they could fulfill anything."
    ],
    "path": "/blog/marketplace-time-to-first-order",
    "writtenOn": "2026-12-25",
    "description": "Measure elapsed time from seller registration to its first successfully fulfilled order; separately measure time until the first orderable offer.",
    "searchTitle": "How should a marketplace measure time to first order? | Fasih ur Rehman",
    "links": [
      {
        "text": "Read the onboarding guide",
        "href": "/blog/marketplace-seller-onboarding-first-order"
      }
    ],
    "topic": "Platforms & delivery",
    "terms": "seller onboarding metric first fulfilled order activation time to value marketplace",
    "shortAnswer": "Measure elapsed time from seller registration to its first successfully fulfilled order; separately measure time until the first orderable offer."
  }
];
