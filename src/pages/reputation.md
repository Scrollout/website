---
layout: ../layouts/Markdown.astro
title: Reputation (RBL)
description: Online RBL, RWL and reputation services for IPs, domains and name servers, with Postfix and SpamAssassin setup.
form: removal
lead: Real-time block list, white list and reputation services for IPs, domains and name servers. Files can be downloaded and implemented in SpamAssassin.
---

> Scrollout F1 gateway already includes this service. Do not attempt to re-include it.

## Contribute

Hosting RBL servers has a monthly cost. If you want to contribute, use the [donation links](/#donate).

## Postfix implementation

```text
smtpd_recipient_restrictions =
  ...
  permit_mynetworks
  permit_sasl_authenticated
  reject_unauth_destination
  reject_unauth_pipelining
  ...
  permit_dnswl_client wl-ip.rbl.scrolloutf1.com=127.2.100.2
  permit_rhswl_client wl-domain.rbl.scrolloutf1.com=127.1.100.2
  reject_rhsbl_helo bl-domain.rbl.scrolloutf1.com=127.1.0.2
  reject_rhsbl_reverse_client bl-domain.rbl.scrolloutf1.com=127.1.0.2
  reject_rhsbl_sender UnsafeSenders.rbl.scrolloutf1.com=127.1.0.2
  ...

postscreen_dnsbl_sites =
  bl-ip.rbl.scrolloutf1.com*2
  wl-ip.rbl.scrolloutf1.com*-2
```

## SpamAssassin files

Install them in `/etc/spamassassin/`.

| File | Scope | Lists | Zones |
|---|---|---|---|
| `04_scrolloutf1_dkim.cf` | Reputation for the sender domain (DKIM signed only). SpamAssassin 3.4.0 and later. | blacklist and whitelist | `reputation-domain.rbl.scrolloutf1.com` |
| `05_scrolloutf1_rbl.cf` | Reputation for sender (client) IP addresses. | blacklist and whitelist | `reputation-ip.rbl.scrolloutf1.com` |
| `06_scrolloutf1_uribl.cf` | Reputation for name servers (names and IPs), domains and IP addresses found in URIs. | blacklist only | `reputation-ns.rbl.scrolloutf1.com`, `reputation-domain.rbl.scrolloutf1.com`, `reputation-ip.rbl.scrolloutf1.com` |

<!-- TODO(confirm): the .cf download links at the bottom of the archived RBL page were attachments and were not captured. Provide the three files so they can be served from /public/rbl/. -->
