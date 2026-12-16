---
layout: single
title: Moving from IT to OT Cybersecurity
permalink: /Moving-from-IT-to-OT-Cybersecurity/
tags: ["OT Security", "Personal"]
excerpt: What I learnt moving from penetration testing and cloud security into industrial environments, working alongside engineers and getting to know the processes behind the technology.
---
If you've read through some of my other posts, you've probably noticed that a fair amount of my early interest in cybersecurity revolved around penetration testing, binary exploitation and Capture the Flag (CTF) challenges.

I've always enjoyed understanding how things work, particularly when it involves pulling something apart and figuring out why it behaves the way it does. This was largely what attracted me to cybersecurity in the first place.

Since then, my career has taken me through penetration testing, security engineering, cloud security and eventually into operational technology (OT) cybersecurity.

Working in OT has introduced me to an area of cybersecurity that I find particularly interesting. There's a considerable amount of crossover between traditional IT security and OT security, although the environments in which those skills are applied can be quite different.

Having worked across both, I thought it would be worthwhile documenting some of my experiences, observations and the things I've learnt along the way.

## My background

I started my professional career in IT support while completing my degree in cybersecurity. Like many people working in IT support, I spent a considerable amount of time troubleshooting networking issues, managing endpoints, administering user accounts and generally figuring out why things weren't working.

Outside of work and university, I spent a lot of my time on platforms such as Hack The Box, participating in CTFs and experimenting with various technologies. Some of the [writeups from that period]({{ '/writing/' | relative_url }}) are still available on this website.

After moving into cybersecurity consulting, I initially spent some time working in penetration testing before transitioning into defensive security and security engineering.

Much of my work during this period involved Microsoft security technologies, including:

- Microsoft Sentinel
- Microsoft Defender for Endpoint
- Microsoft Defender for Cloud
- Microsoft Entra ID
- Microsoft Purview

I also worked with vulnerability management platforms, security configuration standards, identity and access management, and the implementation of security controls aligned with the Australian Signals Directorate's Essential Eight.

This gave me a reasonably broad understanding of enterprise IT environments and how different security technologies interact with one another.

Eventually, I had the opportunity to move into OT cybersecurity, where I've since worked across the energy, oil and gas, water and electricity sectors.

## An introduction to operational technology

For anyone unfamiliar with the term, operational technology broadly refers to the hardware and software used to monitor and control physical devices, processes and infrastructure.

This includes systems responsible for activities such as generating electricity, treating water, transporting gas and operating manufacturing facilities.

A few examples of technologies commonly encountered within these environments include:

| Technology | Purpose |
|---|---|
| Programmable Logic Controller (PLC) | Executes control logic associated with equipment and industrial processes. |
| Remote Terminal Unit (RTU) | Collects information and supports control of equipment, often at geographically distributed locations. |
| Human Machine Interface (HMI) | Provides operators with a visual interface for monitoring and interacting with a process. |
| Supervisory Control and Data Acquisition (SCADA) | Supports supervisory monitoring and control of industrial processes, often across distributed locations. |
| Distributed Control System (DCS) | Provides integrated monitoring and control across industrial processes. |
| Engineering Workstation (EWS) | Provides engineers with software used to configure, maintain and troubleshoot industrial systems. |
| Process Historian | Collects and stores historical process information for analysis and reporting. |

Depending on the industry and environment, you may also encounter specialised telecommunications infrastructure, power management systems, protection systems and instrumentation.

Interestingly, a considerable portion of the underlying technology will already be familiar to anyone coming from an IT background.

Windows Server, Active Directory, Linux, virtualisation platforms, switches, routers, firewalls and SQL databases are all technologies that can be encountered within industrial environments.

The difference becomes considerably more apparent once you begin looking at what those technologies support.

## Understanding the physical process

One of the things I've come to appreciate about OT cybersecurity is the importance of understanding the physical process associated with the technology you're working with.

Consider a relatively simple example involving a water storage tank.

<figure style="margin:2rem auto;max-width:360px">
  <svg viewBox="0 0 360 260" width="100%" role="img" aria-label="Water enters a storage tank from above and flows through a pump to the outlet." xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke="var(--link)" stroke-width="2.5" stroke-linejoin="round">
      <path d="M30 43H115V84m-6-7 6 7 6-7M115 184v31h82M245 215h88m-7-6 7 6-7 6"/>
      <rect x="40" y="65" width="150" height="119" rx="9"/>
      <path fill="var(--link)" fill-opacity=".13" d="M40 134q18-8 37 0t38 0 38 0 37 0v41q0 9-9 9H49q-9 0-9-9Z"/>
      <circle cx="221" cy="215" r="24"/>
      <path d="M210 201l25 14-25 14Z"/>
    </g>
    <g fill="currentColor" font-size="16">
      <text x="30" y="30">Water inlet</text><text x="115" y="115" text-anchor="middle">Water tank</text>
      <text x="221" y="177" text-anchor="middle">Pump</text><text x="342" y="246" text-anchor="end">Water outlet</text>
    </g>
  </svg>
</figure>

Even a relatively straightforward physical process like this can involve instrumentation, electrical equipment, control systems, operator interfaces and supporting infrastructure.

There are engineers responsible for designing the process, engineers responsible for implementing the control logic, operators responsible for monitoring the equipment and maintenance personnel responsible for keeping everything running.

Each of these groups interacts with the technology differently.

From a cybersecurity perspective, it's quite easy to become focused on the individual assets within an environment. You might identify a Windows workstation, determine its operating system version, review its configuration and assess it against a particular security standard.

However, that information alone tells you very little about the significance of the workstation.

For example:

- What operational function does it perform?
- Who is responsible for maintaining it?
- How frequently is it used?
- Is it required during normal operations or only during maintenance?
- What are the consequences of it becoming unavailable?
- Are there specific vendor requirements associated with it?

These are relatively simple questions, although answering them can require input from several different engineering disciplines.

I've found that developing an understanding of the operational context surrounding a piece of technology makes subsequent cybersecurity discussions considerably more productive.

## Beyond the CIA triad

If you've spent any time reading introductory OT cybersecurity material, you've probably come across a variation of the following comparison.

| Traditional IT | Operational Technology |
|---|---|
| Confidentiality | Availability |
| Integrity | Integrity |
| Availability | Confidentiality |

The confidentiality, integrity and availability (CIA) triad is often reversed when introducing the differences between IT and OT cybersecurity.

While this is a useful starting point, I think it oversimplifies some of the considerations associated with industrial environments.

Availability is obviously important. An interruption to an industrial process can have significant financial, operational and potentially environmental consequences.

However, the integrity of information can be equally important.

An operator who is unable to access process information is in a considerably different position from an operator who has access to incorrect process information and believes it to be accurate.

There are also situations where the continued availability of a system may be undesirable from an operational safety perspective.

Confidentiality remains relevant as well, particularly when dealing with commercially sensitive engineering information, intellectual property, operational data and information associated with critical infrastructure.

The relative importance of each consideration ultimately depends on the system, its purpose and the consequences associated with its failure.

This is where understanding the underlying process becomes particularly valuable.

## Technology lifecycles

Coming from an enterprise IT background, I was accustomed to relatively frequent changes in technology.

Operating systems reach their end of support, applications are upgraded, infrastructure is refreshed and organisations progressively migrate towards newer platforms and services.

Cloud environments take this a step further, with vendors regularly introducing new capabilities, modifying existing services and retiring older functionality.

Industrial environments can operate on considerably different timescales.

It's entirely conceivable for industrial equipment to remain operational for several decades, with the expectation that the technology supporting it will continue to function throughout that period.

A piece of equipment commissioned several years ago may still be performing its intended function perfectly well. The associated software, operating system and supporting infrastructure may have progressed through several technology lifecycles during that same period.

This creates an interesting challenge when attempting to maintain the cybersecurity of an industrial system.

| Consideration | Typical enterprise IT environment | Typical OT environment |
|---|---|---|
| Technology lifecycle | Generally measured in years | Can extend across decades |
| Technology ownership | Often centralised within IT | Distributed across engineering and operational teams |
| Maintenance | Regularly scheduled maintenance | May depend on production and operational requirements |
| Software compatibility | Primarily application dependent | May involve hardware, firmware and engineering software dependencies |
| Vendor involvement | Varies considerably | Can be closely tied to engineering support arrangements |
| Technology replacement | Often part of a refresh programme | May require a dedicated engineering project |

These are broad generalisations, and there are certainly enterprise IT environments with similar constraints.

However, the extent to which these considerations influence technology decisions in OT is something I found particularly interesting when transitioning into the industry.

## Implementing security controls

A considerable portion of my experience in cybersecurity has involved implementing security controls.

This is an area where I found my IT background particularly useful, although it was also an area where I had to adjust my approach.

Take secure configuration as an example.

When developing a secure configuration standard for an enterprise Windows environment, there are numerous resources available to establish a starting point. Microsoft publishes security baselines, the Center for Internet Security (CIS) maintains configuration benchmarks, and organisations often have their own internal configuration requirements.

Many of these resources remain useful within OT environments.

The additional consideration is understanding how those requirements interact with the industrial applications and equipment that rely on the underlying operating system.

A Windows workstation used by a control systems engineer may run several specialised engineering applications, each with its own compatibility requirements, licensing arrangements and vendor support conditions.

A configuration change that is relatively straightforward to implement across a fleet of corporate laptops may require considerably more investigation when applied to an engineering workstation.

Some of the considerations associated with developing a configuration standard include:

- Applicability of individual configuration requirements.
- Compatibility with installed engineering applications.
- Vendor recommendations and support arrangements.
- Existing engineering and maintenance requirements.
- Availability of representative testing environments.
- Ownership of configuration changes.
- Documentation and management of exceptions.
- Ongoing maintenance of the configuration standard.

One thing I've come to appreciate is the amount of work involved in translating a relatively simple cybersecurity requirement into something that can realistically be implemented, supported and maintained throughout the lifecycle of an industrial system.

Writing a requirement into a document is generally the easiest part.

## Working with engineers

One of the aspects of OT cybersecurity that I've enjoyed the most is the opportunity to work alongside people from a wide range of engineering backgrounds.

Depending on the environment, this can involve working with:

- Instrumentation and control engineers.
- Electrical engineers.
- Process engineers.
- Telecommunications engineers.
- Network engineers.
- Control systems specialists.
- Operations and maintenance personnel.
- Equipment manufacturers and system integrators.

Each of these groups brings a different perspective to a discussion.

A cybersecurity professional may be particularly interested in the security configuration of an operating system. A control systems engineer may be more concerned with the continued compatibility of an engineering application, while an operations team may be focused on maintaining the availability of a particular process.

All of these considerations are valid.

Something I've found particularly valuable is taking the time to understand why an environment has been designed or configured in a particular way before making recommendations.

There may be historical design decisions, vendor requirements, operational constraints or engineering considerations that aren't immediately apparent when reviewing technical documentation.

There is also a considerable amount of knowledge that exists within the people responsible for maintaining these systems.

Someone who has spent several years commissioning, maintaining and troubleshooting a particular industrial system will generally have an understanding of its behaviour that would be extremely difficult to obtain through documentation alone.

I've learnt a considerable amount simply through conversations with these individuals.

## The relationship between engineering and cybersecurity

Another interesting aspect of working in OT is the relationship between established engineering practices and cybersecurity.

Many of the concepts that cybersecurity professionals spend a considerable amount of time discussing already exist in some form within traditional engineering disciplines.

For example, engineering teams are generally familiar with concepts such as:

- Risk management.
- Redundancy and reliability.
- Change management.
- Configuration management.
- Equipment lifecycle management.
- Acceptance testing.
- Technical assurance.
- Documentation and traceability.

Although the terminology, methodologies and objectives may differ, there is a considerable amount of common ground.

Management of Change (MoC) is a good example of this.

Within an industrial environment, changes to equipment, processes and engineering configurations may be subject to established review and approval processes. These processes exist to ensure that the implications of a proposed change are understood before it is implemented.

Cybersecurity changes can have similar implications and therefore need to be considered within the broader engineering change process.

I've become particularly interested in how cybersecurity requirements can be incorporated into existing engineering practices, from the initial design of a system through to commissioning, operation, maintenance and eventual decommissioning.

<figure style="max-width:360px;margin:2rem auto">
  <ol style="border-left:2px solid var(--link);background:var(--panel);padding:1rem 1rem 1rem 2.5rem;line-height:2.2">
    <li>Concept and requirements</li>
    <li>System design</li>
    <li>Engineering and build</li>
    <li>Testing and commissioning</li>
    <li>Operations and maintenance</li>
    <li>Decommissioning</li>
  </ol>
  <figcaption style="color:var(--muted);font-size:0.9rem">Cybersecurity considerations apply throughout the lifecycle.</figcaption>
</figure>

There is a considerable opportunity to address cybersecurity requirements during the earlier stages of an engineering project, when design decisions are still being made and there is generally more flexibility to accommodate changes.

Retrofitting those same requirements into an established industrial environment can be a much more involved exercise.

## Skills that transferred from IT

For anyone currently working in IT security who is considering moving into OT, there are a number of skills that I've found particularly useful.

### Networking

A solid understanding of networking is probably one of the most useful foundations you can have when entering OT cybersecurity.

Concepts such as TCP/IP, routing, switching, VLANs, firewalls and network architecture remain highly relevant.

Industrial protocols and specialised networking technologies introduce additional areas to learn, although the underlying networking knowledge provides a useful starting point.

### Operating systems

Windows and Linux administration skills are also extremely useful.

Understanding how operating systems manage users, permissions, services, software, configuration and system events provides a foundation for working with many of the computing platforms found within industrial environments.

I've found that some of the knowledge I developed while working in IT support has continued to be surprisingly useful throughout my cybersecurity career.

### Identity and access management

My experience working with Active Directory, Microsoft Entra ID and enterprise identity management provided a useful foundation for understanding authentication, authorisation and administrative responsibilities within industrial environments.

The operational requirements associated with industrial systems introduce some interesting considerations around identity management, particularly when dealing with shared operational responsibilities and equipment supported by multiple organisations.

### Security engineering

Experience implementing security technologies is something I've found particularly valuable.

Having previously worked with security monitoring platforms, vulnerability management solutions, endpoint security products and configuration management technologies, I had some familiarity with the practical challenges associated with operating these platforms.

Many of those same considerations exist within OT, alongside additional engineering and operational requirements.

### Troubleshooting

Perhaps the most transferable skill of all is the ability to troubleshoot unfamiliar technology.

There are a considerable number of vendors, products, protocols and engineering disciplines associated with OT. Becoming intimately familiar with all of them would be a fairly unrealistic undertaking.

Being comfortable reading technical documentation, asking questions and developing an understanding of unfamiliar systems is something I think goes a long way.

## Things I'm still learning

One of the reasons I've continued to enjoy working in OT cybersecurity is the sheer amount of technology and engineering knowledge there is to explore.

Depending on the industry you're working in, you can find yourself learning about water treatment, electrical distribution, industrial automation, instrumentation, telecommunications or process control.

Each industry has its own terminology, engineering practices, regulatory requirements and operational considerations.

Some of the areas I'm particularly interested in developing a deeper understanding of include:

- Industrial automation and control engineering.
- Industrial communication protocols.
- Electrical infrastructure and power systems.
- Secure industrial network architecture.
- Operational resilience and cyber recovery.
- The application of the ISA/IEC 62443 series of standards.
- The relationship between functional safety and cybersecurity.

Working across different industries has also helped me appreciate how broad the term *operational technology* actually is.

An electrical distribution network, a water treatment facility and a continuous industrial production process may share a number of underlying technologies, while having considerably different engineering and operational requirements.

## Closing thoughts

Looking back, my transition into OT cybersecurity feels like a fairly natural progression from the things that initially interested me about technology.

When I was spending time working through CTF challenges, I enjoyed developing an understanding of unfamiliar systems, reading documentation, experimenting with technology and figuring out how individual components interacted with one another.

Much of that curiosity has remained.

These days, the systems I'm interested in happen to be considerably larger, involve a few more engineering disciplines and occasionally require me to understand things I probably should have paid more attention to in high school physics.

I've also developed a greater appreciation for the people responsible for designing, operating and maintaining the infrastructure that we interact with on a daily basis.

There's a lot of interesting engineering behind something as seemingly simple as turning on a tap or switching on a light.

I'm hoping to document some more of what I've learnt about OT cybersecurity through this website, particularly around secure configuration, industrial network architecture, asset management, operational resilience and cyber recovery.

Hopefully, some of it will be useful to anyone else making a similar transition.

## Further reading

For anyone interested in developing a better understanding of OT cybersecurity, the following are useful starting points.

- **NIST SP 800-82 Rev. 3** — Guide to Operational Technology (OT) Security.
- **ISA/IEC 62443** — Security for industrial automation and control systems.
- **ASD's Principles of Operational Technology Cyber Security** — Guidance developed in collaboration with international cybersecurity agencies.
- **Australian Energy Sector Cyber Security Framework (AESCSF)** — Cybersecurity capability and maturity guidance for the Australian energy sector.
- **MITRE ATT&CK for ICS** — A knowledge base focused on cybersecurity threats to industrial control systems.

---

*The views expressed in this article are my own and do not represent those of my employer or any organisation I've worked with. Examples are illustrative and do not describe specific client environments.*
