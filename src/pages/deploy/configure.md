---
layout: ../../layouts/Markdown.astro
title: Configure
description: Configure Scrollout F1 - connect, route traffic, tune security, feed the filters and watch the logs.
lead: An email gateway (a.k.a. firewall) is a machine, physical or virtual, installed between the Internet and your email server. Its primary role is to protect the email server by filtering incoming SMTP messages.
---

Secondarily, a gateway can act as an outgoing gateway to add features older email servers lack. For instance, Exchange 2000 and 2003 have no DKIM signing and verification, a quality improvement for message delivery.

To start using the application you only need the two steps of **basic configuration** (1.1 and 1.2 below). Video: [configuration walkthrough](https://www.youtube.com/watch?v=Yjea3jEmDvA).

## 1. Basic configuration

### 1.1 Connect

Set the network connection: IP address, subnet mask, gateway and DNS.

<img src="/img/connection.webp" srcset="/img/connection-440.webp 440w, /img/connection-720.webp 720w, /img/connection.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Connect page" width="1000" height="594" loading="lazy" decoding="async" />

### 1.2 Traffic

List your domains and the responsible email server for each domain. Each domain must be unique, but servers can repeat when one email server hosts multiple domains. The gateway becomes responsible for receiving mail for all listed domains and forwards the messages to the email servers.

Optionally, if you also send outgoing messages through the gateway, Scrollout offers a DKIM signature and the DNS values needed for each domain. If your email servers use addresses outside the standard intranet ranges (10.0.0.0/8, 192.168.0.0/24, 172.16.0.0/12), enter the range or IP in CIDR format under **OUTBOUND**.

This takes some time to process. The web interface is available before it finishes, so you can keep making other settings.

<img src="/img/traffic.webp" srcset="/img/traffic-440.webp 440w, /img/traffic-720.webp 720w, /img/traffic.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Traffic page" width="1000" height="514" loading="lazy" decoding="async" />

Now point your incoming SMTP traffic to the Scrollout box, either through an existing router (or firewall) or by modifying the MX records of each domain. The first method is much simpler.

## 2. Advanced configuration

### 2.1 Secure

**Security.** Set the aggressiveness by clicking a number between 1 and 10 (green is aggressive, red is permissive). Each filter is explained in the web interface.

<img src="/img/security.webp" srcset="/img/security-440.webp 440w, /img/security-720.webp 720w, /img/security.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Security page" width="1000" height="594" loading="lazy" decoding="async" />

**Countries.** Set the geographical area in which you have business, may have business, or are 100% sure you will never have any business.

<img src="/img/countries.webp" srcset="/img/countries-440.webp 440w, /img/countries-720.webp 720w, /img/countries.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Countries page" width="1000" height="594" loading="lazy" decoding="async" />

### 2.2 Collect

**Spam & Legit** has three roles:

- **Quarantine:** the quarantine mailbox hosted on your email server. All spam and infected messages are stored there along with a reporting email.
- **Feeder:** Scrollout F1 can learn from legit and spam messages, block a sender address and whitelist a sender domain, using the same Collector mailbox as the quarantine.
- **Spam traps:** infect spammers' databases with traps. Press "Get code" and hide the email addresses from the CSV file in your web page. In about a month you will receive spam in the Collector's Inbox, which you can use to feed Scrollout F1.

To use the feeder:

1. Create two additional folders under the mailbox: a **GOOD** folder and a **BAD** folder.
2. Activate the IMAP service on your email server.
3. Enter the mailbox name, user and password, the IMAP server address, and the GOOD and BAD folders. If you created subfolders under Inbox, write `Inbox.GOOD` and `Inbox.BAD`. Never use standard folders like Inbox or Sent Items: Scrollout deletes messages after reading.

<img src="/img/collector.webp" srcset="/img/collector-440.webp 440w, /img/collector-720.webp 720w, /img/collector.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Collector page" width="1000" height="594" loading="lazy" decoding="async" />

> **Tip 1:** with Microsoft Outlook you can open several mailboxes at once, so you can drag & drop emails from other mailboxes into the GOOD and BAD folders.
>
> **Tip 2:** the Collector mailbox can be opened by multiple users over IMAP, who share the GOOD and BAD folders. Depending on permissions they can read, contribute, delete and so on.
>
> **Tip 3:** never whitelist public email providers (yahoo, gmail, hotmail and so on); that lets a large number of spammers send you junk. If you did, find spam originating from those domains and drag it into the BAD folder.

### LiteDLP (DISCONTINUED)

LiteDLP (discontinued) can:

- **Block files by MD5 signature.** A modified file is not blocked, so this suits files that content filters cannot catch and that are rarely modified: sensitive personal pictures, designs, scanned documents without text and so on.
- **Detect and block keywords and phrases** in MS Word, Excel, PowerPoint, PDF and scanned documents containing text.

The email must reach the score set in Security > LiteDLP. The score is the sum of all keywords and phrases found across the entire email (body plus every attachment), which covers senders who split a document into pieces to avoid scoring.

To provide the files and phrases to block, share a folder on a Windows PC or server and give write permission to the account named on the LiteDLP page. LiteDLP is aimed at managers and leaders rather than IT staff, so you can grant write permission to a Management/Leadership group in Active Directory. LiteDLP also tries to detect compressed files and files without an extension (including multimedia).

<img src="/img/dlp.webp" srcset="/img/dlp-440.webp 440w, /img/dlp-720.webp 720w, /img/dlp.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="LiteDLP page" width="1000" height="594" loading="lazy" decoding="async" />

### 2.3 Monitor

**Logs.** Watch traffic in action.

<img src="/img/logs.webp" srcset="/img/logs-440.webp 440w, /img/logs-720.webp 720w, /img/logs.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Logs page" width="1000" height="594" loading="lazy" decoding="async" />

**Stats.** See statistics.

<img src="/img/graph.webp" srcset="/img/graph-440.webp 440w, /img/graph-720.webp 720w, /img/graph.webp 1000w" sizes="(max-width: 760px) calc(100vw - 32px), 700px" alt="Statistics page" width="1000" height="750" loading="lazy" decoding="async" />
