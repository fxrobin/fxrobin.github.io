---
layout: post
title: "The singleton is dead, long live the singleton!"
subtitle: "Yet another post about the Singleton?"
logo: brain-logo.png
category: articles
tags: [Java, Patterns, JVM, Craftsmanship]
lang: en
ref: single-est-mort-vive-singleton
permalink: /en/singleton-est-mort-vive-singleton/
---

<div class="intro" markdown='1'>

> - *Version 1 published on 16/12/2017*
> - *Version 2 published on 06/08/2018: concurrent access, PermGen / Meta spaces, inner Holder*

The goal of this post is to present a simple implementation in Java of the Singleton pattern.

So I will not talk about its usefulness nor the usage recommendations around it, but really about its implementation (coding, for the close friends) in Java Standard Edition (JSE).

</div>
<!--excerpt-->

## The observation

It is really striking, when you browse the websites dedicated to Java development, to see how much the **Singleton Design Pattern** is in the top 3 of the most discussed patterns.

In the same way, it is even more striking to see how much room all these online resources take, with all these explanations about uniqueness in memory and double-check-locking. Even on well-known websites like DZONE, you can find wrong articles, because indeed, **nothing is simpler than writing a good Thread-Safe and Lazy singleton in Java: but I keep it for the end of this post ...**

## The origins of the Singleton Design Pattern

First, let's go back to the origins of the Singleton, when Java did not exist yet, and to its main characteristics:

- a singleton is an object built according to its class, and we have the guarantee that there is **one and only one instance** in memory at a given time.
- in case of concurrent access during the instantiation of a singleton, this aspect must be handled by a **locking mechanism.**
- in general, we want the singleton not to be fully initialized upfront, but only at its first call, in order to save memory. This is called the "*lazy*" mechanism.

So the GoF proposes its singleton pattern. And some people then apply it in C++.

## And what about the Java platform?

Then Java arrives on the market, with a syntax so close to C++ that the GoF singleton, C++ style, is simply copied without taking into account the specificities of the Java platform:

- a class is loaded only at its first call.
- the loading of a class is *thread-safe*, it is a mechanism guaranteed by the *ClassLoader* hierarchy of the JVM.

Which already allows us to consider that:

- the Java version of the singleton will necessarily be Lazy
- the static instantiation of the Java version of the singleton will necessarily be ThreadSafe
- any other attempt not to rely on these characteristics will bring heavier code, useless and potentially buggy. (Less Code, Less Bug!)
- a Java SE singleton with a single ClassLoader hierarchy will be alone in the JVM memory.

## And "a lazy thread-safe, a ..."

Here it is, our beautiful Lazy Thread-Safe Singleton:

```java
public class LazySingleton
{
    private static final LazySingleton instance = new LazySingleton();

    private LazySingleton()
    {
        System.out.println("Building the Singleton at first call");
    }

    public static final LazySingleton getInstance() 
    {
        return instance;
    }

    @Override
    public String toString()
    {
       return String.format("I am the LazySingleton: %s", super.toString());
    }
}
```

Here is a program that gets an instance of it:

```java
public class MainProg
{
    public static void main(String[] args)
    {
        System.out.println("Program starting");
        System.out.println("My singleton is still not loaded ...");
        System.out.println("OK then, I decide to call it ...");
        LazySingleton singleton = LazySingleton.getInstance();
        System.out.println("And now I display it ...");
        System.out.println(singleton);
    }
}
```

and here is the result of its execution, which proves its "*lazy*" loading:

```
Program starting
My singleton is still not loaded ...
OK then, I decide to call it ...
Building the Singleton at first call
And now I display it ...
I am the LazySingleton: demo.LazySingleton@7852e922
```

## And since Java 5, what does it give?

Finally, since Java 5, that is to say end of 2004, an eternity ago, a singleton can be implemented with an "enum". A small limitation in this case: you cannot inherit from it, but do you need that often?

Java 5 enum version:

```java
public enum LazySingletonEnum
{
    INSTANCE;

    private LazySingletonEnum()
    {
        System.out.println("Building the LazySingletonEnum");
    }

    public static LazySingletonEnum getInstance()
    {
        return INSTANCE;
    }

    public String getMessage()
    {
        return String.format("I am the LazySingleton: %s", super.toString());
    }
}
```

and its usage:

```java
System.out.println("Program starting");
System.out.println("My singleton is still not loaded ...");
System.out.println("OK then, I decide to call it ...");
LazySingletonEnum singleton = LazySingletonEnum.getInstance();
System.out.println("And now I call it  ...");
System.out.println(singleton.getMessage());
System.out.println("You can also call it directly: ");
System.out.println(LazySingletonEnum.INSTANCE.getMessage());
```

which gives the following convincing result:

```
Program starting
My singleton is still not loaded ...
OK then, I decide to call it ...
Building the LazySingletonEnum
And now I call it  ...
I am the LazySingleton: INSTANCE
You can also call it directly: 
I am the LazySingleton: INSTANCE
```

## And then "serialization" comes into play ...

I have not talked about another problem either: a Singleton often needs to be `Serializable`, but in fact, the deserialization of a singleton allows to create several instances. This "breaks" the principle of the Singleton, which must be unique.

To solve this problem, you just have to define `readResolve()` in the singleton itself.

```java
public class Singleton implements Serializable
{
    private static Singleton singleton = new Singleton();

    private Singleton()
    {
       // protection
    }

    public static Singleton getInstance( )
    {
      return singleton;
    }

    public Object readResolve()
    {
       return Singleton.getInstance( );
    }  
}
```

> Note that this is not necessary in the case of a singleton coded with an enum.

> Be careful also with the objects you may serialize and which would hold a reference to the singleton. In this case, it is better to put the `transient` keyword in front of this reference.

## A small detour through Servlets

This small paragraph goes beyond the scope of this post, since I only wanted to talk about Java SE and not Java EE.

But to illustrate, and for those who know, here is what each servlet declared in a Java WebApp is: a singleton! Yes indeed, *each Servlet is a singleton*! And Lazy on top of that! By the way, this meant that the first trigger (a browser via a URL for example) had to wait a little longer than the next clients, which then had the servlet loaded in memory, ready to answer the request with a Thread.

Same thing for JSP pages, which in addition went through a possible compilation phase, after being transformed into a Servlet, still LAZY, because loaded only at the first call.

To avoid these waiting effects and to load each servlet (singleton) as soon as the application is deployed, the famous:

```xml
<load-on-startup>1</load-on-startup>
```

This configuration of the servlet in the `web.xml` switches it to "EAGER" mode (the opposite of LAZY).

## What does a singleton offer?

And now that we have our beautiful singleton, unique in memory, it should still be useful for something.

In general, we keep some information in it, shared by all the users of the system and/or by all the *threads*, so accessible by any code, `static` or instance, inside methods.

So you must be very careful: all the loading, modification and deletion of information must be *thread-safe*! This goes a bit beyond the goal of this post, but you will have to handle synchronization with locks, `synchronized` or, better, use only thread-safe classes and those from the *concurrency API*, for example:

- `AtomicInteger`
- `Lock` and `ReentrantLock`
- `Collections.synchronizedList()` or `Collections.synchronizedMap()`
- etc.

## And what about Java 8 then?

A question should be bugging you:

> But until now, why did we need a Singleton instead of simple `static` fields?
  
It is a matter of JVM memory area. Without going into too much detail, you just need to know that up to Java 7 included, classes and `static` primitive types, as well as `static` references to instances, were stored in the area named *Permanent Generation Space*.

This area was limited at the JVM startup and, although configurable, it could not grow dynamically. So you had to plan it as well as possible: not too much, not too little. Moreover, and this is the key point: you had to optimize this space by putting as few `static` elements as possible in it. Hence the need for a singleton with, as its only `static` part, the reference to its instance.

This led many websites running on Java EE to meet the famous `OutOfMemory : PermGen space`. We then tweaked some JVM parameters (`PermSize`, `MaxPermSize`), but with application redeployments (especially in DEV), the *Permanent Generation Space* got full and you had to empty everything by restarting the application server, and so by restarting the JVM: NOT GOOD.

In Java 8, bim, bam, boom, goodbye *PermGen Space*, welcome **Meta Space**.

The **Meta Space** is a memory area which belongs to the **HEAP** area. It is in this area that all the loading happens since Java 8. It is *garbage collected*, which means that it is cleaned when classes are no longer used for some time, and the static fields are released too at the same time. Finally, the size of this area is dynamic: no more limitations. In short, a static field is no longer costly "like before".

So why bother with a Singleton since Java 8, now that static fields are no longer a problem?

Here is an "old" Java 7 singleton and its Java 8 adaptation, which offer the same features, with no memory impact.

Java 7 and below version:

```java
public class VisitCounter 
{
    // implemented as a singleton //

    private static VisitCounter singleton = new VisitCounter();

    private AtomicInteger visitCounter = new AtomicInteger();

    private VisitCounter() 
    {
       // protection 
    }

    public static VisitCounter getInstance()
    {
      return singleton;
    }

    public int getCounter()
    {
        return visitCounter.get();
    }

    public int increment()
    {
        return visitCounter.incrementAndGet();
    }
}
```

Thanks to this new memory management in Java 8 and above:

```java
public final class VisitCounter
{
    private static AtomicInteger visitCounter = new AtomicInteger();

    public static int getCounter()
    {
        return visitCounter.get();
    }

    public static int increment()
    {
        return visitCounter.incrementAndGet();
    }
}
```

I must still mention the drawbacks:

- the information is not serializable;
- the methods cannot be overridden.

But precisely, this is quite interesting! Many old singletons offering services should be refactored this way! Simplicity, efficiency. But only in Java 8 and above!

## Big laziness! (double laziness)

So we have just seen that, by default, a singleton was "lazy" in Java. Then why push the laziness even further with the famous **inner Holder** technique?

It can happen that you want to "chat" a little with the singleton before really using it, and so save RAM until the last moment.

Let's take the previous example again. Whatever the Java version, the solution relies on the definition of an inner class. This static inner class will be loaded by the ClassLoader only at the first call to one of the methods of the singleton:

```java
public class VisitCounter
{
    // implemented as a singleton //

    private static class Holder
    {
        private static final VisitCounter singleton = new VisitCounter();
    }

    private AtomicInteger visitCounter = new AtomicInteger();

    private VisitCounter() 
    {
       // protection 
    }

    public static Singleton getInstance()
    {
      return Holder.singleton;
    }

    public int getCounter()
    {
        return visitCounter.get();
    }

    public int increment()
    {
        return visitCounter.incrementAndGet();
    }
}
```

Once again thanks to the new memory management in Java 8, it is even simpler, since the **holder** contains the "useful" fields:

```java
public final class VisitCounter
{
    private static class Holder
    {
        private static final AtomicInteger visitCounter = new AtomicInteger();
    }

    public static int getCounter()
    {
        return Holder.visitCounter.get();
    }

    public static int increment()
    {
        return Holder.visitCounter.incrementAndGet();
    }
}
```

So a `VisitCounter.class`, or a first-level introspection of this class, will not load the **holder** and so will not initialize the fields needed for it to work. By the way, you can mix the classic **lazy** with the **holder** for the most expensive data.

I call this very big laziness ...

## Time to conclude

I have just written what I had nevertheless forbidden myself to do: an umpteenth post about the Singleton in Java, adding to the already astronomical quantity of those that exist on the net.

What you must remember: you will NEVER have the guarantee to have a unique instance of a class in Java. With introspection, with AOP, you will always have a way to break the memory uniqueness that we expect from a singleton. You just need to be a bit careful.

As a real conclusion, use:

- `@ApplicationScoped` from CDI, which you can use even in Java SE if you take "Weld" in your dependencies;
- `@Scope("singleton")` if you use Spring;
- `@Singleton` from the EJB spec in a Java EE environment, and you will be definitely at peace;

But, for pity's sake, stop doing double-check locking! Apart from troubles, you have nothing to gain!
