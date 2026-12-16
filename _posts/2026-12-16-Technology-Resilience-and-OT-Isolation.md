---
layout: single
title: Technology Resilience and OT Isolation
permalink: /Technology-Resilience-and-OT-Isolation/
tags: ["OT Security", "Security Engineering"]
excerpt: How I’d separate corporate reporting from site systems at a gas plant, review firewall policy and use OT DMZ logs to investigate a compromised account.
---
At shift handover, an operator at an onshore gas processing facility notices a brief change in a process trend. An engineer looking at the corporate report can’t see it.

The operator flags the discrepancy. It’s a perfectly reasonable thing to raise, and there’s very little on either screen to suggest a cyber incident.

Now add one piece of information that the operator doesn’t have. The corporate security team has confirmed that someone used a reporting analyst’s account without authorisation overnight.

We’ve got a discrepancy in the data and a confirmed cyber incident. At this point, we don’t know whether they’re related.

In [my last article]({{ '/Moving-from-IT-to-OT-Cybersecurity/' | relative_url }}), I wrote about moving from IT into operational technology (OT) cybersecurity. Two areas of my work that come together quite nicely here are network segmentation and centralised logging. One determines which systems should be able to communicate. The other helps us establish what actually happened.

## Starting with the reporting requirement

Our fictional Australian oil and gas operator supplies natural gas to a domestic transmission network. The site’s distributed control system (DCS) provides operators with live process information. A local historian stores selected measurements over time.

Someone in the corporate office needs to see yesterday’s production figures. I’d start a design review by writing down exactly what they need from the site. In this case it’s a set of approved measurements, their timestamps, units and quality indicators, updated every fifteen minutes.

That gives me a much narrower requirement than *the reporting team needs access to the historian*.

For this example, I’d keep the operational history at site and publish a subset of the data to an OT demilitarised zone (OT DMZ). This is a separate network between enterprise IT and OT where the two environments can exchange information through explicitly approved services. A corporate reporting service retrieves the published copy. Analysts work with the corporate report.

<figure style="margin:2rem auto;max-width:440px">
  <svg viewBox="0 0 360 366" width="100%" role="img" aria-label="OT publishes selected measurements to a copy in the industrial DMZ. Corporate reporting retrieves that copy. Both connections end in the DMZ. Analysts use the corporate report." xmlns="http://www.w3.org/2000/svg">
    <g fill="var(--panel)" stroke="var(--line)">
      <rect x="6" y="4" width="348" height="78" rx="6"/>
      <rect x="6" y="143" width="348" height="78" rx="6" stroke="var(--link)"/>
      <rect x="6" y="282" width="348" height="78" rx="6"/>
    </g>
    <g fill="var(--link)" font-size="14" font-weight="bold">
      <text x="22" y="32">Enterprise IT</text>
      <text x="22" y="171">OT DMZ</text>
      <text x="22" y="310">Site OT</text>
    </g>
    <g fill="currentColor" font-size="15">
      <text x="22" y="60">Corporate reporting service</text>
      <text x="22" y="199">Published copy of selected measurements</text>
      <text x="22" y="338">Site historian and local publishing service</text>
      <text x="52" y="118">Retrieves a copy</text>
      <text x="52" y="257">Publishes selected data</text>
    </g>
    <path d="M30 86v51l-6-7m6 7 6-7M30 278v-51l-6 7m6-7 6 7" fill="none" stroke="var(--link)" stroke-width="2"/>
  </svg>
  <figcaption style="font-size:0.9rem;color:var(--muted)">Arrows show which service initiates each connection. Both sessions terminate in the OT DMZ. The measurements travel from site to the corporate report.</figcaption>
</figure>

That last distinction is worth making. A diagram showing an arrow pointing out of OT can give the impression that communication is physically one-way. A conventional network session can carry responses in both directions. A true unidirectional transfer requires a design that enforces that property.

## Turning the diagram into network policy

When I’m looking at firewall rules, I like being able to put the engineering requirement alongside the rule. For the reporting function above, I’d expect a record along these lines.

| Initiator | Destination | Permitted purpose |
|---|---|---|
| Site publishing service | OT DMZ receiving service | Submit the approved dataset |
| Corporate reporting service | OT DMZ reporting interface | Retrieve the published dataset |
| Analyst’s workstation | Corporate reporting application | View production reports |

These are separate permissions. The corporate reporting service has no business initiating a connection to the site historian. The analyst’s workstation has no business connecting directly to either the OT DMZ or the control network.

I’d restrict each permitted connection to the named systems and required application service, with other traffic between zones denied by default. Putting the systems on separate VLANs gives us a place to draw a boundary. The policy applied where those networks communicate is what enforces it.

### Reviewing the effective firewall policy

Take the second row. In this example the reporting service runs on a dedicated server and retrieves data over HTTPS. I’d sit down with the network engineer and compare the approved flow with the policy actually installed on the firewall.

| Policy field | What I’d expect for this connection |
|---|---|
| Source | The corporate reporting server in the enterprise zone |
| Destination | The reporting interface in the OT DMZ |
| Service | HTTPS over TCP 443, with application identification where supported |
| Action | Allow the reporting server to initiate the session and permit the associated return traffic |
| Logging | Record the policy identifier, action, source, destination, session times and bytes transferred |

The source object is worth expanding in the management console. If the design calls for one reporting server, I want to see that server when I expand the group. I’d check nested membership and rule order against the deployed policy. The name of a rule tells me what someone intended when they created it.

For a stateful firewall, the response to the reporting server’s request belongs to the established session. I wouldn’t add a second rule allowing the OT DMZ to initiate new connections back into enterprise IT just to accommodate the response.

I’d apply the same review on the site side. The site publisher initiates its own session to the receiving service. The corporate request ends at the published copy, even if that copy is stale. The reporting application has no fallback that queries the live historian.

### Separating network access from application permissions

There’s a limit to what I can conclude from a firewall log showing an allowed HTTPS session. Reading a report and changing a reporting configuration might both use TCP 443. I need the application to authorise those operations separately and record which one took place.

For this example I’d give the site publisher permission to submit the approved dataset and the corporate service permission to read the published copy. Neither identity needs interactive sign-in to an engineering workstation. Where the applications support mutual TLS, I’d give each service its own client certificate and map the authenticated identity to its specific role.

That leaves three useful records for a normal report refresh. The firewall records the session, the OT DMZ service records the authenticated client and requested operation, and the reporting application records which analyst viewed or exported the result.

I’d also review remote engineering support separately. If a vendor needs an approved maintenance session, that’s a different task with its own access arrangements, authorisation, time limit and session records. It shouldn’t be bundled into a permanent reporting connection.

In our example, someone using the analyst’s account could still see information the analyst is entitled to view. That’s a real incident. The design aims to contain its consequences by keeping that account’s authority within enterprise reporting.

## Following the data through the OT DMZ

Back at shift handover, I’d ask the engineer for the report’s last successful refresh and the operator for the relevant tag and time window. The report in this example is one batch behind. Once it refreshes, both views show the same change.

I’d verify that explanation against the transfer records. In our example, the site publisher logged batch `B1042`, the OT DMZ receiver acknowledged it and the corporate report was still displaying `B1041` when the engineer first opened it. The next successful import records `B1042`. That gives us a way to explain the discrepancy without guessing from the shape of the trend.

The account incident is still open.

I wouldn’t expect a shift operator to identify an account compromise from a process trend. The operator can tell me whether the change is consistent with what was happening at the plant. The security team needs a separate record of who accessed the systems, what they did and which activity crossed a network boundary.

## Reconstructing the activity from logs

One of the more useful exercises when setting up log collection is to take a single incident and try to write the timeline you’d want to have in front of you. Here’s mine for this example. All times are AWST.

| Time | Evidence | What it tells us |
|---|---|---|
| 05:34 | Corporate identity service records a sign-in to the analyst’s account | An authenticated session started. The sign-in alone doesn’t tell us who was at the keyboard. |
| 05:37 | Reporting application records an export under that session | The session retrieved a production report. The application audit record identifies which report. |
| 05:45 | Corporate reporting service imports batch `B1041` | This is the last batch visible in the report at handover. |
| 05:48 | The IT boundary firewall denies a connection from the analyst’s workstation to the OT DMZ reporting interface | The firewall enforced the restriction on that connection. It records the source address. Attribution needs more evidence. |
| 06:00 | The site publisher and OT DMZ receiver record batch `B1042` | The new data has reached the OT DMZ. Corporate import is a separate event. |
| 06:03 | Corporate reporting service records a successful import of `B1042` | The refreshed report now includes the change the operator saw. |

The denied connection is the event I’d want the security team to follow up. In our design only the corporate reporting service initiates that connection. I’d look for the corresponding endpoint event and check which application made the request before attributing it to the compromised session.

I’d correlate the sign-in and export using the application’s session identifier where available. For the firewall event, I’d compare the source address and time with the endpoint’s device record, accounting for any address translation. If the firewall only records a shared translated address, I’d leave the workstation attribution open until I could reconcile it with the translation logs.

That distinction matters here. We know the account was used without authorisation. We also have a denied connection. **We haven’t established that the same person initiated both events or that anyone accessed OT.**

A single deny record can’t establish that every other connection was blocked. I’d review the permitted sessions for the same period, the OT DMZ application audit records and relevant OT sign-ins and configuration changes. I’d document any gaps in that evidence alongside the findings.

## Monitoring that still works during isolation

There’s a slightly circular problem with sending all your OT logs to a corporate security information and event management (SIEM) platform. The moment you isolate the site, the people investigating the incident may lose their live view of it.

For this facility I’d keep a local collection point with sufficient storage and an approved way for site personnel to review events while disconnected. The corporate SIEM gets a copy during normal operation. I’d want the local view to cover boundary decisions, changes to firewall policy, authentication events and audit records from the historian and engineering applications where those products support them.

Two details I’d spend time on are **timestamps and collection health**.

I’d retain the original event time and the time the collector received the record. After reconnection, a batch of overnight events might arrive at head office at lunchtime. Sorting by arrival time would put the reporting export several hours after the operator noticed the discrepancy.

### Checking that the logs are usable

One check I’d include in the lab is to follow a routine report retrieval from the original application audit record through to the local dashboard. I’d compare the raw event with the fields the collector extracted. In particular, I want the service identity, action, result, dataset identifier and original timestamp to survive parsing.

Imagine the application logs `result=denied` but the dashboard shows a blank outcome after a software update. The collector is receiving events and its health indicator is green. A search for denied requests will still miss that record. I’d keep a small set of representative audit events with the parser configuration so the team can repeat that check after an upgrade.

I’d also watch the age of the last event from busy sources, the collector’s queue depth and any dropped-event counters. For a quiet source that only records configuration changes, I’d use a supported health indication. Otherwise it’s difficult to tell a quiet shift from an interruption to logging.

## CI Fortify and sustained disconnection

The part of my work on CI Fortify that I want to explore here is the relationship between **being able to disconnect** and **being able to continue operating**. I’d want separate evidence for each.

There’s a useful example in the Australian Government’s work on the Security of Critical Infrastructure Act (SOCI Act). On page 10 of its [consultation paper on proposed enhancements to the Critical Infrastructure Risk Management Program (CIRMP) Rules](https://www.homeaffairs.gov.au/how-to-engage-us-subsite/files/consultation-on-enhancements-to-cirmp-rules/consultation-paper-proposed-amendments-enhance-cirmp.pdf#page=11), Home Affairs describes a possible measure for critical systems. They could operate independently enough to be isolated from other IT systems and networks for three months while maintaining critical services.

I’m borrowing those three months as an engineering scenario. The paper describes a proposal. It doesn’t establish a universal three-month obligation or prescribe the tests below.

For the engineering team, that period changes how I’d size and configure the local log collector. I’d measure actual disk growth under representative conditions and check the retention settings as well. A collector configured to delete records after 30 days will happily do so on a half-empty disk.

## Proving the boundary and the ability to operate

I’d use a representative lab with simulated process values for the following checks. I’d agree the expected results with the controls and network engineers before the exercise and keep the site’s live operations out of it.

| Check | Evidence I’d keep |
|---|---|
| Normal reporting | The approved batch appears in the corporate report. The two boundary devices record the expected sessions terminating in the OT DMZ. |
| Access policy | The reviewed policy permits the reporting service and denies direct analyst access. The local collector receives the expected decision records from the exercise. |
| Isolation | The corporate report clearly shows when its data stopped updating. Local monitoring continues to receive and display new events. |
| Shift handover | The incoming operator opens a fresh session with their normal role and retrieves the original trend from local history. |
| Approved reconnection | The team reconciles queued events against local records, checks for gaps and duplicates, and confirms that original event times survived the transfer. |

That fresh session is important. The outgoing operator might have been looking at the same display for twelve hours. Opening it again exercises the local sign-in, the application and the historical data source together.

Before restoring reporting, I’d want the incident team to confirm that the affected access had been contained and the engineering team to review the intended connections against the approved design. Restoring the reporting feed is a separate decision from restoring remote maintenance access.

## Closing thoughts

If I were handing this over to the next engineer, I’d include the approved flow, the rule that matched, the application audit event and the batch identifiers. Those four pieces of evidence explain what the reporting service was allowed to do and why the two screens briefly disagreed.

The denied connection deserves its own line in the handover. We can show that the firewall blocked it. We still need to establish what initiated it. I’d rather leave that question open than turn two events close together in time into a single story the evidence doesn’t support.

That’s what I’d want to come away with from an isolation exercise. The next operator can pick up the shift, and the engineer investigating the incident can still build a timeline.

---

*The views expressed here are my own. The facility, software behaviour, figures and test scenarios are fictional and do not describe any employer or client environment.*
