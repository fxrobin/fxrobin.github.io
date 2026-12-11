---
layout: post
title: "Apache Archiva on Raspberry PI"
subtitle: "to centralize your artifacts and other archetypes ..."
logo: archiva-rpi.png
category: articles
tags: [Open Source, Maven, Raspberry]
lang: en
ref: archiva-raspberry
permalink: /en/archiva-raspberry/
---

<div class="intro" markdown='1'>
"**I need a dedicated Maven repo!**". That is what came to my mind when I had to change
my computer recently, while all the maven artifacts I was producing were *capitalized* in the `.m2/repository` of my *home*. In other words, "Not capitalized at all". 

Of course, I use a Nexus repo *at work*, but I am changing jobs and I am going to be more *mobile*, so I need a solution.

I could have taken a Docker image and deployed it on AWS or equivalent: the easy solution, which however requires a bit of financial "resource". 

And there I see it, pink, all LEDs on, plugged into my internet box, acting as a Squid proxy from time to time.
My Raspberry PI 1, I can still hear it telling me "**I can do it, I can do it, I can do it!**" while stamping its feet in its pretty case.
</div>

<!--excerpt-->

## Current situation

So, full of confidence, I tell myself that the cute little pink boxy thing will indeed do the job.

![RPI-et-Freebox](/images/archiva-rpi/rpi-box.jpg)

My 1st generation Raspberry had already done me quite a few services, either in the past or still running:

- Tomcat application server, GlassFish! (yes, really!)
- Blog server
- RetroGaming console with Retropie ... with still some slowness for some emulators
- "NextCloud" server
- and so, more recently, SQUID proxy and APT proxy.

Well, after all, not bad for a RPI1!

> I also have a RPI3, but this one is officially my retrogaming console: there are priorities.

So here we go, I check that Java 8 is installed on it:

```
pi@raspberrypi:~ $ java -version
java version "1.8.0_65"
Java(TM) SE Runtime Environment (build 1.8.0_65-b17)
Java HotSpot(TM) Client VM (build 25.65-b01, mixed mode)
```

Perfect, and on top of that it is the "Oracle" version available through the WebUpd8Team PPA:

If it is not installed, everything is here: <https://launchpad.net/~webupd8team/+archive/ubuntu/java>

A small reminder of the characteristics of the beast:

- ARM processor
- 700 Mhz (overclocked to 800 Mhz ... it reminds me of the *Turbo* button on my DX2 66)
- 512 MB RAM

```
pi@raspberrypi:~ $ uname -a
Linux raspberrypi 4.9.59+ #1047 Sun Oct 29 11:47:10 GMT 2017 armv6l GNU/Linux
```

> At this moment, a doubt starts to appear ... It is going to be a bit "light" anyway. Never mind, the challenge interests me ... Let's go!

## Sonatype Nexus versus Apache Archiva

![Nexus versus Archiva](/images/archiva-rpi/nexus-vs-archiva.png)

Careful, the point here is not to compare these two solutions in terms of robustness and professionalism,
of course. Besides, I have more experience with Nexus and I like this tool a lot. However, I know it eats memory ... and that is precisely what my RPI lacks.

So I choose a lighter solution: **Apache Archiva**. And it will give me one more skill to put on LinkedIn.

> Lighter, simply by reading some documentation. I did not run any test, so I trust the community.

## Installing Apache Archiva

I assume that you already have a working RPI, with Raspbian, and that you have enabled a remote SSH access. **So this is not the subject of this tutorial.**

Let's start by doing things properly, by creating a dedicated user and its group:

```
$ sudo adduser archiva
```

Then we download Apache Archiva, we extract it, and we put it in `/opt/archiva` with
the right permissions.

```
$ wget http://www-eu.apache.org/dist/archiva/2.2.3/binaries/apache-archiva-2.2.3-bin.tar.gz
$ tar -xvf apache-archiva-2.2.3-bin.tar.gz
$ sudo mv apache-archiva-2.2.3 /opt/archiva
$ sudo chown -R archiva:archiva /opt/archiva
```

Confidence reigns, so I switch to the "archiva" account to run the startup script.

```
$ su archiva
$ cd /opt/archiva/bin
$ ./archiva
```

and bam! It does not work!

```
Unable to locate any of the following operational binaries:
  /opt/archiva2/bin/./wrapper-linux-armv6l-64
  /opt/archiva2/bin/./wrapper-linux-armv6l-32
  /opt/archiva2/bin/./wrapper
```

![Angry](/images/archiva-rpi/angry.png)

Well yes, the `archiva` launcher is not a simple `java -jar`. It uses a wrapper which sets up a whole environment and a specific configuration. To know more about this wrapper: https://wrapper.tanukisoftware.com/doc/english/download.jsp 

## Recompiling the Java Wrapper for Raspberry PI

So I need to get the source of the wrapper, recompile it for ARM (armv6l-32) and put the files
in the archiva directory. By the way, be careful: the ARM7 *builds* do not work on RPI. So you really have to recompile the whole thing for the RPI.

We download the Wrapper sources:

```
$ wget -O wrapper-sources.zip https://sourceforge.net/projects/wrapper/files/wrapper_src/Wrapper_3.5.35_20180412/wrapper_3.5.35_src.zip/download
$ unzip wrapper-sources.zip
```

To recompile, you will also need "ant", and to export JAVA_HOME if it is not defined:

```
$ su 
$ apt get install ant
$ exit
$ export JAVA_HOME=/usr/lib/jvm/jdk-8-oracle-arm32-vfp-hflt
$ export ANT_HOME=/usr/share/ant
```

It is time to launch the compilation of the Wrapper:

```
$ cd wrapper_3.5.35_src
$ chmod +x ./build32.sh
$ ./build32.sh
```

Which gives, after 5 min and 30 seconds (!!)

```
--------------------
Wrapper Build System
using /home/archiva/wrapper_3.5.35_src/./build.xml
--------------------
Buildfile: /home/archiva/wrapper_3.5.35_src/build.xml

...
... (cut, because too long) 
...

main:

BUILD SUCCESSFUL
Total time: 5 minutes 30 seconds
```

Now that the build went well, the files must be copied into the right directories
of archiva.

```
$ cp bin/wrapper /opt/archiva/bin/wrapper-linux-armv6l-32
$ cp lib/wrapper.jar /opt/archiva/lib
$ cp lib/libwrapper.so /opt/archiva/lib/libwrapper-linux-armhf-32.so
```

We change the wrapper configuration a little, regarding memory usage:

```
$ nano /opt/archiva/conf/wrapper.conf
```

and we change the following parameters:

```
wrapper.java.initmemory=64 
wrapper.java.maxmemory=128 
```

And finally we check the startup in console mode:

```
$ /opt/archiva/bin/archiva console
```

Which gives:

```
Running Apache Archiva...
wrapper  | --> Wrapper Started as Console
wrapper  | Java Service Wrapper Community Edition 32-bit 3.5.35
wrapper  |   Copyright (C) 1999-2018 Tanuki Software, Ltd. All Rights Reserved.
wrapper  |     http://wrapper.tanukisoftware.com
wrapper  | 
wrapper  | Launching a JVM...
jvm 1    | Java HotSpot(TM) Client VM warning: ignoring option MaxPermSize=128m; support was removed in 8.0
jvm 1    | WrapperManager: Initializing...
jvm 1    | 2018-04-13 17:22:44.531:WARN:oejd.ContextDeployer:ContextDeployer is deprecated. Use ContextProvider
jvm 1    | 2018-04-13 17:22:44.598:WARN:oejd.WebAppDeployer:WebAppDeployer is deprecated. Use WebAppProvider
jvm 1    | 2018-04-13 17:22:45.661:INFO:oejs.Server:jetty-8.1.14.v20131031
jvm 1    | 2018-04-13 17:22:45.889:INFO:oejs.NCSARequestLog:Opened /opt/archiva/logs/request-20180413.log
jvm 1    | 2018-04-13 17:22:46.441:INFO:oejd.ContextDeployer:Deploy /opt/archiva/contexts/archiva.xml -> o.e.j.w.WebAppContext{/,null},/opt/archiva/apps/archiva
...
...
```

And *voilà*, after 9 minutes on my overclocked RPI, Apache Archiva is up and running.

> Time to go and grab a first coffee as a reward ...

## Configuring Apache Archiva

I configure it with an `admin` account and a `fxjavadevblog` account which will be able to publish artifacts
in `archiva.internal` and `archiva.snapshots`. This part is quite intuitive with the Archiva web interface,
so no need to detail it. *Even a Windows administrator could do it.*

The only thing left is to make Archiva start when the RPI boots, in case the RPI reboots.

Beforehand, you have to modify the `bin/archiva` script to add (by uncommenting) the following line:

```
RUN_AS_USER=archiva
```

I also add the "Run Levels" in the header of this file, to register it as an enabled
and automatic service:

```bash
#! /bin/sh

### BEGIN INIT INFO
# Provides: archiva
# Required-Start:
# Required-Stop:
# Default-Start: 2 3 4 5
# Default-Stop: 0 1 6
# Short-Description: Apache Archiva Repo
# Description: Apache Archiva Maven Repository
### END INIT INFO 
```

Finally:

- I make a link to the script,
- I register it as a startup daemon,
- I enable it,
- I start it,
- I check that it works.

```
$ su
$ ln -s /opt/archiva/bin/archiva /etc/init.d/archiva
$ update-rc.d archiva defaults    
$ sysctl enable archiva
$ sysctl start archiva
$ sysctl status archiva
```

I get this:

```
$ systemctl status archiva
● archiva.service - LSB: Apache Archiva Repo
   Loaded: loaded (/etc/init.d/archiva; generated; vendor preset: enabled)
   Active: active (exited) since Fri 2018-04-13 22:06:47 CEST; 10min ago
     Docs: man:systemd-sysv-generator(8)
   CGroup: /system.slice/archiva.service

avril 13 22:06:44 raspberrypi systemd[1]: Starting SYSV: Apache Archiva...
avril 13 22:06:45 raspberrypi su[952]: Successful su for archiva by root
avril 13 22:06:45 raspberrypi su[952]: + ??? root:archiva
avril 13 22:06:45 raspberrypi su[952]: pam_unix(su:session): session opened for user archiva by (uid=0)
avril 13 22:06:46 raspberrypi archiva[871]: Starting Apache Archiva...
avril 13 22:06:47 raspberrypi archiva[871]: Removed stale pid file: /opt/archiva/logs/archiva.pid
avril 13 22:06:47 raspberrypi systemd[1]: Started SYSV: Apache Archiva.
```

Victory, everything is fine.

![Victory](/images/archiva-rpi/victory.png)

> Time to go and grab a second little coffee as a reward ...

## Configuring ~/.m2/settings.xml

Now the `~/.m2/settings.xml` file of the workstation must be modified to take it into account.
Careful here, `raspberry` is a DNS alias that I put in my `/etc/hosts` file.

More simply, you could replace it with an IP address, if needed.

Moreover, I make Archiva my proxy for all the artifacts coming from Maven Central.
This declaration is done in the `<mirror> ... </mirror>` part

```xml
  <mirrors>
    <mirror>
      <id>archiva.default</id>
      <url>http://raspberry:8080/repository/internal/</url>
      <mirrorOf>external:*</mirrorOf>
    </mirror>
  </mirrors>
  
  <servers>
    <server>
      <id>archiva.internal</id>
      <username>fxjavadevblog</username>
      <password>xxxxxxxx</password>
    </server>
    <server>
      <id>archiva.snapshots</id>
      <username>fxjavadevblog</username>
      <password>xxxxxxxx</password>
    </server>
  </servers>
```

## Configuring the "pom.xml" files

Of course, I do not forget to modify the POMs of my Java projects, because it is the maven `install` "goal" which will publish the artifacts. By the way, on this point, the official Apache Archiva documentation is wrong, because the publication URLs are incorrect. 

Here is a correct configuration:

```xml
<distributionManagement>
	<repository>
		<id>archiva.internal</id>
		<name>Internal Release Repository</name>
		<url>http://raspberry:8080/repository/internal/</url>
	</repository>
	<snapshotRepository>
		<id>archiva.snapshots</id>
		<name>Internal Snapshot Repository</name>
		<url>http://raspberry:8080/repository/snapshots/</url>
	</snapshotRepository>
</distributionManagement>
```

and after publishing my project, everything is there in Archiva under `fr.fxjavadevblog`. You can also see the other artifacts downloaded from Maven Central.

![Capture Archiva](/images/archiva-rpi/capture.png)

## Conclusion

> I love it when a plan comes together ...

{%include video.html youtube-id="HzRF2622m9A?rel=0&amp;showinfo=0"  size="normal" %}

To finish it all, I will have to enable a port forwarding on the BOX to be able to access it when I am travelling or, better, a VPN (but this goes beyond the scope of this small tutorial), and that will do the trick ...

Yet another thing that **was supposed to** take 15 minutes ...
