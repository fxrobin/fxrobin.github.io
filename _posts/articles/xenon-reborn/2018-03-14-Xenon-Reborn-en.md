---
layout: post
title: "Xenon Reborn, learning to code while having fun, and vice versa"
subtitle: "Or how to learn coding by making a video game ..."
logo: xenon-reborn.png
category: articles
tags: [Java, LibGDX]
lang: en
ref: xenon-reborn
permalink: /en/xenon-reborn/
---

<div class="intro" markdown='1'>

In my professional career, I was a trainer of young developers for seven years.
They came from various backgrounds, sometimes without any skill at all in programming.

In order to make the learning of algorithmic and Java fundamentals more playful, I made them take part in the creation of a video game: **Xenon Reborn**, inspired by the famous **Xenon** from the Bitmap Brothers.

</div>

<!--excerpt-->

## TL;DR

You can go directly to the talk I gave at Breizhcamp 2019 (in French):

{%include video.html youtube-id="iLqG5Pmgw6c"  size="normal" %}

## Context

Coding "professional" applications requires quite a strong technical background, because there are so many things to take into account, especially when it comes to web applications, multi-user, transactional and secured.

This cannot be done without a good command of the fundamentals.

> "Science sans conscience n'est que ruine de l'âme" (science without conscience is but the ruin of the soul), François Rabelais, Pantagruel.

In my opinion, these fundamentals are:

* data representation, addressing;
* the execution of a program;
* the scheduling of tasks and instructions;
* how a computer works;
* re-using existing features (libs, BIOS, jar, etc.);
* the use of resources;
* code factorization.

Tired of the rather too conventional lab sessions and exercises, I built the infrastructure of a vertical scrolling "Shoot Them Up" video game (Shm'up for close friends), worthy of the 1990s, nostalgia oblige ...

My trainees relied on this infrastructure to develop this or that part of the game, for example collision management, bonus attribution or the management of the spaceship state.

Because yes, under its "not so serious" look, coding a video game lets you put into practice concepts like Design Patterns (Singleton, Facade, Factory), polymorphism, decoupling, algorithmic complexity. These concepts will always be valid on professional applications.

This "common thread" project was part of a "Java Basics" course where the following notions had not been covered yet, which was quite a challenge to make a video game:

* collections (all of them): they had only studied `List` and `ArrayList`;
* files;
* graphical user interfaces;
* multi-threading;
* Java 8 lambdas;
* Maven;
* JUnit.

On top of that, my trainees were discovering Eclipse, having only followed pure algorithmic courses in pseudo-language and with [Java's Cool](https://web.archive.org/web/2018/http://javascool.gforge.inria.fr/). At the same time they had OOP courses, taught with [Bluej](https://www.bluej.org/).

## Tribute

If you had not [understood or read](/about/) it yet, I am nostalgic about the video games of the 90s, and mainly about two games: **Xenon** and **Xenon 2** from the [Bitmap Brothers](https://fr.wikipedia.org/wiki/Bitmap_Brothers) on Atari-ST and Amiga.

![Xenon 1](/images/xenon-1.jpg)
![Xenon 2](/images/xenon-2.jpg)

{%include video.html youtube-id="v9nD9DQwd80?start=175"  size="normal" %}

![ATARI-ST](/images/atari-st.png)
![AMIGA](/images/amiga.png)

So I wanted to pay tribute, at my humble level, to these two "hits" of home computer gaming from 1980-2000 ...

## The result

Here is what it looks like for the moment. The game really starts around 48 seconds into the video, before that it is mostly some music and random camera moves over the starfield:

{%include video.html youtube-id="ki39sbk4VKc" size="normal" %}

If you want to play it, you just need a Java 8 (JRE) installed on your computer (Windows or Linux), and to download this file:

{%include download.html url="https://github.com/fxrobin/xenon-reborn/releases/download/v0.1.11/xenon-reborn-0_1_11.jar" title="xenon-reborn-0_1_11.jar" %}

Then, launch the jar file `xenon-reborn-0_1_11.jar` by double-clicking on it or by typing:

```
$ java -jar xenon-reborn-0_1_11.jar
```

To have a bit of fun, here are the controls:

|Key(s)    					    | Action 											|
|-------------------------------|---------------------------------------------------|
|`CURSOR ARROWS` 		        | spaceship moves       							|
|`LEFT-CTRL` 					| conventional fire									|
|`LEFT-SHIFT` 			    | destructive fire									|
|`RIGHT-CTRL`    				| shield on/off                     				|
|`F1` 							| toggle fullscreen / windowed mode 				|
|`ESC` 							| back to the previous screen						|
|`LEFT and RIGHT CURSOR`	    | change the music, only on the menu screen         |

## Technical solutions

### Class diagrams

Here are several diagrams, so you can get an idea of a part of the system.

![Game UML diagram](/images/xenon-reborn/dclaa-game.png)

![Screens UML diagram](/images/xenon-reborn/dclaa-screens.png)

### Graphics

The project was made in Java, because the goal of my trainees' course is to master this language and, in the end, the Java EE 7 platform. So it goes through learning Java SE 8.

I relied on LibGDX, used exclusively in "Java Thick Client" mode (no Android client), which is a library I had already played a bit with and which had seemed robust to me. 60 FPS for a game supposed to be "retro", that is way too much ...

I did not use the classes provided by the Scene2D part (`Actor`, `Stage`, etc.): I preferred to code my own elements like `AnimatedSprite`, but in the end it looks very much the same. If I had to refactor this point, I would rely on the provided classes, taking the time to study them a bit better.

I forced myself to code a whole infrastructure, MVC in particular, for the management of screens and keyboard events, in order not to make the task too complex for my developers: the goal being to make them practice "loops, conditions, variables, methods".

### Music and sounds

Playing MP3, nothing easier with LibGDX. Too easy, even.

To really pay tribute to RetroGames, I used a library to play "MOD" files.
Nostalgic people like me will remember the various *Sound Trackers* used on ST and AMIGA
which played "crazy" digitized music while the files were very small.

So I forced myself to do it, if only to get back "the sound of the old days" ...

The rest of the sound effects (shots, explosions) are generally played from WAV files directly
by LibGDX.

### Algorithms

Here the word algorithm is a big word. Indeed, it was mostly about putting into practice the fundamentals of development:

* variables;
* loops;
* conditions.

Then moving on to the fundamental concepts of "object" oriented programming:

* responsibility;
* decoupling;
* encapsulation;
* inheritance.

Always from the angle of code factorization: **duplicating source code is bad!**

**Goals**: 1 class = 10 methods, 10 lines of code per method max.

Here is for example the algorithm coded by some trainees for collision detection, using the circle intersection method, quite enough for a *Shoot Them Up*, knowing that every element on screen implements an `Artefact` interface defined for this purpose:

```java
package net.entetrs.xenon.artefacts;

import com.badlogic.gdx.graphics.g2d.Sprite;
import com.badlogic.gdx.math.Circle;

import net.entetrs.xenon.commons.displays.Renderable;

/**
 * represents an artefact which has life points, an impact force, a
 * collision circle and a current sprite. An artefact is "Renderable" by
 * interface inheritance.
 * 
 * @author fxrobin and trainees.
 * @see Renderable
 */

public interface Artefact extends Renderable
{
	/**
	 * returns the collision circle.
	 * 
	 * @return
	 */
	Circle getBoundingCircle();
	
	/**
	 * returns the number of life points of the artefact.
	 * 
	 * @return
	 * 		the number of life points.
	 */
	int getLifePoints();

	/**
	 * decreases the life points according to the impact force applied.
	 * 
	 * @param force
	 *            impact force.
	 */
	void decreaseLife(int force);

	/**
	 * returns the impact force of this artefact.
	 * 
	 * @return the impact force.
	 */
	int getImpactForce();

	/**
	 * returns "true" if the artefact is still alive, "false" otherwise.
	 * 
	 * @return "true" if the artefact is still alive, "false" otherwise.
	 */
	boolean isAlive();

	/**
	 * returns the current Sprite represented by this artefact.
	 * 
	 * @return the current sprite.
	 */
	Sprite getSprite();

	/**
	 * sets the number of life points.
	 * 
	 * @param lifePoints
	 */
	void setLifePoints(int lifePoints);

	/**
	 * sets the speed on the Y axis.
	 * 
	 * @param vectorY
	 */
	void setVectorY(float vectorY);

	/**
	 * sets the speed on the X axis.
	 * 
	 * @param vectorX
	 */
	void setVectorX(float vectorX);

	/**
	 * returns the speed on the Y axis.
	 * 
	 * @return
	 */
	float getVectorY();

	/**
	 * returns the speed on the X axis.
	 * 
	 * @return
	 */
	float getVectorX();

	/**
	 * moves the artefact according to its speed on the 2 axes
	 * and according to the elapsed delta time.
	 * 
	 * @param delta
	 */
	void act(float delta);

	/**
	 * sets the size of the collision circle.
	 * 
	 * @param radius
	 */
	void setRadius(float radius);
	
	/**
	 * returns true if this artefact collides
	 * with the one given as parameter.
	 * 
	 * @param otherArtefact
	 * @return
	 * 	 	"true" if the collision is confirmed, "false" otherwise.
	 */
	boolean isCollision(Artefact otherArtefact);

	/**
	 * increases the life of the artefact (within the limit of its maximum).
	 * 
	 * @param points
	 * 		life points to add.
	 */
	void increaseLife(final int points);
	
}
```

Collision management system:

```java
package net.entetrs.xenon.artefacts.managers;

import java.util.List;
import java.util.Random;

import net.entetrs.xenon.artefacts.Artefact;
import net.entetrs.xenon.artefacts.enemies.Bullet;
import net.entetrs.xenon.artefacts.extra.BonusType;

/**
 * management of collisions between "targets" and "projectiles".
 * 
 * @author fxrobin & trainees.
 *
 */
public final class CollisionManager
{
	private static CollisionManager instance = new CollisionManager();
	private static Random randomGenerator = new Random();

	public static CollisionManager getInstance()
	{
		return instance;
	}

	private CollisionManager()
	{
		/* protection */
	}

	/**
	 * checks the collisions between a list of targets and a list of projectiles. 
	 * 
	 * @param targets
	 * @param projectiles
	 */
	public void checkCollision(List<? extends Artefact> targets, List<? extends Artefact> projectiles)
	{
		// we check the collision of every "target" with each "projectile".
		for (Artefact t : targets)
		{
			for (Artefact p : projectiles)
			{
				checkCollision(t, p);
			}
		}
	}

	/**
	 * checks the collision between two artefacts, one "target", the other "projectile".
	 * If so, the impact computation is started, then the check of the "alive"
	 * state of the target.
	 * 
	 * @param target
	 * @param projectile
	 */
	public void checkCollision(Artefact target, Artefact projectile)
	{
		if (target.isCollision(projectile))
		{
			/* collision !!! */
			processCollision(target, projectile);
			checkDestruction(target);
		}
	}
	
	/**
	 * decreases the life of two artefacts according to the impact forces
	 * of their respective opponent.
	 * 
	 * @param target
	 * @param projectile
	 */
	public void processCollision(Artefact target, Artefact projectile)
	{
		projectile.decreaseLife(target.getImpactForce());
		target.decreaseLife(projectile.getImpactForce());
	}

	/**
	 * checks if the artefact is destroyed by asking it if it is "alive".
	 * if it is destroyed, the score is increased by 10 points and a bonus
	 * may be generated.
	 * 
	 * @param target
	 */
	public void checkDestruction(Artefact target)
	{	
		if (!target.isAlive())
		{
			/* score update */
			ScoreManager.getInstance().add(10);
			/* generation of possible bonuses according to the destroyed target */
			processBonus(target);
		}
	}

	/**
	 * may generate a bonus (one chance out of 2 to generate it).
	 * The bonus will appear where the artefact was destroyed.
	 * 
	 * @param target
	 */
	public void processBonus(Artefact target)
	{
		/* one destruction out of two generates a bonus and bullets are ignored */
		if (randomGenerator.nextBoolean() && !(target instanceof Bullet))
		{
			/* then we randomly pick, again, one or the other of the potential bonuses. */
			BonusType bonusType = randomGenerator.nextBoolean() ? BonusType.NORMAL_BONUS : BonusType.POWER_UP_BONUS;
			BonusManager.getInstance().addBonus(bonusType, target.getBoundingCircle().x, target.getBoundingCircle().y);
		}
	}
}
```

## Time spent and technologies covered

To give an order of magnitude, I must have spent 20 hours on the whole coding, not counting the time spent finding (pumping, oooh that's bad) graphic and sound resources. All in all, it is rather little compared to the result.

I also forced myself not to use Lombok, which would have sped things up quite a lot, but I had to stay in line with the skills my trainees had at that time.

As of today, here are the code analysis statistics (CODACY and CODEFACTOR):

* LineOfCode: 2897;
* Java Files: 61;
* Issues: 0%, Complex Files: 0%, Duplicated Code: 0%;
* CODEFACTOR: rated A;
* CODACY: rated A.

I know some people like "code production" statistics. Roughly, it represents 140 LoC per hour. As a class is 50 LoC on average, that makes 3 classes per hour. These statistics do not mean much, but I leave them here anyway.

Here are the points of the game on which I spent the most time, often on details by the way:

* chaining screens with fade-in, fade-out (nothing in LibGDX for this thing, which is yet necessary!);
* custom parallax scrolling versus TileMap;
* Alpha channel display of the shield level on the left, because you have to take into account the specifics of the SpriteBatch;
* resource management with enums (Jean-Jacques, special dedication if you read this far ...);
* decoupling the display of the spaceship according to its state from the input processing.

From the trainees' point of view, realizing:

* that developing a video game is not simple, and finally lowering their ambitions of recoding Call Of Duty...;
* that with a few lines of code and a few loops, you can make nice things;
* that taking over code you did not write is not simple.

Above all, it allowed me, according to the individual level of each of my developers, to make them do more or less complex things, and even to introduce some of them to Java 8 lambdas and to the Stream API.

## Conclusions

I would have liked to structure a bit better the different steps my trainees had to code. The reason is that I was (re)discovering LibGDX at the same time as them: not easy to estimate milestones on a technology you do not master (food for thought ...).

Often, I coded the solution, then I removed the parts I considered to be within their reach.
Some were really confused by the use of English and above all by taking over source code
which does not belong to them: and yet, before knowing how to write code, you also and above all have to know how to read it!

I had asked them to look at LibGDX ahead of time, but I think this action was not yet within their skills: **reading JavaDoc**!

We were able to cover, without studying them in depth, the management of resource files (images, sounds) and logging. Only exceptions are not put into practice, while they are part of the fundamentals of Java development.

There are still quite a lot of things to code, for example the scripting of levels, described in files (XML for example), because for now the enemies are generated randomly, endlessly, in successive waves.

If I had to do it again, I would do it again, but spending more than 20 hours on it and setting more milestones for the steps, so as not to "lose" some of them. In the end, I think I had more fun than they did ...

If they read this article, I invite them by the way to share their comments on this "playful" part of learning software development.

The source code of the project is available on my GitHub repository: <https://github.com/fxrobin/XenonReborn>

Here are the steps to clone it, build it and generate an executable JAR distribution:

{%include asciinema.html cast-file="/casts/xenonreborn.cast" %}
