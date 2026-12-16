---
layout: single
title: Technology Resilience and OT Isolation
permalink: /Technology-Resilience-and-OT-Isolation/
tags: ["OT Security", "Security Engineering"]
excerpt: A compromised corporate account, a discrepancy at shift change and the engineering behind network segmentation, monitoring and isolation at a fictional gas plant.
---
The night shift has just handed over at an onshore gas processing facility. The incoming operator opens a trend for the outlet temperature of a gas cooler. There’s a small rise in temperature just before handover, followed by a return to normal.

An engineer in the corporate office looking at the morning production report can’t see it.

I’d probably start by checking whether we were looking at the same time interval and the same type of data. I’ve deliberately picked a fairly unremarkable example. A short change in temperature can disappear quite easily when you put twelve hours of process data into a report.

Now add one piece of information that the operator doesn’t have. The corporate security team has confirmed that someone used a reporting analyst’s account without authorisation overnight.

We’ve got a discrepancy in the data and a confirmed cyber incident. At this point, we don’t know whether they’re related.

In [my last article]({{ '/Moving-from-IT-to-OT-Cybersecurity/' | relative_url }}), I wrote about moving from IT into operational technology (OT) cybersecurity. Two areas of my work that come together quite nicely here are network segmentation and centralised logging. One determines which systems should be able to communicate. The other helps us establish what actually happened.

## Starting with the reporting requirement

Our fictional Australian oil and gas operator supplies natural gas to a domestic transmission network. The site’s distributed control system (DCS) provides operators with live process information. A local historian stores selected measurements over time.

Someone in the corporate office needs to see yesterday’s production figures. I’d start a design review by writing down exactly what they need from the site. In this case it’s a set of approved measurements, their timestamps, units and quality indicators, updated every fifteen minutes.

That gives me a much narrower requirement than *the reporting team needs access to the historian*.

For this example, I’d keep the operational history at site and publish a subset of the data to an industrial demilitarised zone (IDMZ). This is a separate network between enterprise IT and OT where the two environments can exchange information through explicitly approved services. A corporate reporting service retrieves the published copy. Analysts work with the corporate report.

<figure style="margin:2rem auto;max-width:440px">
  <svg viewBox="0 0 360 366" width="100%" role="img" aria-label="OT publishes selected measurements to a copy in the industrial DMZ. Corporate reporting retrieves that copy. Both connections end in the DMZ. Analysts use the corporate report." xmlns="http://www.w3.org/2000/svg">
    <g fill="var(--panel)" stroke="var(--line)">
      <rect x="6" y="4" width="348" height="78" rx="6"/>
      <rect x="6" y="143" width="348" height="78" rx="6" stroke="var(--link)"/>
      <rect x="6" y="282" width="348" height="78" rx="6"/>
    </g>
    <g fill="var(--link)" font-size="14" font-weight="bold">
      <text x="22" y="32">Enterprise IT</text>
      <text x="22" y="171">Industrial DMZ</text>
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
  <figcaption style="font-size:0.9rem;color:var(--muted)">Arrows show which service initiates each connection. Both sessions terminate in the IDMZ. The measurements travel from site to the corporate report.</figcaption>
</figure>

That last distinction is worth making. A diagram showing an arrow pointing out of OT can give the impression that communication is physically one-way. A conventional network session can carry responses in both directions. A true unidirectional transfer requires a design that enforces that property.

## Turning the diagram into network policy

When I’m looking at firewall rules, I like being able to put the engineering requirement alongside the rule. For the reporting function above, I’d expect a record along these lines.

| Initiator | Destination | Permitted purpose |
|---|---|---|
| Site publishing service | IDMZ receiving service | Submit the approved dataset |
| Corporate reporting service | IDMZ reporting interface | Retrieve the published dataset |
| Analyst’s workstation | Corporate reporting application | View production reports |

These are separate permissions. The corporate reporting service has no business initiating a connection to the site historian. The analyst’s workstation has no business connecting directly to either the IDMZ or the control network.

I’d restrict each permitted connection to the named systems and required application service, with other traffic between zones denied by default. Putting the systems on separate VLANs gives us a place to draw a boundary. The policy applied where those networks communicate is what enforces it.

There’s a second part to this that a firewall rule alone can’t express. The corporate service needs permission to read the published copy. It has no reason to change the dataset, administer the IDMZ service or sign in to an engineering workstation. I’d expect distinct service identities and application permissions to reflect that.

I’d also review remote engineering support separately. If a vendor needs an approved maintenance session, that’s a different task with its own access arrangements, authorisation, time limit and session records. It shouldn’t be bundled into a permanent reporting connection.

In our example, someone using the analyst’s account could still see information the analyst is entitled to view. That’s a real incident. The design aims to contain its consequences by keeping that account’s authority within enterprise reporting.

## The six minutes missing from the report

Back to the gas cooler. The operator’s display shows a rise from 32 °C to 35 °C between 05:40 and 05:46, local time. The corporate report shows 32 °C for the hour.

I’d get the control systems engineer and the reporting engineer to pull up the same measurement together. Before comparing values, I’d check the tag identifier, units, time zone, quality flags and aggregation method. In Western Australia, 05:40 AWST is 21:40 UTC on the **previous day**. That’s an easy way to end up comparing two entirely different shifts.

In this fictional case, both systems have the same underlying samples. The report displays an hourly average rounded to a whole degree. Assuming evenly spaced, valid samples and a steady 32 °C for the other 54 minutes, the average is:

**(54 × 32 + 6 × 35) ÷ 60 = 32.3 °C**

Rounded to a whole degree, the report shows 32 °C. The hourly maximum would have shown 35 °C. I’d include both the average and the maximum if the team needs to see short excursions.

We can now explain the difference between the two screens. We still haven’t accounted for what someone did with the analyst’s account.

I wouldn’t expect a shift operator to identify an account compromise from a temperature trend. The operator can tell me whether the change is consistent with what was happening at the plant. The security team needs a separate record of who accessed the systems, what they did and which activity crossed a network boundary.

## Reconstructing the activity from logs

One of the more useful exercises when setting up log collection is to take a single incident and try to write the timeline you’d want to have in front of you. Here’s mine for this example. All times are AWST.

| Time | Evidence | What it tells us |
|---|---|---|
| 05:34 | Corporate identity service records a sign-in to the analyst’s account | An authenticated session started. The sign-in alone doesn’t tell us who was at the keyboard. |
| 05:37 | Reporting application records an export under that session | The session retrieved a production report. The application audit record identifies which report. |
| 05:40–05:46 | Site historian records the temperature change with valid quality flags | The site recorded the change. The flags describe sample quality, not the cause of the change. |
| 05:48 | The IT boundary firewall denies a connection from the analyst’s workstation to the IDMZ reporting interface | The firewall enforced the restriction on that connection. It identifies the source device, not necessarily the person using it. |
| 06:00 | The site publisher and IDMZ receiver record the same batch identifier and sample count | We can locate the corresponding records and compare their contents. Matching counts alone don’t prove the values agree. |

The denied connection is the event I’d want the security team to follow up. In our design only the corporate reporting service initiates that connection. I’d look for the corresponding endpoint event and check which application made the request before attributing it to the compromised session.

There are two separate conclusions I’d put in the handover. We’ve explained the discrepancy through the report calculation. We’ve also confirmed unauthorised use of a corporate account and observed a denied connection from its usual workstation. **We haven’t established that anyone accessed OT or changed a process value.**

A single deny record can’t establish that every other connection was blocked. I’d review the permitted sessions for the same period, the IDMZ application audit records and relevant OT sign-ins and configuration changes. I’d document any gaps in that evidence alongside the findings.

## Monitoring that still works during isolation

There’s a slightly circular problem with sending all your OT logs to a corporate security information and event management (SIEM) platform. The moment you isolate the site, the people investigating the incident may lose their live view of it.

For this facility I’d keep a local collection point with sufficient storage and an approved way for site personnel to review events while disconnected. The corporate SIEM gets a copy during normal operation. I’d want the local view to cover boundary decisions, changes to firewall policy, authentication events and audit records from the historian and engineering applications where those products support them.

Two details I’d spend time on are **timestamps and collection health**.

I’d retain the original event time and the time the collector received the record. After reconnection, a batch of overnight events might arrive at head office at lunchtime. Sorting by arrival time would put the reporting export several hours after the operator noticed the discrepancy.

I’d also give the team a way to distinguish a quiet system from a failed collector. A last-received timestamp is useful for a busy source. For an application that only writes an audit event when someone changes its configuration, I’d use a supported health indication or a routine, approved test event in the lab. An empty dashboard is difficult to interpret without knowing whether the data is still arriving.

## CI Fortify and sustained disconnection

The part of my work on CI Fortify that I want to explore here is the relationship between **being able to disconnect** and **being able to continue operating**. I’d want separate evidence for each.

There’s a useful example in the Australian Government’s work on the Security of Critical Infrastructure Act (SOCI Act). On page 10 of its [consultation paper on proposed enhancements to the Critical Infrastructure Risk Management Program (CIRMP) Rules](https://www.homeaffairs.gov.au/how-to-engage-us-subsite/files/consultation-on-enhancements-to-cirmp-rules/consultation-paper-proposed-amendments-enhance-cirmp.pdf#page=11), Home Affairs describes a possible measure for critical systems. They could operate independently enough to be isolated from other IT systems and networks for three months while maintaining critical services.

I’m borrowing those three months as an engineering scenario. The paper describes a proposal. It doesn’t establish a universal three-month obligation or prescribe the tests below.

For the engineering team, that period changes the storage calculation. Suppose the local collector writes 2 GB a day under normal conditions. Ninety days would consume about 180 GB before allowing for indexing, bursts of activity, reserved space or any history we need to retain from before the incident. I’d measure actual disk growth under representative conditions and check the retention settings as well. A collector configured to delete records after 30 days will happily do so on a half-empty disk.

## Proving the boundary and the ability to operate

I’d use a representative lab with simulated process values for the following checks. I’d agree the expected results with the controls and network engineers before the exercise and keep the site’s live operations out of it.

| Check | Evidence I’d keep |
|---|---|
| Normal reporting | The approved batch appears in the corporate report. The two boundary devices record the expected sessions terminating in the IDMZ. |
| Access policy | The reviewed policy permits the reporting service and denies direct analyst access. The local collector receives the expected decision records from the exercise. |
| Isolation | The corporate report clearly shows when its data stopped updating. Local monitoring continues to receive and display new events. |
| Shift handover | The incoming operator opens a fresh session with their normal role and retrieves the six-minute change from local history. |
| Approved reconnection | The team reconciles queued events against local records, checks for gaps and duplicates, and confirms that original event times survived the transfer. |

That fresh session is important. The outgoing operator might have been looking at the same display for twelve hours. Opening it again exercises the local sign-in, the application and the historical data source together.

Before restoring reporting, I’d want the incident team to confirm that the affected access had been contained and the engineering team to review the intended connections against the approved design. Restoring the reporting feed is a separate decision from restoring remote maintenance access.

## Closing thoughts

I quite like the fact that the temperature discrepancy turned out to be rounding. The operator was right to raise it, the instrument recorded a genuine change in our simulation and the report produced exactly the figure it was configured to produce.

The more interesting event was a workstation trying to do something the reporting design didn’t require. The network policy gave us a way to stop that connection. The logs gave us a way to explain the decision. Keeping those records available locally meant the investigation could continue after the site disconnected.

That’s what I’d want to come away with from an isolation exercise. The next operator can pick up the shift, and the engineer investigating the incident can still build a timeline.

---

*The views expressed here are my own. The facility, software behaviour, figures and test scenarios are fictional and do not describe any employer or client environment.*
