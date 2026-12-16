---
layout: single
title: Technology Resilience and OT Isolation
permalink: /Technology-Resilience-and-OT-Isolation/
tags: ["OT Security", "Security Engineering"]
excerpt: A shift handover, a replacement engineering workstation and three months of process data at a fictional gas plant. These are the checks I’d use to assess whether the site can keep operating while disconnected.
---
It’s the first shift change since a gas processing facility disconnected from its corporate network. The operator finishing up for the day has had the same process display open for twelve hours. The trends are updating and the plant is still supplying gas.

I’m interested in what happens when the next operator sits down.

Can they start a fresh session, bring up the same display and pull up the trend from the beginning of the previous shift? If they can, I’d like to know where that trend came from. There’s a fair difference between seeing a line on a screen and being able to retrieve the underlying data again tomorrow.

In [my last article]({{ '/Moving-from-IT-to-OT-Cybersecurity/' | relative_url }}), I wrote about moving from IT into operational technology (OT) cybersecurity. One area I’ve since worked on is developing cyber recovery guidance for OT isolation. It brings together a few things I enjoy working on, including Windows administration, secure configuration, logging and troubleshooting.

For this article, I’m going to follow three fairly ordinary engineering tasks through a long period of isolation.

## CI Fortify and the ability to operate

The part of my work on CI Fortify that I want to explore here is the relationship between **being able to disconnect** and **being able to continue operating**. I’d want separate evidence for each.

There’s a useful example in the Australian Government’s work on the Security of Critical Infrastructure Act (SOCI Act). On page 10 of its [consultation paper on proposed enhancements to the Critical Infrastructure Risk Management Program (CIRMP) Rules](https://www.homeaffairs.gov.au/how-to-engage-us-subsite/files/consultation-on-enhancements-to-cirmp-rules/consultation-paper-proposed-amendments-enhance-cirmp.pdf#page=11), Home Affairs describes a possible measure for critical systems. They could operate independently enough to be isolated from other IT systems and networks for three months while maintaining critical services.

I’m borrowing those three months as an engineering scenario. The paper describes a proposal. It doesn’t establish a universal three-month obligation or prescribe the tests below.

What I like about that timeframe is that it gives equipment a chance to break. Someone will need historical data, a shift roster will turn over several times and a maintenance job that could wait a few days may well fall due.

## The plant and the scope of the exercise

Imagine an Australian oil and gas operator with an onshore processing facility supplying natural gas to a domestic transmission network. Operators use a distributed control system (DCS) to monitor the process. A site historian records selected process values over time. Engineers use a separate workstation to maintain the applications and investigate equipment issues.

The corporate office normally receives a copy of production data for reporting. It also hosts the engineering document library and software catalogue.

For this exercise, the site loses access to those corporate services. The field equipment is healthy, the local control environment is available and the site still has the external communications required to coordinate gas delivery. Those are explicit assumptions. Proving that the facility could run without those communications would be a different exercise.

<figure style="margin:2rem auto;max-width:440px">
  <svg viewBox="0 0 360 280" width="100%" role="img" aria-label="At site, the DCS supplies process values to the site historian. Operators use local displays. The corporate reporting copy is unavailable while isolated." xmlns="http://www.w3.org/2000/svg">
    <g fill="var(--panel)" stroke="var(--link)" stroke-width="1.4">
      <rect x="8" y="35" width="144" height="48" rx="5"/>
      <rect x="208" y="35" width="144" height="48" rx="5"/>
      <rect x="208" y="111" width="144" height="48" rx="5"/>
      <path d="M152 59H207l-6-5m6 5-6 5M280 83v27l-5-6m5 6 5-6" fill="none"/>
    </g>
    <g fill="currentColor" font-size="14" text-anchor="middle">
      <text x="80" y="64">DCS</text>
      <text x="280" y="64">Site historian</text>
      <text x="280" y="140">Local trend display</text>
      <text x="180" y="193" fill="var(--muted)">Corporate connection unavailable</text>
      <text x="180" y="253">Corporate reporting copy</text>
    </g>
    <path d="M8 208H352" stroke="var(--muted)" stroke-dasharray="5 5"/>
    <text x="8" y="20" font-size="13" font-weight="bold" fill="var(--link)">At the facility</text>
  </svg>
  <figcaption style="color:var(--muted);font-size:0.9rem">The data path for one trend in this example. The site keeps its own history.</figcaption>
</figure>

I’d use a representative test environment with simulated process values and the same relevant application versions as the site. The examples below are checks on that environment. I wouldn’t disconnect a running plant or interrupt an operator’s session to see what happens.

## First shift change — opening a trend from scratch

Let’s take a single trend showing the temperature at the outlet of a gas cooler. An operator has noticed the temperature moving around a little more than usual and wants to compare the last two shifts.

There are three pieces of information on that screen that I’d check separately.

| What the operator sees | What I’d check |
|---|---|
| A current temperature | The value changes with the simulated input and carries the expected timestamp and engineering unit. |
| A trend covering the last shift | A newly opened display can retrieve the earlier samples from the site historian. |
| A gap in the recorded data | The display identifies missing or invalid data without drawing a convincing straight line across the gap. |

For the test, I’d give the simulated temperature a recognisable shape. Say it sits at 32 °C, increases to 35 °C for ten minutes and then returns to 32 °C. I’d include a short period of missing data elsewhere in the trace.

That gives the engineer checking the display something concrete to compare against. A screenshot of a steady 32 °C tells me very little. Seeing the ten-minute change in the right place, with the gap preserved, tells me considerably more.

I’d repeat the check from a fresh session using the incoming operator’s normal role in the test environment. That covers something the outgoing operator’s screen can’t tell me. The application has to open, the user has to be recognised and the saved trend has to resolve its data source.

One detail I’d record in the test sheet is the time zone. If the historian stores UTC and the client displays Western Australian time, a change at 02:00 UTC should appear at 10:00 AWST. It’s a small detail until two engineers start comparing screenshots.

## A few weeks in — replacing an engineering workstation

For the next part of the exercise, assume the engineering workstation needs replacing. The operators still have their displays. An engineer needs to get a spare workstation ready for an upcoming maintenance job.

This is where I’d get quite specific about what we mean by *recovered*.

A Windows desktop and a successful backup job are useful milestones. The point at which I’d be comfortable handing the workstation back to the engineer is when they can open the approved project, recognise the correct revision and perform the intended engineering task.

I’d pick a task that can be completed entirely offline, such as opening a project and comparing it with the previous approved revision. There’s no reason for this example to involve a live controller.

Here’s a cut-down version of the record I’d keep for the exercise.

| Item | Evidence I’d want from the replacement workstation |
|---|---|
| Workstation build | The operating system build and configuration match the approved engineering baseline. |
| Engineering software | The application, required device libraries and patches match the project’s documented versions. |
| Licensing | The application opens with the required features available under the vendor’s supported offline arrangements. |
| Project files | The engineer can identify the approved revision and verify the restored copy against the release record. |
| Functional check | The comparison shows a known difference between two sample revisions, with no unexpected conversion prompts. |

The device libraries are worth calling out. Imagine the project opens, but the editor displays several objects as unknown because the spare is missing a vendor library. The project file is there, the application is installed and Windows is quite happy. The engineer still can’t complete the comparison.

The useful outcome from that exercise would be to add the exact library version to the build record, retain the approved installation media locally where licensing permits and repeat the restore on a clean spare.

I’d also capture the elapsed time. If the maintenance window is four hours and it takes six to prepare the workstation, that’s something I’d want to know while there’s still time to change the plan.

## Three months of process data

I quite like this part of the example because you can put some numbers against it.

Assume the site historian normally retains a year of process history. A separate forwarding service sends a subset of those values to a corporate reporting system. While disconnected, the forwarding service holds unsent records in a local queue.

It would be easy to look at the historian’s twelve months of retention and conclude that three months is covered. I’d want to see the settings and storage figures for the queue as well. It has a different job and may have a completely different retention limit.

For a worked example, let’s use the following fictional figures.

| Input | Value |
|---|---:|
| Process values forwarded | 2,000 |
| Average rate per value | One record every 10 seconds |
| Average stored size per queued record | 80 bytes |
| Usable queue capacity | 100 GB |

That works out to 200 records per second. Using decimal gigabytes and 90 days as a convenient approximation for this calculation:

- 200 × 80 = **16,000 bytes per second**
- 16,000 × 86,400 = **1.3824 GB per day**
- 1.3824 × 90 = **124.416 GB over 90 days**

At that average rate, the 100 GB queue would reach capacity a little over 72 days in. The site historian could still have every sample.

The next thing I’d look at is what the application does when the queue fills. An age limit might discard records earlier. A shared disk might also be in use by other applications. I’d check the vendor documentation and confirm the behaviour with a small, bounded queue in the lab.

The 80 bytes here is an assumption. For an actual estimate I’d measure the change in allocated storage over a representative period, including a busy shift. A system that records changes in value can produce very different volumes on a steady day and during a plant start-up.

### Choosing what needs to be retained

Suppose the corporate copy is used to produce a monthly report and the reporting team can regenerate it from the site historian. In that case, I’d try regenerating a sample report from the local records before recommending more queue storage.

I’d compare the result with a known report for the same interval. For our gas cooler, that means checking that both reports handle the missing samples in the same way. Averages can look quite plausible even when one report has treated missing values as zero.

If the reports agree and the site can retain all the required source data, replaying every queued record may be unnecessary. If the queue contains information that the historian never stored, we’ve got a different design decision to make.

That distinction matters to the original objective. Losing a corporate report and losing the operator’s ability to review a shift are two different outcomes, even when both applications use the same temperature measurement.

## Bringing the reporting copy back up to date

Once reconnection has been authorised, there’s still a fairly interesting capacity problem to work through. The plant keeps producing new data while the reporting system catches up.

Assume we’ve retained all 90 days of records and the reporting system can accept 600 records per second in total. New records account for 200 of those every second. That leaves 400 records per second available to reduce the backlog.

At that rate, **90 days of queued data takes 45 days to catch up**. That’s an idealised estimate with no interruptions, retries or competing workloads. It’s also a good reason to include the recovery period in a design review.

I’d want the reporting team to be able to tell which intervals are complete during those 45 days. A current value on a dashboard can happily coexist with several weeks of missing history.

For the lab exercise, I’d use a much smaller dataset with a known start and end time. I’d compare a sample of timestamps, values and quality indicators at both ends, including the records either side of the interruption. I’d also check that a repeated transfer doesn’t count the same record twice.

## What I’d put in the engineering handover

For each task I’d keep the application versions, the expected result, the observed result and a reference to the evidence. I’d also record anything the exercise didn’t establish.

| Exercise | Evidence | Limit of the result |
|---|---|---|
| Shift handover | A fresh session shows the expected temperature change, time and data gap. | This covers one display and one operator role. |
| Workstation replacement | An engineer completes the offline comparison on the spare and records the elapsed time. | This covers the tested project and software versions. |
| Reporting interruption | Measured queue growth, a capacity calculation and a reconciled sample report. | Projected storage and catch-up times depend on actual workload. |

I’d much rather read a handover that says *we restored this project on this build in two hours, and these are the checks the engineer completed* than one that says *workstation recovery successful*. The first one gives the next person enough information to repeat the exercise after a software upgrade.

## Closing thoughts

The part of OT isolation I find most interesting is how quickly a discussion about network connectivity turns into a discussion about ordinary maintenance.

By the end of this example I’m looking at a trend display, a vendor library and a disk allocation. Each one tells me something different about the ability to keep working while disconnected.

Three months gives us a useful period to design around. The first shift change gives us somewhere to start.

---

*The views expressed here are my own. The facility, software behaviour, figures and test scenarios are fictional and do not describe any employer or client environment.*
