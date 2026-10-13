---
layout: ../../layouts/Markdown.astro
title: BitDefender
description: Add the BitDefender Antivirus Scanner for Unices to Scrollout F1 through amavisd-new.
lead: BitDefender Antivirus Scanner for Unices is a well-awarded commercial (non-free) antivirus product with a 30-day free trial.
---

> All commercial antivirus products are distributed under different licenses. During the steps below you will be asked to read and accept or decline the license terms. Commercial antivirus products can be added thanks to the amavisd-new module. Make sure you run the latest Scrollout release.
>
> Extra hardware requirements: 512 MB - 1024 MB of RAM in addition to the existing RAM.

<!-- TODO(confirm): the BitDefender download URL below is from the 2023 archive (version 7.7-1); check it still resolves. The trial-extension form link was not captured. -->

## Download and install

```bash
cd /tmp/
wget http://download.bitdefender.com/SMB/Workstation_Security_and_Management/BitDefender_Antivirus_Scanner_for_Unices/Unix/Current/EN_FR_BR_RO/Linux/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run
test -f /tmp/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run && /bin/bash /tmp/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run
```

1. Read the license agreement; press the space bar to scroll.
2. Type `accept` if you agree.
3. When asked *Do you want to install BitDefender Antivirus Scanner GUI package ? (Y/n)* type `N` and press Enter.

## Set hourly update

```bash
echo '#!/bin/bash' > /etc/cron.hourly/bdupdate
echo "bdscan --update > /dev/null 2>&1" >> /etc/cron.hourly/bdupdate
chmod +x /etc/cron.hourly/bdupdate && /etc/cron.hourly/bdupdate
```

## Add permissions

```bash
sudo adduser bitdefender amavis
sudo adduser amavis bitdefender
/etc/init.d/amavis restart
```

## Activate the cache to improve performance

```bash
touch /opt/BitDefender-scanner/var/lib/scan/Plugins/cache.000
chown bitdefender:bitdefender /opt/BitDefender-scanner/var/lib/scan/Plugins/cache.000
```

## Check or change the license key

Check the expiration:

```bash
bdscan --info
```

Change the key (purchase a new key) with:

```bash
sn="your-new-key";
sed -i "s/^Key = .*/Key = $sn/" /opt/BitDefender-scanner/etc/bdscan.conf
```

or edit `/opt/BitDefender-scanner/etc/bdscan.conf` manually.

## Uninstall

```bash
cd /tmp/
wget http://download.bitdefender.com/SMB/Workstation_Security_and_Management/BitDefender_Antivirus_Scanner_for_Unices/Unix/Current/EN_FR_BR_RO/Linux/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run
test -f /tmp/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run && /bin/bash /tmp/BitDefender-Antivirus-Scanner-7.7-1-linux-amd64.deb.run --uninstall
test -f /etc/cron.hourly/bdupdate && rm /etc/cron.hourly/bdupdate
/etc/init.d/amavis restart
```
