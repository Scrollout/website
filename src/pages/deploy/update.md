---
layout: ../../layouts/Markdown.astro
title: Update
description: How to update Scrollout F1 and the full changelog.
---

Run this on the Linux console of your Scrollout F1 machine:

```bash
/var/www/bin/update.sh force
```

<!-- TODO(confirm): the changelog in the 2023 archive ends on 2018-04-03. Add newer releases here. -->

## Changes

<ul class="changelog">
<li><time datetime="2018-04-03">2018-04-03</time><span>Fix bug causing network loss.</span></li>
<li><time datetime="2018-03-18">2018-03-18</time><span>New release for Debian 9 OS only.</span></li>
<li><time datetime="2017-08-05">2017-08-05</time><span>UI update.</span></li>
<li><time datetime="2017-06-02">2017-06-02</time><span>Minor bug fix in subdomains&#x27; dkim</span></li>
<li><time datetime="2017-04-30">2017-04-30</time><span>Add Font Awesome Icons in Web UI</span></li>
<li><time datetime="2016-12-22">2016-12-22</time><span>Disable SRS for specific hosted domains (for inbound).</span></li>
<li><time datetime="2016-12-12">2016-12-12</time><span>jitsi-meet removed.</span></li>
<li><time datetime="2016-10-17">2016-10-17</time><span>Filter MS Office Documents with Macro.</span></li>
<li><time datetime="2016-10-01">2016-10-01</time><span>Disable SRS for specific hosted domains (for outbound only).</span></li>
<li><time datetime="2016-10-01">2016-10-01</time><span>Bug fix for postsrsd not starting after install.</span></li>
<li><time datetime="2016-09-20">2016-09-20</time><span>Introducing privacy for business with self-hosted web conference: jitsi-meet.</span></li>
<li><time datetime="2016-09-13">2016-09-13</time><span>Fix apt over HTTPS.</span></li>
<li><time datetime="2016-09-12">2016-09-12</time><span>SRS added</span></li>
<li><time datetime="2016-08-28">2016-08-28</time><span>Apache replaced with NGINX</span></li>
<li><time datetime="2016-07-30">2016-07-30</time><span>Fix error logs in Apache 2.4 causing fail2ban to blacklist IP (Debian 8 required)</span></li>
<li><time datetime="2016-07-22">2016-07-22</time><span>Reduce the risk of DDoS attack.</span></li>
<li><time datetime="2016-06-25">2016-06-25</time><span>New Scrollout ISO built on Debian 8.5</span></li>
<li><time datetime="2016-05-23">2016-05-23</time><span>Bock unused ports to external</span></li>
<li><time datetime="2016-02-27">2016-02-27</time><span>Block application/.*macro.* (Header and attachments &lt;= 5)</span></li>
<li><time datetime="2016-02-27">2016-02-27</time><span>Fix DNS problem following the glibc fix.</span></li>
<li><time datetime="2016-02-23">2016-02-23</time><span>Firewall fix for DNS libc vulnerability (CVE-2015-7547).</span></li>
<li><time datetime="2016-02-06">2016-02-06</time><span>Block obfuscated zip</span></li>
<li><time datetime="2016-02-02">2016-02-02</time><span>Ban ACE archive.</span></li>
<li><time datetime="2016-01-27">2016-01-27</time><span>Fix for arj/rar obfuscated archives.</span></li>
<li><time datetime="2015-12-27">2015-12-27</time><span>Redirect known public DNS to internal</span></li>
<li><time datetime="2015-11-29">2015-11-29</time><span>Unlock Scrollout for Debian 8 upgrade.</span></li>
<li><time datetime="2015-11-29">2015-11-29</time><span>RBL for IPv6 in /var/www/rbldns/reputation-ip6-{0..100}</span></li>
<li><time datetime="2015-11-29">2015-11-29</time><span>Shortcircuit for Whitelist RBL</span></li>
<li><time datetime="2015-11-18">2015-11-18</time><span>Disable virus FP check (Body filter &gt;=5)</span></li>
<li><time datetime="2015-10-31">2015-10-31</time><span>Mandatory STARTTLS for cached Domains and IPs.</span></li>
<li><time datetime="2015-10-28">2015-10-28</time><span>Adjust file banning.</span></li>
<li><time datetime="2015-10-28">2015-10-28</time><span>Quarantine spam with high complaints.</span></li>
<li><time datetime="2015-10-24">2015-10-24</time><span>TLS 1.2 with SHA2 and ECC (for SMTP &amp; HTTPS)</span></li>
<li><time datetime="2015-10-21">2015-10-21</time><span>Adjustment on Average reputation</span></li>
<li><time datetime="2015-10-20">2015-10-20</time><span>Bug fix: &quot;Server configuration error&quot; for Rate limits in &gt; 5.</span></li>
<li><time datetime="2015-10-18">2015-10-18</time><span>New: Permanent SPF check for hosted domains.</span></li>
<li><time datetime="2015-09-29">2015-09-29</time><span>Bug fix: Average reputation.</span></li>
<li><time datetime="2015-09-27">2015-09-27</time><span>New filter: Average reputation.</span></li>
<li><time datetime="2015-09-24">2015-09-24</time><span>Check Name Servers (IPs and Names) from Sender Domain against RBLs (Rate limits in &lt;=5)</span></li>
<li><time datetime="2015-09-24">2015-09-24</time><span>Policy limits removed due to poor code.</span></li>
<li><time datetime="2015-09-18">2015-09-18</time><span>Tool-tips included for Whitelist and Blacklist</span></li>
<li><time datetime="2015-09-17">2015-09-17</time><span>Several adjustments for Postfix, Pyzor, SA &amp; scripts.</span></li>
<li><time datetime="2015-09-17">2015-09-17</time><span>Logs added for Collector.</span></li>
<li><time datetime="2015-09-12">2015-09-12</time><span>Bug fixes: Spam tag. Issue with uppercase in Route panel.</span></li>
<li><time datetime="2015-09-07">2015-09-07</time><span>Reported bug fixed (No entry &quot;sa_spam_subject_tag&quot; in policy bank)</span></li>
<li><time datetime="2015-09-01">2015-09-01</time><span>Reject SPF fail at SMTP (for Connection level &lt;=5)</span></li>
<li><time datetime="2015-08-23">2015-08-23</time><span>Send original client and IP to protected servers (with xforward enabled)</span></li>
<li><time datetime="2015-08-23">2015-08-23</time><span>Extend log details.</span></li>
<li><time datetime="2015-08-14">2015-08-14</time><span>Update on suspicious xls files.</span></li>
<li><time datetime="2015-08-04">2015-08-04</time><span>Body filter reintroduced to adjust fingerprint score.</span></li>
<li><time datetime="2015-07-28">2015-07-28</time><span>Block .html files within .zip attachments.</span></li>
<li><time datetime="2015-07-27">2015-07-27</time><span>Set amavisd-new to reuse SA.</span></li>
<li><time datetime="2015-07-27">2015-07-27</time><span>Fix some errors in Secure &gt; Senders page.</span></li>
<li><time datetime="2015-07-23">2015-07-23</time><span>Fix false positive in xlsx/docx (trash 0000.dat).</span></li>
<li><time datetime="2015-07-23">2015-07-23</time><span>Disable unstable amavis cache in /var/lib/amavis/db/.</span></li>
<li><time datetime="2015-07-21">2015-07-21</time><span>Permit banned file types for Whitelisted Senders</span></li>
<li><time datetime="2015-07-20">2015-07-20</time><span>Bug fix: Check Sender validation after RBL checks.</span></li>
<li><time datetime="2015-07-20">2015-07-20</time><span>Bug fix: Check Recipient validation after RBL checks.</span></li>
<li><time datetime="2015-07-18">2015-07-18</time><span>Redis added to Bayes module: Speed increased. Tokens stored for tens of days.</span></li>
<li><time datetime="2015-07-16">2015-07-16</time><span>More adjustments on detecting suspicious xls, doc and html files.</span></li>
<li><time datetime="2015-07-13">2015-07-13</time><span>Fix false positive in TXT file type</span></li>
<li><time datetime="2015-07-12">2015-07-12</time><span>Detect fake file types (Update on Header and attachments &lt;= 5).</span></li>
<li><time datetime="2015-07-12">2015-07-12</time><span>New tutorial for secondary AV, BitDefender 7.7.1 (30 days trial)</span></li>
<li><time datetime="2015-07-11">2015-07-11</time><span>Detect fake file types.</span></li>
<li><time datetime="2015-07-05">2015-07-05</time><span>limit Whitelist to SPF/DKIM signed senders only.</span></li>
<li><time datetime="2015-06-24">2015-06-24</time><span>Returnpath Certification service disabled from SA.</span></li>
<li><time datetime="2015-06-21">2015-06-21</time><span>Detect &amp; learn some recent .doc malware with new SA custom rules.</span></li>
<li><time datetime="2015-06-18">2015-06-18</time><span>Supplementary Fingerprint service included.</span></li>
<li><time datetime="2015-06-05">2015-06-05</time><span>Fix forged Received headers misfiring RBL checks</span></li>
<li><time datetime="2015-04-17">2015-04-17</time><span>Built-in policy limits introduced.</span></li>
<li><time datetime="2015-03-19">2015-03-19</time><span>IPv6 added.</span></li>
<li><time datetime="2015-03-04">2015-03-04</time><span>Report Senders and URLs found in spam or ham to scrolloutf1.com (Collect panel)</span></li>
<li><time datetime="2015-03-03">2015-03-03</time><span>Include DKIM verification in built-in RBL service</span></li>
<li><time datetime="2015-03-03">2015-03-03</time><span>Upgrade to spamassassin 3.4.0 (Debian)</span></li>
<li><time datetime="2015-02-28">2015-02-28</time><span>External RBL for Sender Domain, Sender IP, URL Domain, URL NS and URL IP.</span></li>
<li><time datetime="2015-02-19">2015-02-19</time><span>Internal RBL for Sender Domain, Sender IP, URL Domain, URL NS and URL IP (in /var/www/rbldns/).</span></li>
<li><time datetime="2015-02-18">2015-02-18</time><span>Assign different outbound IP pools per sender domain.</span></li>
<li><time datetime="2015-02-05">2015-02-05</time><span>PowerDNS Recursor replaced by Bind9.</span></li>
<li><time datetime="2015-01-29">2015-01-29</time><span>Fix GHOST Vulnerability # CVE-2015-0235.</span></li>
<li><time datetime="2014-11-08">2014-11-08</time><span>Blacklist supports sub-domains and TLDs (.link, .club).</span></li>
<li><time datetime="2014-10-18">2014-10-18</time><span>SA rules adjusted for false negatives.</span></li>
<li><time datetime="2014-10-16">2014-10-16</time><span>SSLv3 disabled from web server and smtp server (for aggressive levels)</span></li>
<li><time datetime="2014-09-26">2014-09-26</time><span>ShellShock fix (apt-get update &amp;&amp; apt-get install --only-upgrade bash -y)</span></li>
<li><time datetime="2014-07-31">2014-07-31</time><span>Attachments decoding improved (reduces the need for AV scanners).</span></li>
<li><time datetime="2014-07-14">2014-07-14</time><span>Block &quot;application/x-dosexec&quot; mime-type to stop Trojan.GenericKD.1754064 in VoiceMessage.{zip,wav}</span></li>
<li><time datetime="2014-07-11">2014-07-11</time><span>Host-to-host IPSec transport encryption with pre-shared key.</span></li>
<li><time datetime="2014-07-06">2014-07-06</time><span>Spam traps per domain.</span></li>
<li><time datetime="2014-07-03">2014-07-03</time><span>Enable/Disable report email per domain.</span></li>
<li><time datetime="2014-06-25">2014-06-25</time><span>Spamassassin rules adjusted - minor impact.</span></li>
<li><time datetime="2014-06-24">2014-06-24</time><span>Reject domains with invalid IPs in MX records - minor impact.</span></li>
<li><time datetime="2014-06-23">2014-06-23</time><span>Bug fix: allow undecipherable attachments.</span></li>
<li><time datetime="2014-06-19">2014-06-19</time><span>minor change for &quot;Subject:&quot; logs.</span></li>
<li><time datetime="2014-06-18">2014-06-18</time><span>bug fix appeared in graphs, due to changes in the previous release.</span></li>
<li><time datetime="2014-06-15">2014-06-15</time><span>Improved inbound/outbound throttling per hosted domain.</span></li>
<li><time datetime="2014-06-15">2014-06-15</time><span>Improved Route panel loading.</span></li>
<li><time datetime="2014-06-06">2014-06-06</time><span>Enforce encrypted connection with email servers.</span></li>
<li><time datetime="2014-06-05">2014-06-05</time><span>Backup (BCC) incoming/outgoing emails to an alternative mailbox.</span></li>
<li><time datetime="2014-06-05">2014-06-05</time><span>Clone/duplicate incoming emails to another (sub-)domain.</span></li>
<li><time datetime="2014-06-05">2014-06-05</time><span>Include Sender address verification.</span></li>
<li><time datetime="2014-06-05">2014-06-05</time><span>Custom Spam TAG in the Subject.</span></li>
<li><time datetime="2014-06-05">2014-06-05</time><span>Fallback delivery on alternative email servers.</span></li>
<li><time datetime="2014-05-30">2014-05-30</time><span>Reduce bounces from some downstream servers</span></li>
<li><time datetime="2014-05-28">2014-05-28</time><span>Introducing internal DNS server - improves spam detection and Bayesian training.</span></li>
<li><time datetime="2014-05-15">2014-05-15</time><span>Remove spam, virus and banned files from quarantine (per domain and collector).</span></li>
<li><time datetime="2014-05-15">2014-05-15</time><span>Secure LDAP added.</span></li>
<li><time datetime="2014-05-04">2014-05-04</time><span>trusted certificate added in Secure &gt; Certificate.</span></li>
<li><time datetime="2014-04-28">2014-04-28</time><span>Introducing message Subject and Score details in Monitor &gt; Logs.</span></li>
<li><time datetime="2014-04-27">2014-04-27</time><span>Error fix: &quot;netset: cannot exclude ip.add.re.ss/32 as it has already been included&quot;</span></li>
<li><time datetime="2014-04-24">2014-04-24</time><span>Move greylist delay for &quot;Rate Limits in&quot; &lt;= 5 (instead of &lt; 8).</span></li>
<li><time datetime="2014-04-22">2014-04-22</time><span>Introducing Rate Limits out, Auto defense, more Tips and optimize resources.</span></li>
<li><time datetime="2014-04-16">2014-04-16</time><span>Upgrade IP banning (with SMTP rejection).</span></li>
<li><time datetime="2014-04-13">2014-04-13</time><span>Firewall rules against Heartbleed.</span></li>
<li><time datetime="2014-04-03">2014-04-03</time><span>Introducing Tips in web GUI.</span></li>
<li><time datetime="2014-03-28">2014-03-28</time><span>Accelerate web surfing by reducing advertisement, tracking and social media content.</span></li>
<li><time datetime="2014-03-27">2014-03-27</time><span>Fix Firefox compatibility issue.</span></li>
<li><time datetime="2014-03-22">2014-03-22</time><span>Ban IP addresses for invalid recipients, too much spam, brute force on ssh, sasl, web server and more.</span></li>
<li><time datetime="2014-03-22">2014-03-22</time><span>Delete messages older than 7 days from Collector &gt; Inbox.</span></li>
<li><time datetime="2014-03-06">2014-03-06</time><span>Messages from BAD and GOOD folders are deleted after 1 day.</span></li>
<li><time datetime="2014-01-17">2014-01-17</time><span>(Important) Replace system users with virtual users for SMTP authentication.</span></li>
<li><time datetime="2014-01-14">2014-01-14</time><span>Update Active Directory validation for Public Folder.</span></li>
<li><time datetime="2013-12-20">2013-12-20</time><span>Fix outbound anti-spam scanning.</span></li>
<li><time datetime="2013-11-26">2013-11-26</time><span>Block HTML5 geo-location, ads and more when using web-cache (for HTTP protocol only)</span></li>
<li><time datetime="2013-11-25">2013-11-25</time><span>Add password complexity for SMTP authentication</span></li>
<li><time datetime="2013-09-26">2013-09-26</time><span>Bug fixed in Active Directory verification.</span></li>
<li><time datetime="2013-09-17">2013-09-17</time><span>SMTP authentication per domain.2013-09-14 - Recipient validation for Exchange server using Active Directory.</span></li>
<li><time datetime="2013-09-08">2013-09-08</time><span>Security level for rate limits (incoming).</span></li>
<li><time datetime="2013-09-05">2013-09-05</time><span>resource monitor for CPU, RAM, Swap and Disk.</span></li>
<li><time datetime="2013-08-29">2013-08-29</time><span>SSL/TLS with Perfect Forward Secrecy (for SMTP &amp; HTTPS)</span></li>
<li><time datetime="2013-08-26">2013-08-26</time><span>blacklist/whitelist from gui.</span></li>
<li><time datetime="2013-08-21">2013-08-21</time><span>Allow banned/undecipherable content for Header and attach. &gt;=8 and trigger alert.</span></li>
<li><time datetime="2013-08-15">2013-08-15</time><span>Collect GOOD/BAD messages every 3 minutes.</span></li>
<li><time datetime="2013-08-11">2013-08-11</time><span>Web cache added for intranet networks. Port 8080.</span></li>
<li><time datetime="2013-08-03">2013-08-03</time><span>Force Admin to change the default password.2013-08-03 - Release 64 bit ISO.</span></li>
<li><time datetime="2013-07-20">2013-07-20</time><span>Increase the smtp limits in iptables.2013-07-05 - Improve log search using multiple words: &quot;jul.*5.*18:35.*text2.*text3&quot;</span></li>
<li><time datetime="2013-07-05">2013-07-05</time><span>Reject blacklisted senders when Connection filter &lt;=5, otherwise quarantine the email.</span></li>
<li><time datetime="2013-06-18">2013-06-18</time><span>Bug fix in 22-dkim and 23-maps files.</span></li>
<li><time datetime="2013-06-11">2013-06-11</time><span>Raise the limit from ~90 to ~2,000 domains.</span></li>
<li><time datetime="2013-04-20">2013-04-20</time><span>Delete messages from BAD/GOOD folders after reading.2013-02-02 - Send whitelisted message to recipient.</span></li>
<li><time datetime="2013-01-24">2013-01-24</time><span>Fix bug on spam report that caused some MTAs to reject the report.</span></li>
<li><time datetime="2013-01-23">2013-01-23</time><span>Lower the scoring for News messages.</span></li>
<li><time datetime="2013-01-19">2013-01-19</time><span>Include web/phone support customization in the return errors.</span></li>
<li><time datetime="2013-01-13">2013-01-13</time><span>include different values for stress state in Postfix.</span></li>
<li><time datetime="2012-12-30">2012-12-30</time><span>Bug fix in reporting emails.</span></li>
<li><time datetime="2012-12-28">2012-12-28</time><span>Change message size limit at 1:20 of the total RAM.</span></li>
<li><time datetime="2012-12-26">2012-12-26</time><span>Bug fix on trusted networks.</span></li>
<li><time datetime="2012-12-24">2012-12-24</time><span>DMARC record.</span></li>
<li><time datetime="2012-12-10">2012-12-10</time><span>Differentiation between mailing-list &amp; fake-free mail for SA rules.</span></li>
<li><time datetime="2012-12-09">2012-12-09</time><span>Reduce TTL response range for SSH, HTTP, HTTPS, SMTP to Internet and intranet.</span></li>
<li><time datetime="2012-12-09">2012-12-09</time><span>Reduce max. client concurrent connection, max connection /60s, max. recipients /60s etc.</span></li>
<li><time datetime="2012-12-09">2012-12-09</time><span>Open additional SMTP ports (optional).</span></li>
<li><time datetime="2012-12-08">2012-12-08</time><span>Recognize &amp; use Kaspersky antivirus.</span></li>
<li><time datetime="2012-11-29">2012-11-29</time><span>Tag and Block scores per each domain.</span></li>
<li><time datetime="2012-11-25">2012-11-25</time><span>Quarantine &amp; reports per each domain (not spam collector).</span></li>
<li><time datetime="2012-11-21">2012-11-21</time><span>Bug fixed in scrollout.sh related to relay.</span></li>
<li><time datetime="2012-10-26">2012-10-26</time><span>Upgrade DKIM signature from 1024 bits to 2048 bits.</span></li>
<li><time datetime="2012-10-23">2012-10-23</time><span>Notify receiver regarding infected messages.</span></li>
<li><time datetime="2012-10-14">2012-10-14</time><span>Fix spamtraps mechanism - broken by recipient verification.</span></li>
<li><time datetime="2012-10-12">2012-10-12</time><span>Implement hostrelay/smarthost authentication (for outbound).</span></li>
<li><time datetime="2012-10-06">2012-10-06</time><span>Implement weighted black/whitelist providers with Postscreen.</span></li>
<li><time datetime="2012-10-06">2012-10-06</time><span>Fix TSL/SSL error caused by OpenSSL.</span></li>
<li><time datetime="2012-10-06">2012-10-06</time><span>Remove Postgrey - covered by Postscreen.</span></li>
<li><time datetime="2012-10-05">2012-10-05</time><span>Activate Postscreen module in new Postfix version 2.9.</span></li>
<li><time datetime="2012-10-03">2012-10-03</time><span>Bug fix in collector for whitelist and blacklist.</span></li>
<li><time datetime="2012-09-29">2012-09-29</time><span>Add recipient verification. Reduce bouncing messages, bandwidth usage and more.</span></li>
<li><time datetime="2012-09-28">2012-09-28</time><span>Change color scheme for Statistics.</span></li>
<li><time datetime="2012-09-21">2012-09-21</time><span>Reconfigure FuzzyOcr scanning process.</span></li>
<li><time datetime="2012-09-20">2012-09-20</time><span>Rewrite DLP scanning for archives.</span></li>
<li><time datetime="2012-09-19">2012-09-19</time><span>Release new configuration file for mailgraph running on Debian.</span></li>
<li><time datetime="2012-09-19">2012-09-19</time><span>Reduce the aggressiveness for newsletters in response to reviews &amp; emails.</span></li>
</ul>
