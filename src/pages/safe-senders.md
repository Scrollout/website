---
layout: ../layouts/Markdown.astro
title: Safe Senders
description: Free Safe Senders service - a DKIM-based list of qualified domains that reduces false positives. Included in the RBL service.
form: safe-senders
lead: Safe Senders is a more promising, comprehensive and easy-to-use service than those based on IP reputation and SPF alone. It is included in the RBL service.
---

> Scrollout F1 gateway already includes this service. Do not attempt to re-include it.

**Security.** With today's validation systems, qualified domain names are less exposed to scam messages, even when those are sent from exploited sources with good reputation but forged senders.

**Deliverability.** Minimizes the risk of legitimate messages being flagged as spam (false positives), regardless of IP reputation and content.

## Who qualifies

**Qualified:**

- SMB/SME companies, public institutions, news/media agencies and popular e-commerce websites.
- Institutions in the public sector.
- Individuals sending personal or professional messages.

**Not qualified:**

- ISPs/ESPs providing shared email service.
- Public domains providing shared services: file sharing, blogs, forums and so on.
- Any domain name with poor reputation.

| Qualified | Not qualified |
|---|---|
| microsoft.com, apple.com, myblog.blogspot.com, amazon.com | hotmail.com, icloud.com, blogspot.com, amazonses.com |

## Requirements: DKIM

- The domain names and sending email services must have a DKIM signature system.
- Receiving email services must have DKIM validation.

Scrollout email gateway simplifies both (signature and validation) and can be used to upgrade outdated messaging services.

## Limitations

The risk of infected attachments and malware links, more often sent from an exploited legitimate source, remains. Safe Senders should not be used to skip attachment scanning or cancel URL scoring.
