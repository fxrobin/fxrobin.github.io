---
layout: post
title: "API methods preconditions"
subtitle: "Because arguments should always be checked"
logo: api-preconditions.png
category: articles
tags: [Java, Clean Code, JAX-RS, REST, Craftsmanship]
lang: en
ref: api-preconditions
permalink: /en/api-preconditions/
---

<div class="intro" markdown='1'>
Like any system relying on *inputs*, it is very important to check the arguments of methods when you build an API, whether it is local as a JAR or remote through a REST service, not only to make it more robust and stable but also to protect it from some attacks.

However, in *plain* Java, it is particularly laborious, tedious, and it leads to an exacerbated laziness. Direct and disastrous consequences: lower quality, less robust code and potential creation of **security holes**.

This article *tries* to cover the topic, without pretension, by casting a rather wide net. That is to say 
from *classic Java* up to *Bean Validation* and JAX-RS, going through a specific "*Home Made*" implementation.
</div>

<!--excerpt-->
> This article was also published (in French) on "developpez.com":
>
> <https://fxrobin.developpez.com/tutoriels/java/preconditions-methodes-api/>

## The problem

Let's assume we have to code a method, available to third-party code as an API.

This method will accept four arguments:
* **a name** written in upper case, without spaces or special characters;
* **an age** between 0 and 150 years
* **a PNG image** stored in a byte array;
* **a list of skills**, as strings.

This nice gentleman will be our test data set:

* **name**: WAYNE (I hope I am not revealing a secret ... I have a doubt)
* **age**: 35 years old (roughly, at first glance ...)
* **photo**: an image in PNG format (the format recommended by the Justice League)
* **list of skills**:
  * NINJA,  
  * HACKING
  * JUSTICE
  * BIG SLAP
  * BOOMERANG
  * CLUEDO ON WEEKENDS WITH ALFRED

![&copy; DC Comics and Time Warner Company](/images/preconditions/batman.jpg)

> No need to be a mentalist to realize that we'd better validate the information properly if we want him to be happy!
> He does not look very easy-going ...

> Image: &copy; DC Comics and Time Warner Company

So, in this article, we are going to test:

* Java assert
* Apache Commons Lang
* Guava
* Spring
* Better Preconditions
* Java 8 Objects
* **A home made solution** (even if I usually avoid doing that)
* Bean Validation

We will finish with a practical case with JAX-RS:

* with the "home made" solution
* with Bean Validation

Then we will conclude with some thoughts and additional points of attention.

## Factoring: common elements

### Checking a PNG image

Globally, all these cases will need, at one moment or another, to check
that a byte array `byte[]` really contains a PNG image.

Here, we go "low level" to check a simple sequence of bytes which represents
the signature of a PNG file:

```java
package fr.fxjavadevblog.demo;

import java.util.Arrays;

public final class ValidationUtils
{
	public static byte[] PNG_SIGNATURE = new byte[] { (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };
	
	private ValidationUtils()
	{
		// protects this utility class.
	}
	
	/**
	 * checks that the byte array really contains the PNG signature.
	 * 
	 * @param data
	 * 		byte array to test
	 * @return
	 * 		true if the PNG signature is found, false otherwise.
	 */
	public static boolean isPngData(byte[] data)
	{
		return Arrays.equals(PNG_SIGNATURE, Arrays.copyOf(data, PNG_SIGNATURE.length));
	}
	
	/**
	 * checks that the reference really points to a byte array and that this array
	 * really contains the PNG signature.
	 * 
	 * @param data
	 * 		potential reference to a byte array
	 * @return
	 * 		true if the PNG signature is found, false otherwise
	 */
	public static boolean isPngData(Object data)
	{
		return (data instanceof byte[] && ValidationUtils.isPngData((byte[]) data));
	}
}
```

These methods will be called, or even implemented with a lambda expression or designated by a method reference, at the right moment.

### Error messages

All the messages will be kept as constants. I am a bit lazy on this one, I should make an `i18n bundle` ... but it is not really the purpose of this article.

> Hoping that Mickaël Baron will not tell me in my earpiece that I really should have done it :-)

```java
package fr.fxjavadevblog.resources;

/**
 * contains the format strings of the messages.
 *
 * @author fxjavadevblog
 *
 */
public final class PreconditionsMessages
{
	public static final String MSG_NOT_NULL = "Argument %s cannot be null";
	public static final String MSG_MAJUSCULES = "Argument %s must be written in upper case";
	public static final String MSG_IMAGE_PNG = "Argument %s must be  a valid PNG image";
	public static final String MSG_AGE_ENTRE = "Argument %s must be between %d and %d";
	
	private PreconditionsMessages()
	{
		// protection
	}
}
```

Some "business" rules will be moved away, available through the `PreconditionsRules" class below:

```java
package fr.fxjavadevblog.resources;

/**
 * contains global constants used to validate
 * the data given as method arguments.
 *
 * @author fxjavadevblog
 *
 */
public final class PreconditionsRules
{
	public static final int AGE_MIN = 0;
	public static final int AGE_MAX = 150;
	public static final String REGEXP_MAJUSCULES = "[A-Z]*";

	private PreconditionsRules()
	{
		// protection
	}
}
```

and finally, as we will want to designate an exception by a method reference (to a constructor),
we need one of type `RuntimeException`:

```java
import static fr.fxjavadevblog.resources.PreconditionsMessages.MSG_RANGE_PATTERN;
import static fr.fxjavadevblog.resources.PreconditionsRules.AGE_MAX;
import static fr.fxjavadevblog.resources.PreconditionsRules.AGE_MIN;


@SuppressWarnings("serial")
public class AgeException extends RuntimeException
{
	public AgeException(String argumentName, Integer argumentValue)
	{
		super(String.format(MSG_RANGE_PATTERN, argumentName , argumentValue, AGE_MIN, AGE_MAX));
	}
}
```



## The classic way in JAVA

So let's start with the "Classic Java" version:

```java
public static void executeOldSchoolJava(String name, Integer age, byte[] photo, Collection<String> competences)
{
	if (name == null)
	{
		throw new IllegalArgumentException(String.format(MSG_NOT_NULL, "name"));
	}

	if (!pattern.matcher(name).matches())
	{
		throw new IllegalArgumentException(String.format(MSG_UPPER_CASE, "name"));
	}

	if (age == null)
	{
		throw new IllegalArgumentException(String.format(MSG_NOT_NULL, "age"));
	}
		
	if (age <= AGE_MIN && age >= AGE_MAX)
	{
		throw new IllegalArgumentException(String.format(MSG_RANGE_PATTERN, "age", AGE_MIN, AGE_MAX));
	}

	if (photo == null)
	{
		throw new IllegalArgumentException(String.format(MSG_NOT_NULL, "photo"));
	}

	if (!ValidationUtils.isPngData(photo))
	{
		throw new IllegalArgumentException(String.format(MSG_NOT_PNG_IMAGE, "photo"));
	}

	if (competences == null || competences.isEmpty())
	{
		throw new IllegalArgumentException(String.format(MSG_NOT_EMPTY_COLLECTION, "competences"));
	}

	// log.info("All preconditions passed");
}
```

We agree, it is long and boring ... even downright clunky, not to say worse.

What exists to make all this easier for us?

## Solutions

### Java assert

Let's be brief: **this technique is not recommended**. It can only be used for an experimental phase and requires a JVM parameter when launching the application to be taken into account.

Besides, this solution is quite limited. Forget about: `String.format` format strings, lazy instantiation with lambda, etc.

I talk about it because I have to, but on purpose I will not give any example.


### Apache Commons Lang

In my opinion, this is **THE** most complete library for testing arguments. It has existed since 2003, with its `Validate` class.

Nevertheless, designed before Java 8, it offers no integration of lambdas nor  method references. It allows deferred concatenation in the `String.format` or `printf` style, which is a good optimization.

To use it, you just have to declare the following MAVEN dependency:

```xml
<dependency>
  <groupId>org.apache.commons</groupId>
  <artifactId>commons-lang3</artifactId>
  <version>3.7</version>
</dependency>
```

Example:

```java
public static void executeApacheCommonsLang(String name, Integer age, byte[] photo, Collection<String> competences)
{
	Validate.notNull(name, MSG_NOT_NULL, "name");
	Validate.matchesPattern(name, REGEXP_MAJUSCULES, MSG_UPPER_CASE, "name");
	Validate.notNull(age, MSG_NOT_NULL, "age");
	Validate.inclusiveBetween(AGE_MIN, AGE_MAX, age.intValue());
	Validate.notNull(photo, MSG_NOT_NULL, "photo");
	Validate.isTrue(ValidationUtils.isPngData(photo), MSG_NOT_PNG_IMAGE, "photo");
	Validate.notNull(competences, MSG_NOT_NULL, "competences");
	Validate.notEmpty(competences);
	
	// here, all checks have passed.
}
```


### Guava

The `Preconditions` class of Guava has existed since 2010. Historically it was part of their former project *Google Collection Library* dating from 2009.

This solution is most certainly the closest to what would be useful to me, but it has no lambda support and therefore no lazy instantiation of the exceptions to throw, for example.

It does however avoid the direct concatenation of strings by using format strings and arguments, like `String.format` or `printf` offer.

To use it, you just have to declare the following MAVEN dependency:

```xml
<dependency>
  <groupId>com.google.guava</groupId>
  <artifactId>guava</artifactId>
  <version>25.0-jre</version>
</dependency>
```

Example:

```java
public static void executeGuava(String name, Integer age, byte[] photo, Collection<String> competences)
{
	Preconditions.checkNotNull(name, MSG_NOT_NULL, "name");
	Preconditions.checkNotNull(age, MSG_NOT_NULL, "age");
	Preconditions.checkNotNull(photo, MSG_NOT_NULL, "photo");
	Preconditions.checkArgument(pattern.matcher(name).matches(), REGEXP_MAJUSCULES, MSG_UPPER_CASE, "name");
	Preconditions.checkArgument(age >= AGE_MIN && age <= AGE_MAX, MSG_RANGE_PATTERN, "age", age, AGE_MIN, AGE_MAX);
	Preconditions.checkArgument(ValidationUtils.isPngData(photo), MSG_NOT_PNG_IMAGE, "photo");
	Preconditions.checkNotNull(competences, MSG_NOT_NULL, "competences");
	Preconditions.checkArgument(competences.size() > 0, MSG_NOT_EMPTY_COLLECTION, "competences");
}
```

### Spring

Spring also offers what you need to validate arguments, since version 1.0 in 2004!

Since version 5, each checking method is overloaded with the ability to provide a `Supplier<String>`, so a lambda which will provide a string only if the validation test fails. This is the most optimized behavior and the one I am looking for, but it does not take references to `Exception` constructors.

Also, Spring 5 does not offer `String.format` or `printf` formatting. Too bad!

To use it, you just have to declare the following MAVEN dependency:

```xml
<dependency>
  <groupId>org.springframework</groupId>
  <artifactId>spring-core</artifactId>
  <version>5.0.5.RELEASE</version>
</dependency>
```

Example:

```java
public static void executeSpringFramework(String name, Integer age, byte[] photo, Collection<String> competences)
{
	Assert.notNull(name, () -> String.format(MSG_NOT_NULL, "name"));
	Assert.notNull(age, () -> String.format(MSG_NOT_NULL, "age"));
	Assert.notNull(photo, () -> String.format(MSG_NOT_NULL, "photo"));
	Assert.notNull(competences, () -> String.format(MSG_NOT_NULL, "competences"));
	Assert.isTrue(pattern.matcher(name).matches(), () -> String.format(MSG_UPPER_CASE, "name"));
	Assert.isTrue(age >= AGE_MIN && age <= AGE_MAX, () -> String.format(MSG_RANGE_PATTERN, "age", age, AGE_MIN, AGE_MAX));
	Assert.isTrue(ValidationUtils.isPngData(photo), () -> String.format(MSG_NOT_PNG_IMAGE, "photo"));
	Assert.notEmpty(competences, () -> String.format(MSG_NOT_EMPTY_COLLECTION, "competences"));
}
```

Clearly, even if it is possible to designate lambdas, it is in my opinion the least pleasant one to use.


### Better Preconditions

A cute little coquettish library-ette, very interesting in its approach with a fluent API, that I managed to dig out by chance during my searches on GitHub.

However, some essential things are missing, like validation with a regexp or simply a boolean test.

The API does not use JAVA 8 and relies on Joda Time for dates, for example.

```xml
<dependency>
  <groupId>com.github.choonchernlim</groupId>
  <artifactId>better-preconditions</artifactId>
  <version>0.1.1</version>
</dependency>
```

Example:

```java
public static void executeBetterPreconditions(String name, Integer age, byte[] photo, Collection<String> competences)
{
	PreconditionFactory.expect(name).not().toBeNull().check();
	PreconditionFactory.expect(age).not().toBeNull().toBeEqualOrGreaterThan(AGE_MIN).toBeEqualOrLessThan(AGE_MAX).check();
	PreconditionFactory.expect(photo).not().toBeNull().check();
	PreconditionFactory.expect(competences).not().toBeEmpty();
	// TODO : create custom matchers for the more "special" actions.
}
```

Actually, if I had a bit of time to spend on a nice project, I think I would *fork* it to make a Java 8 version with lambda support.

Performance-wise, nothing noticeable, no degradation observed even after a burst of 10000 tests.

Note that you have to implement a `Matcher<V>` interface for more elaborate tests. For example, as it stands, it is not obvious to test the name with a regular expression, nor the content of the byte array.


### Java 8 Objects

Finally, Java 8 comes with its `Objects` class with a few methods to validate.

Extract from the JAVADOC of the `Objects` class and its `requireNonNull` method:

```java
public Foo(Bar bar, Baz baz) {
     this.bar = Objects.requireNonNull(bar, "bar must not be null");
     this.baz = Objects.requireNonNull(baz, "baz must not be null");
}
```

Interesting, but way too limited, even if it can take a `Supplier<String>` as message. Actually, we rather use the `Objects` class in some `filter(Objects::nonNull)` in the JAVA 8 Stream API.

So, as it stands, it does not meet the need.

### "Home made" preconditions

"Home made", except at the restaurant, I generally avoid it: I make an exception to this principle when I really find nothing that suits me, and unfortunately it is the case with all the solutions described above.

Indeed, these libraries do not use the power of lambda expressions and especially method and constructor references, or when they do, they do not allow it at the right place.

Impossible, for example, to designate the constructor of an exception so that it is instantiated afterwards, or to produce a string with "printf" or "String.format" style formatting, or, and this is the most important, to trigger the boolean expressions or predicates afterwards.

So we need a mix of all these solutions: *our own "library"*.

> library is a big word, because it will boil down to a single class!

So here we go, I decided not to make it a *fluent* API, despite the desire, for supposed performance reasons: I want to avoid instantiating objects during this phase so as not to overload the Garbage Collector.

Roughly, it will look like Apache Commons Lang Validation with what it lacks: lambda support.

As a first step, the solution will allow the following tests, linked to my immediate need:

* non nullity of an argument,
* a range of integer values,
* *matching* of a regular expression,
* standard boolean test and through Supplier<Boolean> as well as through Predicate<T>,
* designation by reference and throwing of an exception,
* non empty collection.

Usage:

```java
public static void executeHomeMadePreconditions(String name, Integer age, byte[] photo, Collection<String> competences)
{
	Checker.notNull(name, MSG_NOT_NULL, "name");
	Checker.notNull(age, MSG_NOT_NULL, "age");
	Checker.notNull(photo, MSG_NOT_NULL, "photo");
	Checker.respects(name, pattern, MSG_UPPER_CASE, "name");
	Checker.inRange(age, AGE_MIN, AGE_MAX, AgeException::new, "age");
	Checker.respects(photo, ValidationUtils::isPngData, MSG_NOT_PNG_IMAGE, "photo");
	Checker.notEmpty(competences, MSG_NOT_EMPTY_COLLECTION, "competences");
}
```

Here is the source code of the Checker class (one and only class) used above:

```java
package fr.fxjavadevblog.preconditions;

import java.util.Collection;
import java.util.Map;
import java.util.Map.Entry;
import java.util.function.BiFunction;
import java.util.function.BooleanSupplier;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.regex.Pattern;

/**
 * this class is responsible for testing the validity of arguments against
 * constraints.
 * 
 * @author fxjavadevblog
 *
 */
public final class Checker
{
	/**
	 * checks that the reference is not null. If it is, an exception of
	 * type "IllegalArgumentException" is thrown with the message (format and
	 * arguments) given as parameters.
	 * 
	 * @param arg
	 *            reference to test
	 * @param format
	 *            format string
	 * @param vals
	 *            values to inject into the format string
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */
	public static void notNull(Object arg, String format, Object... vals)
	{
		if (arg == null)
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}

	/**
	 * checks that the reference is not null. If it is, the supplier
	 * of IllegalArgumentException is invoked, and the message is given to the
	 * exception constructor. Finally, the exception is thrown.
	 * 
	 * @param arg
	 *            reference to test
	 * @param exceptionSupplier
	 *            IllegalArgumentException supplier
	 * @param argName
	 *            message to give to the exception
	 * 
	 * @see IllegalArgumentException
	 */
	public static void notNull(Object arg, Function<String, IllegalArgumentException> exceptionSupplier, String argName)
	{
		if (arg == null)
		{
			throw exceptionSupplier.apply(argName);
		}
	}


	/**
	 * checks that the argument is within a range of Integer values.
	 * 
	 * @param arg
	 * 		 argument to test
	 * @param min
	 * 		minimum value (included)
	 * @param max
	 * 		maximum value (included)
	 * @param msgRangePattern
	 *  	message format in case of error (see String.format)
	 * @param argName
	 * 		 name of the tested argument
	 */
	public static void inRange(Integer arg, int min, int max, String msgRangePattern, String argName)
	{
		if (arg == null || arg < min || arg > max)
		{
			throw new IllegalArgumentException(String.format(msgRangePattern, argName, arg, min, max));
		}
	}

	/**
	 * checks that the argument is within a range of Integer values.
	 * This method allows to designate an exception, for the demo (to be completed in the other methods).
	 * 
	 * @param arg
	 * 		 argument to test
	 * @param min
	 * 		minimum value (included)
	 * @param max
	 * 		maximum value (included)
	 * @param function
	 * 		lambda function taking a string and an integer 
	 * 		and returning an instance of RuntimeException. Allows to designate an exception
	 * 		especially with one of its constructors. 
	 * @param argumentName
	 */
	public static void inRange(Integer arg, 
								 int min, 
								 int max, 
								 BiFunction<String, Integer, ? extends RuntimeException> function, 
								 String argumentName)
	{
		if (arg == null || arg < min || arg > max)
		{
			throw function.apply(argumentName, arg);
		}
	}

	/**
	 * checks that a collection is neither null nor empty.
	 * 
	 * @param competences
	 *            collection to test
	 * @param format
	 *            message format in case of error (see String.format)
	 * @param vals
	 *            values to inject into the message format
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */
	public static void notEmpty(Collection<?> competences, String format, Object... vals)
	{
		if (competences == null || competences.isEmpty())
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}

	/**
	 * checks that a string really matches a regular
	 * expression defined in a Pattern.
	 * 
	 * @param data
	 *            string to test
	 * @param pattern
	 *            regular expression
	 * @param format
	 *            message format in case of error (see String.format)
	 * @param vals
	 *            values to inject into the message format
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */

	public static void respects(String data, Pattern pattern, String format, Object... vals)
	{
		if (!pattern.matcher(data).matches())
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}

	/**
	 * checks that the boolean expression "predicate" is true, otherwise an
	 * exception "IllegalException" is thrown with the given message.
	 * 
	 * @param predicate
	 *            boolean expression.
	 * @param format
	 *            message format in case of error (see String.format)
	 * @param vals
	 *            values to inject into the message format
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */
	public static void respects(boolean predicate, String format, Object... vals)
	{
		if (!predicate)
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}

	/**
	 * checks that the boolean expression, evaluated afterwards by the
	 * BooleanSupplier given as parameter, really returns true, otherwise an
	 * exception "IllegalException" is thrown with the given message.
	 * 
	 * @param predicate
	 *            boolean expression supplier.
	 * @param format
	 *            message format in case of error (see String.format)
	 * @param vals
	 *            values to inject into the message format
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */
	public static void respects(BooleanSupplier predicate, String format, Object... vals)
	{
		if (!predicate.getAsBoolean())
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}

	/**
	 * checks that the reference, tested against the predicate, returns true, otherwise
	 * an exception "IllegalException" is thrown with the given message.
	 * 
	 * @param predicate
	 *            predicate taking a type T and holding the "true"
	 *            or "false" logic.
	 * @param format
	 *            message format in case of error (see String.format)
	 * @param vals
	 *            values to inject into the message format
	 * 
	 * @see String#format(String, Object...)
	 * @see IllegalArgumentException
	 */
	public static <T> void respects(T t, Predicate<T> predicate, String format, Object... vals)
	{
		if (!predicate.test(t))
		{
			throw new IllegalArgumentException(String.format(format, vals));
		}
	}
	
	/**
	 * checks that the reference, tested against the predicate, returns true, otherwise
	 * an exception "IllegalException" is thrown with the given message.
	 * 
	 * @param predicate
	 *            predicate taking a type T and holding the "true"
	 *            or "false" logic
	 * @param function
	 * 			lambda function taking the name of the tested argument and a T 
	 * 			which returns an instance of RuntimeException. Allows to designate an exception
	 * 			especially with one of its constructors. 
	 * 			
	 * @param argumentName
	 * 			name of the tested argument
	 *
	 *	@see IllegalArgumentException
	 */
	
	public static <T> void respects(T t, Predicate<T> predicate,  BiFunction<String, T, ? extends RuntimeException> function, String argumentName)
	{
		if (!predicate.test(t))
		{
			throw function.apply(argumentName, t);
		}
	}

	/**
	 * checks that no value of the Map refers to "null", otherwise an
	 * exception of type IllegalArgumentException is thrown with the given
	 * message.
	 * 
	 * The message must take a "%s" as input, in order to refer
	 * to the key of the Map whose associated value is null.
	 * 
	 * @param arguments
	 *            map to test
	 * 
	 * @param format
	 *            format string of the message.
	 * 
	 */
	public static void notAnyNullValue(Map<?, ?> arguments, String format)
	{
		for (Entry<?, ?> e : arguments.entrySet())
		{
			if (e.getValue() == null)
			{
				throw new IllegalArgumentException(String.format(format, e.getKey()));
			}
		}
	}

}
```

Of course, this is only an embryo of the beginning of a start of a premise of a utility class. But it gives a good idea of the frame it offers and, as it stands, it already gives a lot of flexibility, especially thanks to `Predicate<T>`.

I will however comment on one of the methods of this class which is, in my opinion, the most interesting one:

```java
public static <T> void respects(T t, 
								Predicate<T> predicate,  
								BiFunction<String, T, ? extends RuntimeException> function, 
								String argumentName)
{
	if (!predicate.test(t))
	{
		throw function.apply(argumentName, t);
	}
}
```

At first glance, this method expects quite a lot of things to work: it should check its own arguments ... but I don't do it, to be a bit more concise in this already quite long article.

Looking at the method signature, here are some elements to understand it:

* `<T>`: generic type which will represent the type of the tested argument, and consequently `t` is the value of the argument.
* `Predicate<T> predicate` functional interface able to test a `<T>` and the fact that its value is correct. A `Predicate` always returns `true` or `false`.
* `BiFunction<String, T, ? extends RuntimeException> function`: it may look complex, but it allows to designate a functional interface taking a `String` (the argument name) and a `T` (the argument value) and returning an instance of a class inheriting directly or indirectly from RuntimeException. This will allow to designate `AgeException::new` for example, because its constructor is the following, as a reminder: `public AgeException(String, Integer)`.

### Bean Validation

A little detour with a "high level" API, but too little used for my taste.

![ring](/images/preconditions/ring.jpg)

> Boxing ring atmosphere: And here is **Beeeeeaaaan Vaaaaalidationnnnnn**!

> Image: [Panza Kick Boxing](https://fr.wikipedia.org/wiki/Panza_Kick_Boxing) &copy; Loriciels 1990 - Futura, Pascal Jarry, Marco de Flores.

**Bean Validation** allows you to put value validation annotations on attributes or arguments. It is an extensible specification whose reference implementation is **Hibernate Validator**.

> I love this spec. It is really very powerful. It integrates perfectly with a large set of other Java EE specs, like JPA, JSF, EJB, CDI. Besides, it is extensible both by annotation and by programming ... If you don't know Bean Validation, I recommend you to have a quick look, knowing that you can also use it in Java SE.

To use it:

```xml
<dependency>
	<groupId>org.hibernate.validator</groupId>
	<artifactId>hibernate-validator</artifactId>
	<version>6.0.9.Final</version>
</dependency>
```

The idea is to wrap the arguments into a specific class and to validate it before use.

Here is what will trigger Bean Validation:

```java
/**
 * triggers a validation through BeanValidation.
 * 
 * @author fxjavadevblog
 *
 */
public class BeanValidationChecker
{
	// EAGER instantiation of a BeanValidation validator.
	private static Validator validator = Validation.buildDefaultValidatorFactory().getValidator();

	/**
	 * runs a validation on the data object, potentially annotated with
	 * BeanValidation constraints.
	 * 
	 * The violated constraints are aggregated into one and only one
	 * "IllegalArgumentException".
	 * 
	 * @param data
	 *            instance to test.
	 */
	public static <T> void check(T data)
	{
		Set<ConstraintViolation<T>> violations = validator.validate(data);
		if (!violations.isEmpty())
		{
			StringBuilder sb = new StringBuilder();
			violations.forEach(v -> sb.append(v.getMessage()).append("\n"));
			throw new IllegalArgumentException(sb.toString());
		}
	}

}
```

Then here is the class which will wrap the arguments (using Lombok here, just to be more concise):

```java
@Getter
@AllArgsConstructor
protected static class InputData
{
	@NotNull
	@NotEmpty
	@Pattern(regexp = PreconditionsMessages.REGEXP_MAJUSCULES)
	private String name;

	@NotNull
	@Min(0)
	@Max(150)
	private Integer age;

	@NotNull
	@PngData
	private byte[] photo;

	@NotNull
	@NotEmpty
	private Collection<String> competences;
}
```

Here is the creation of the "@PngData" annotation  :

```java
package fr.fxjavadevblog.demo;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import javax.validation.Constraint;
import javax.validation.Payload;

@Constraint(validatedBy = { PngDataValidator.class })
@Target({ ElementType.FIELD, ElementType.PARAMETER })
@Retention(value = RetentionPolicy.RUNTIME)
@Documented
public @interface PngData
{
	String message() default "Invalid PNG data";

	Class<?>[] groups() default {};

	Class<? extends Payload>[] payload() default {};
}
```

And here is its associated ConstraintValidator:

```java
package fr.fxjavadevblog.demo;

import javax.validation.ConstraintValidator;
import javax.validation.ConstraintValidatorContext;

public class PngDataValidator implements ConstraintValidator<PngData, Object>
{
	@Override
	public boolean isValid(Object arg, ConstraintValidatorContext arg1)
	{
		if (arg instanceof byte[])
		{
			byte[] data = (byte[]) arg;
			return ValidationUtils.isPngData(data);
		}
		else
		{
			return false;
		}
	}
}
```

and finally the usage:

```java
public static void executeBeanValidation(String name, Integer age, byte[] photo, Collection<String> competences)
{
	InputData input = new InputData(name, age, photo);
	BeanValidationChecker.check(input);

	// it's short! But it works perfectly
}
```

## REST: JAX-RS and Bean Validation

Let's set the scene: JAX-RS is a specification, included in Java EE, able to simply power an API that you want to expose as REST.

Let's be brief: **JAX-RS is able to trigger Bean Validation annotations**!

> So classy!

Let's go to the demo, with first an extract of the POM:

```xml
...

<packaging>war</packaging>

<properties>
	<project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
	<maven.compiler.target>1.8</maven.compiler.target>
	<maven.compiler.source>1.8</maven.compiler.source>
	<failOnMissingWebXml>false</failOnMissingWebXml>
</properties>

<dependencies>
	<dependency>
		<groupId>javax</groupId>
		<artifactId>javaee-api</artifactId>
		<version>8.0</version>
		<scope>provided</scope>
	</dependency>
	<dependency>
		<groupId>org.projectlombok</groupId>
		<artifactId>lombok</artifactId>
		<version>1.16.20</version>
	</dependency>	
	...
</dependencies>	
```

So we depend on Java EE 8, which will be powered by OpenLiberty in my case, but it has no impact on the development.

We declare the global JAX-RS endpoint:

```java
@ApplicationPath("/bat-api")
public class BatCaveSystem extends Application
{
    // empty! yes, nothing special to do here.
}
```

As I am going to provide a REST API on the IT backend of Bruce at Wayne Manor, I name the url `/bat-api`. Bruce wants to be able to send a name and an age, and wants the input information to be validated. It's a bit silly, but since it's Bruce Wayne, well, we obey ...

### JAX-RS and "home made" Checker

For conciseness, I restrict the scope to two kinds of arguments: the name and the age.

The input check is done with the `Checker` presented above:

```java
@Path("/directory")
public class BatCaveDirectory
{
	private static java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("[A-Z]*");

	@POST
	@Path("/add")
	public Response add(String name, Integer age)
	{
		Checker.notNull(name, MSG_NOT_NULL, "name");
		Checker.notNull(age, MSG_NOT_NULL, "age");
		Checker.respects(name, pattern, MSG_UPPER_CASE, "name");
		Checker.inRange(age, AGE_MIN, AGE_MAX, AgeException::new, "age");
		
		System.out.printf("Name : %s %n", name); // boo, ugly sysouts!
		System.out.printf("Age : %d %n", age);   // a bit lazy, I admit it!
		
		return Response.ok(LocalDateTime.now().toString()).build();
	}
}
```

### JAX-RS and Bean Validation

So here is the way to check all of this in JAX-RS with Bean Validation:

```java
@Path("/directory")
public class BatCaveDirectory
{
	@POST
	@Path("/add")
	public Response add(@FormParam(value = "name") String name, 
						@FormParam(value = "age") @Min(0) @Max(150) Integer age)
	{
		System.out.printf("Name : %s %n", name);
		System.out.printf("Age : %d %n", age);
		
		return Response.ok(LocalDateTime.now().toString()).build();
	}
}
```

In order to get a "readable" response in case of error, you have to code an `ExceptionManager`:

```java
package fr.fxjavadevblog.demo;

import java.util.List;
import java.util.stream.Collectors;

import javax.validation.ConstraintViolation;
import javax.validation.ConstraintViolationException;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

import lombok.Data;
import lombok.Builder;

/**
 * specific exception handler for JAX-RS.
 *
 * source : https://stackoverflow.com/questions/44308101/customizing-jax-rs-response-when-a-constraintviolationexception-is-thrown-by-bea
 * 
 */


@Provider
public class ConstraintViolationExceptionMapper implements ExceptionMapper<ConstraintViolationException>
{
	// inner class holding the validation errors, using Lombok by the way
	@Data
	@Builder
	public static class ValidationError
	{
		private String path;
		private String message;
	}
	
	// transforms the set of violated constraints into a list of ValidationError
	// returned as JSON
	@Override
	public Response toResponse(ConstraintViolationException exception)
	{
		List<ValidationError> errors = exception.getConstraintViolations().stream().map(this::toValidationError).collect(Collectors.toList());
		return Response.status(Response.Status.BAD_REQUEST).entity(errors).type(MediaType.APPLICATION_JSON).build();
	}

	// transforms a validation constraint into a ValidationError
	private ValidationError toValidationError(ConstraintViolation<?> constraintViolation)
	{
		return ValidationError.builder()
			   .path(constraintViolation.getPropertyPath().toString())
			   .message(constraintViolation.getMessage()).build();
	}
}
```

You can even make the data directly mapped and validated inside a *Value Object* class. In this example, I use a static inner class, again a bit of Lombok and its `@Data` annotation which, for once, fits well:

```java
@Path("/directory")
public class BatCaveDirectory
{
	@Data
	public static class InputData
	{
		@FormParam(value = "name")
		@NotNull
		@NotEmpty
		private String name;
		
		@FormParam(value = "age")
		@Min(0) @Max(150)
		private Integer age;
	}

	@POST
	@Path("/add")
	public Response addEntity(@Valid @BeanParam InputData input)
	{
		return Response.ok(LocalDateTime.now().toString() + " : " + input).build();
	}
}
```

It becomes really simple and powerful with `@Valid` and `@BeanParam`! Of course you can consider making your own BeanValidation constraint ...

> Whoa, yes indeed! That's really powerful!


Finally, if the data is not valid, we get an error serialized in JSON:

```json
[
  { 
    "message":"doit être inférieur ou égal à 150",
    "path":"addEntity.arg0.age"
  },
  { 
    "message":"doit correspondre à \"[A-Z]*\"",
    "path":"addEntity.arg0.name"
  }
]
```

## Some additional thoughts

We can see in the examples above that the number of arguments can be too high: in general, I wrap them into a new class, for example a static inner class. The advantage is that this class can carry Bean Validation annotations and therefore be submitted to validation. However, under very heavy load, given the large number of temporary objects created only to wrap arguments, you will have to watch the memory consumption and the cost of the garbage collector runs.

It often happens that these classes are also JPA classes. No mix-up in my opinion, because as long as an instance is not validated by Bean Validation, JPA does not persist it, and so it is not part of the persistence context. It is a kind of temporary DTO which saves me from redefining the fields: a good developer must be lazy.

In any case, I think that precondition checks should not be generalized to all the classes of a Java application. In my opinion, you have to focus on what the API offers as `public`, whether locally or remotely through REST services.

About webservices, I would like to remind you that with JAX-WS (SOAP) or JAX-RS (REST), Bean Validation annotations are taken into account:

* when generating XSD schemas and WSDL contracts. At the entrance of a SOAP WS, before the JAVA method is invoked, the arguments are therefore automatically validated;
* when the method is called in the case of REST (so later).

> Hoping I did not scare you with these precondition checks ...
