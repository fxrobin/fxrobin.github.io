---
layout: post
title: "Contributing to the Eclipse Foundation: DONE"
subtitle: "rather than waiting and grumbling on your chair ..."
logo: eclipse.png
category: articles
tags: [Java, Open Source, Eclipse, GlassFish]
lang: en
ref: contribuer-eclipse-foundation-done
permalink: /en/contribuer-eclipse-foundation-done/
---

<div class="intro" markdown='1'>
Like every good Java developer, I am a big consumer of the solutions provided by the Eclipse Foundation.
I will only quote a few of them: Eclipse IDE, EclipseLink, Eclipse GlassFish, Jetty, Eclipse EGit, Eclipse Maven Integration, etc.

So it was time, instead of waiting *while grumbling* for a patch to be developed, to **contribute by providing a fix** to a project.
</div>

<!--excerpt-->

## Context

I will keep it short: Payara 5, the supported derivative of GlassFish 5, was officially released on 2018-03-22. Its version number `5.181`, contained in the MANIFEST file of the `glassfish-api.jar` module, is not compatible with the Eclipse "GlassFish Tools" plugin. This plugin relies on a regular expression which refuses a second number with more than one digit.

Examples:

* `4.1.1`: OK
* `4.0`: OK
* `5.9`: OK
* `5.181` (Payara): **NOK**!

![Payara](/images/payara.png)

There is a *Workaround* that you can find on StackOverflow which consists in modifying the Payara MANIFEST, **but it's ugly** (so I don't give the link).

While wandering around *by chance* during my weekend on the Eclipse GlassFish Tools project, I notice that you only need to modify the regular expression of the "GlassFishInstall" class of the project.

Confident, I start the fix, its test and its publication, having already taken part, as a committer, in an [OpenSource project COFAX, on SourceForge](https://sourceforge.net/projects/cofax/) in 2008. Also, I have already used GitHub quite a lot for personal projects, but also on *forked* projects via *PULL REQUEST*. However, these two experiences will not help me much in this case.

> On second thought, maybe they did, a little bit.

## Eclipse Bugzilla

Actually, I spend some time on the Bugzilla of the Eclipse Foundation.
I look for the bug in the system to add a comment to it, but at first I cannot find it.

> Note: I don't really know how I managed to find nothing, because afterwards, you find
> an *issue* right away by typing "GlassFish Tools" in the search engine.

So I decide to create an *issue*, but while typing it, it suggests a matching *duplicate*.
In fact, I had not found it because this *issue* was not yet validated and *OPEN*.

So I add a comment to it and I carefully keep the Bug code *532854* to add it to my *commit* when the time comes.

> By the way, Bugzilla is not entirely configured in UTF-8, the "cedilla" of my first name is broken! Shame on you, Mr. Eclipse Foundation!

## Git: cloning the project

On the dedicated website, I find the hosting site of the project sources, which works with Git:

`http://git.eclipse.org/gitroot/gerrit/glassfish-tools/glassfish-tools.git`

This URL allows me to get the source

> Unfortunately, as I will discover later, it will not be suitable to publish my fix.

I do my `git clone [url]` and I get the sources, which allows me to quickly locate the guilty class. Its import into Eclipse goes without any problem, so I will not detail anything about it.

## The fix

Here is the easiest part, I tackle the `GlassFishInstall` class and its version detection pattern: 

```java
private static final Pattern VERSION_PATTERN = Pattern.compile( "([0-9]\\.[0-9](\\.[0-9])?(\\.[0-9])?)(\\..*)?" );
```

The fix is trivial, I add `{1,3}` after the first dot detected in the *regexp*.

```java
private static final Pattern VERSION_PATTERN = Pattern.compile( "([0-9]\\.[0-9]{1,3}(\\.[0-9])?(\\.[0-9])?)(\\..*)?" );
```

I test my regular expression on different values with online tools, then I test by launching the feature the plugin belongs to, as an "Eclipse Application".

I have several versions of GlassFish and Payara installed on my computer, so I test all the instances.
Everything works the first time, as usual :-) :-) Ouch, my ankles ...

> At this precise moment, I congratulate myself behind my keyboard, then in front of the bathroom mirror: *"The Tuck Pendleton machine, zero defects!"*. A gift to win for the one who tells me in the comments which movie this line comes from, with the timecode!

Finally, I decide to publish it on its Eclipse repository.

> The self-congratulation will not last long.

Confident, but at the same time I suspected it would not be possible, I try a "PUSH" and then, patatra... **I am not allowed to do the operation: logical**.

What follows details my quest to publish my fix.

## Gerrit

So I start looking for articles or references about contributing to the Eclipse Foundation.

In the end I find few things and I realize that the git repo is managed by Gerrit.

To contribute, I will need to:

* have an Eclipse account (ok, I already have one) and activate the ECA: Eclipse Contributor Agreement
* register on Gerrit with the Eclipse account
* generate an account and a password on Gerrit: this is the account that will be used for git.

Once all these operations are done, the PUSH still does not work.
Logical again, why would I have rights on "master" without being an official committer?

What helps me, as often, is [this article from Lars Vogel's website](http://www.vogella.com/tutorials/EclipsePlatformDevelopment/article.html).

With the Gerrit search engine, I discover another project and another URL for GlassFish Tools, which put me on the right track:

* PROJECT: `glassfish-tools/glassfish-tools`
* URL: `https://[username]@git.eclipse.org/r/a/glassfish-tools/glassfish-tools`

A bit lost in the configuration of the PUSH STREAM regarding my git repo, I then decide to clone this new repo, dedicated to the DEV
of registered and authenticated contributors on the Eclipse website (ECA).

I apply my fix again in this new repo, which is identical to the other one.
I chose this "tactic" because I had really made very few modifications to the source code.
Otherwise I would have searched a bit more how to reconfigure the upstream, but I did not want to
make the process more complicated.

I *commit*, paying close attention to the message format:

```
Bug 532854 - Payara 5 directory is not accepted

Changing the pattern of the matcher. 

Change-Id: I0000000000000000000000000000000000000000
Signed-off-by: François-Xavier Robin <...@...com>
```

> the Id will be changed automatically by Bugzilla.

Here is the tracker: [https://git.eclipse.org/r/#/c/120562](https://git.eclipse.org/r/#/c/120562)

## PUSH PUSH PUSH

And when I *PUSH*, miracle, it works.
I check Gerrit: my fix is there.

I congratulate myself, like the average politician.

> Well, not too much, because I had to search a bit all the same. 

## Eclipse EGerrit plugin

> And, in the end, *Starsky & Hutch* win? 

No, at the end of the journey, I stumble upon this Eclipse plugin: [EGerrit](https://marketplace.eclipse.org/content/egerrit).

I give it my *credentials* and I get, in an *eclipse view: EGerrit dashboard*, all the information related to the Eclipse Foundation Gerrit:

![EGerrit](/images/glassfish-tools/egerrit.png)

To connect, I provided:

* the URL of the Eclipse Foundation Gerrit: `https://git.eclipse.org/r`
* the **Eclipse Foundation** login/password (be careful, not the one used to interact via Git with a Gerrit repo)

I see that there is an *issue* about the association with JDK 9, so it will be my
next fix, now that everything is configured.

> But *the bad guys are still on the run, and in the car it's an infernal chase* ...

## Conclusions

I switch to *power saving* mode to list the key points of this *adventure*:

* quick fix: it was not even Java, just a poor *regexp*.
* long publication: a bit too much time to find the process.
* satisfaction of a job well done: happiness is priceless.
* yet another thing that was supposed to take only 15 minutes ...

> Some Eclipse projects are on GitHub. This is the case of "GlassFish AppServer" or "Payara".
> In this case the steps are different and "classic", with PULL REQUESTS.

## Builds

For those who would not have the patience to wait for this BugFix to be integrated into the official build, here is
the build of the *deployable feature*:

{%include download.html url="/downloads/org.eclipse.glassfish.tools-ROBIN-Bug-FIX-532854.zip" title="org.eclipse.glassfish.tools-ROBIN-Bug-FIX-532854.zip" %}

> Be careful, this build is only delivered temporarily and does not replace future builds.

To install it: click on `Help` > `Install new software`.

### Step 01

Click on `Add` then `Archive`: select the ZIP file downloaded previously.

![Step 01](/images/glassfish-tools/GlassFishTools_FIX_532854_01.png)

### Step 02

![Step 02](/images/glassfish-tools/GlassFishTools_FIX_532854_02.png)

> Be careful to uncheck: "Group items by category" and "Hide items that are already installed"

Click on `Next` and let the installation run.

## Useful links

* <http://www.vogella.com/tutorials/EclipsePlatformDevelopment/article.html>
* <https://git.eclipse.org/c/>
* <https://marketplace.eclipse.org/content/egerrit>
* <https://web.archive.org/web/2018/https://wiki.eclipse.org/EGerrit/User_Guide>
