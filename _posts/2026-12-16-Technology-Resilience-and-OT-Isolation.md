---
layout: single
title: OT Network Segmentation and Cyber Incident Response
permalink: /OT-Network-Segmentation-and-Cyber-Incident-Response/
redirect_from:
  - /Technology-Resilience-and-OT-Isolation/
tags: ["OT Security", "Security Engineering"]
excerpt: A compromised corporate account at a fictional gas plant. How segmentation, OT DMZ monitoring and incident response help contain the incident and establish whether it reached OT.
---
At shift handover, an operator at an Australian gas processing facility notices a change in a local trend that an engineer can’t see in the corporate report. The report is one update behind. A few minutes later the two views agree.

What neither person can see is that someone has used a reporting analyst’s corporate account without authorisation. The security team has also received an alert about a connection from the analyst’s workstation to the OT DMZ.

I wouldn’t expect a shift operator to pick up an account compromise from a process display. In this fictional incident, things look perfectly normal at the plant. **The decision to investigate comes from the security controls.**

Since [moving from IT to OT cybersecurity]({{ '/Moving-from-IT-to-OT-Cybersecurity/' | relative_url }}), I’ve worked on both sides of this problem, implementing network segmentation and bringing OT security information into centralised monitoring. I find it useful to start with a specific incident and work out which controls should contain it, which events should raise an alert and what evidence I’d need before recommending isolation.

## Containing a corporate compromise with network segmentation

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

## Enforcing the boundary

When I’m looking at firewall rules, I like being able to put the engineering requirement alongside the rule. For the reporting function above, I’d expect a record along these lines.

| Initiator | Destination | Permitted purpose |
|---|---|---|
| Site publishing service | OT DMZ receiving service | Submit the approved dataset |
| Corporate reporting service | OT DMZ reporting interface | Retrieve the published dataset |
| Analyst’s workstation | Corporate reporting application | View production reports |

These are separate permissions. The corporate reporting service has no business initiating a connection to the site historian. The analyst’s workstation has no business connecting directly to either the OT DMZ or the control network.

I’d restrict each permitted connection to the named systems and required application service, with other traffic between zones denied by default. Putting the systems on separate VLANs gives us a place to draw a boundary. The policy applied where those networks communicate is what enforces it.

For the second row, I’d expect the deployed firewall policy to identify the dedicated reporting server, the OT DMZ reporting interface and the required application service. I’d check the actual address group membership and rule order. A rule labelled *Corporate reporting* tells me very little about which systems it allows through.

### Separating network access from application permissions

There’s a limit to what I can conclude from a firewall log showing an allowed HTTPS session. Reading a report and changing a reporting configuration might both use TCP 443. I need the application to authorise those operations separately and record which one took place.

For this example I’d give the site publisher permission to submit the approved dataset and the corporate service permission to read the published copy. Neither identity needs interactive sign-in to an engineering workstation. Where the applications support mutual TLS, I’d give each service its own client certificate and map the authenticated identity to its specific role.

That leaves three useful records for a normal report refresh. The firewall records the session, the OT DMZ service records the authenticated client and requested operation, and the reporting application records which analyst viewed or exported the result.

I’d also review remote engineering support separately. If a vendor needs an approved maintenance session, that’s a different task with its own access arrangements, authorisation, time limit and session records. It shouldn’t be bundled into a permanent reporting connection.

In our example, someone using the analyst’s account could still see information the analyst is entitled to view. That’s a real incident. The design aims to contain its consequences by keeping that account’s authority within enterprise reporting.

## Detection at the IT and OT boundary

I’d start with the connection that generated the alert. The destination is a legitimate reporting service and the connection used HTTPS. Both are expected. The source was an analyst’s workstation. Only the dedicated corporate reporting server should initiate that connection.

That’s a useful detection because it comes directly from a design decision we can explain to an analyst. I’d give the security operations centre the expected source, destination, service, policy owner and approved exceptions. I’d also make sure the alert includes the firewall’s decision.

A denied connection and an allowed connection from the same unexpected source are very different incidents to triage.

| Signal | What I’d ask the security team to establish |
|---|---|
| Unexpected source denied at the OT DMZ boundary | Confirm which endpoint initiated the request and whether there was related activity under the affected account. |
| Unexpected source allowed through the boundary | Escalate for review of the effective policy and establish whether the destination accepted an application request. |
| Approved reporting service attempts an administrative action | Review the service identity, application audit result and any associated configuration change. A permitted network session can still carry an unauthorised request. |
| Firewall policy changes outside an approved change window | Correlate the administrator’s audit record with the configuration difference and change approval. |
| A boundary device stops sending logs | Raise a collection health alert and establish the period for which visibility is incomplete. |

I’d keep the detection for unexpected **permitted** traffic separate from any threshold used to group repeated denies. A single successful connection outside the approved policy deserves attention even on a very quiet network.

## Building the incident timeline

One of the more useful exercises when setting up log collection is to take a single incident and try to write the timeline you’d want to have in front of you. Here’s mine for this example. All times are AWST.

| Time | Evidence | What it tells us |
|---|---|---|
| 05:34 | Corporate identity service records a sign-in to the analyst’s account | An authenticated session started. The sign-in alone doesn’t tell us who was at the keyboard. |
| 05:37 | Reporting application records an export under that session | The session retrieved a production report. The application audit record identifies which report. |
| 05:48 | The IT boundary firewall denies a connection to the OT DMZ reporting interface | The firewall recorded the source address, destination, rule identifier and a deny action. |
| 05:51 | Endpoint monitoring associates the request with a browser on the analyst’s workstation | We can attribute the connection to a device and process. We still need to establish who initiated it. |
| 05:55 | The OT DMZ application records a routine read by the approved reporting service | A separate, authorised session explains the successful read. It doesn’t change the outcome of the denied connection. |

I’d correlate the sign-in and export using the application’s session identifier where available. For the firewall event, I’d compare the source address and time with the endpoint’s device record, accounting for any address translation. If the firewall only records a shared translated address, I’d leave the workstation attribution open until I could reconcile it with the translation logs.

That distinction matters here. We know the account was used without authorisation. We also have a denied connection. **We haven’t established that the same person initiated both events or that anyone accessed OT.**

A single deny record can’t establish that every other connection was blocked. I’d review the permitted sessions for the same period, the OT DMZ application audit records and relevant OT sign-ins and configuration changes. I’d document any gaps in that evidence alongside the findings.

## Containing the incident and assessing the impact on OT

My first priority in this scenario would be to contain the confirmed corporate account compromise. The IT response team can revoke the affected sessions, restrict the account, contain the corporate workstation under its incident procedure and preserve the relevant identity, application and endpoint records. The export also needs a separate assessment of what information was disclosed.

In parallel, I’d involve the OT security team and site operations. I’d give them the time window, the device and account involved, the firewall decision and the gaps in the evidence. That’s more useful than passing on a generic warning that someone might be in OT.

### Deciding how far to isolate

For this facility I’d work through three possible findings with the incident lead.

**The connection was denied and the available records agree.** Keep the corporate containment in place, review permitted traffic for the same period and increase monitoring of the affected services. On this evidence alone I wouldn’t recommend disconnecting the whole site.

**The OT DMZ accepted an unauthorised request.** Establish what the service actually allowed and preserve the application records. If the reporting service can no longer be trusted, the site’s approved response plan should allow the team to suspend that exchange while retaining local operations and monitoring. An OT DMZ compromise warrants investigation of the site-facing boundary in its own right.

**There’s evidence of unauthorised activity in OT, or the team has lost confidence in the boundary.** Escalate to the site’s OT incident response process and assess wider isolation with the authorised operations and safety personnel. The decision depends on the affected functions and the consequences of losing connectivity. A missing log source increases uncertainty. It doesn’t prove that a compromise occurred.

An important part of planning is agreeing in advance who can authorise those actions. A corporate endpoint containment procedure can have very different consequences if it’s applied to a workstation supporting plant operations.

## Monitoring that still works during isolation

There’s a slightly circular problem with sending all your OT logs to a corporate security information and event management (SIEM) platform. The moment you isolate the site, the people investigating the incident may lose their live view of it.

For this facility I’d keep a local collection point with sufficient storage and an approved way for site personnel to review events while disconnected. The corporate SIEM gets a copy during normal operation. I’d want the local view to cover boundary decisions, changes to firewall policy, authentication events and audit records from the historian and engineering applications where those products support them.

Two details I’d spend time on are **timestamps and collection health**.

I’d retain the original event time and the time the collector received the record. After reconnection, a batch of overnight events might arrive at head office at lunchtime. Sorting by arrival time would put the reporting export several hours after the operator noticed the discrepancy.

### Checking that the logs are usable

One check I’d include in the lab is to follow a routine report retrieval from the original application audit record through to the local dashboard. I’d compare the raw event with the fields the collector extracted. In particular, I want the service identity, action, result, dataset identifier and original timestamp to survive parsing.

Imagine the application logs `result=denied` but the dashboard shows a blank outcome after a software update. The collector is receiving events and its health indicator is green. A search for denied requests will still miss that record. I’d keep a small set of representative audit events with the parser configuration so the team can repeat that check after an upgrade.

I’d also watch the age of the last event from busy sources, the collector’s queue depth and dropped-event counters. For a quiet source that only records configuration changes, I’d use a supported health indication. Otherwise it’s difficult to tell a quiet shift from an interruption to logging.

## CI Fortify and sustained disconnection

The part of my work on CI Fortify that I want to explore here is the relationship between **being able to disconnect** and **being able to continue operating**. I’d want separate evidence for each.

There’s a useful example in the Australian Government’s work on the Security of Critical Infrastructure Act (SOCI Act). On page 10 of its [consultation paper on proposed enhancements to the Critical Infrastructure Risk Management Program (CIRMP) Rules](https://www.homeaffairs.gov.au/how-to-engage-us-subsite/files/consultation-on-enhancements-to-cirmp-rules/consultation-paper-proposed-amendments-enhance-cirmp.pdf#page=11), Home Affairs describes a possible measure for critical systems. They could operate independently enough to be isolated from other IT systems and networks for three months while maintaining critical services.

I’m borrowing those three months as an engineering scenario. The paper describes a proposal. It doesn’t establish a universal three-month obligation or prescribe the tests below.

For me, the security question during that period is whether the site can still detect and respond to a second incident. I’d want the on-site team to receive the critical alerts locally, review the underlying events and contact the incident lead through an agreed channel that remains available. Retaining logs for three months is of limited use if nobody sees the alert until reconnection.

## Restoring access and verifying the controls

Before restoring the reporting exchange, I’d want evidence that the affected identities and systems have been dealt with, that the boundary policy matches the approved configuration and that the site can still see the relevant security events.

During an authorised recovery exercise, I’d follow one routine report refresh through the firewall logs and the OT DMZ application audit trail. I’d verify that the expected service identity performed a read, confirm that the local and corporate views agree and reconcile events queued during isolation. I’d keep any gaps in the incident record visible in the handover.

Restoring the reporting feed is a separate decision from restoring remote maintenance access. Each service needs its own reason to return and someone responsible for validating it.

## Closing thoughts

The operator raised a perfectly reasonable concern about the trend. The reporting delay explained it. The compromised account still needed a response.

What I’d want to see at the end of this exercise is a security analyst who can explain which connection the firewall stopped, which action the application allowed and how far the evidence takes us. If the site disconnects tomorrow, I’d want the person on shift to have access to the same evidence locally.

---

*The views expressed here are my own. The facility, software behaviour, figures and test scenarios are fictional and do not describe any employer or client environment.*
