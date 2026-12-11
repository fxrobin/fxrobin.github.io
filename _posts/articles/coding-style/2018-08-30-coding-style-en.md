---
layout: post
title: "Rethinking your coding style"
subtitle: "code, for whom, why?"
logo: code.png
category: tips
tags: [Java, Craftsmanship, Clean Code]
lang: en
ref: coding-style
permalink: /en/coding-style/
---

<div class="intro" markdown='1'>

For years I have been placing my braces `{ }` differently, against the tide of what is usually done in Java, making my code look like C/C++. This post is the occasion for a kind of introspection on my practice: Is it good? Is it outdated? Why don't I like the *SUN* style? Is my style useful or useless?

So many questions this post will try to answer.

</div>
<!--excerpt-->

## TL;DR

Today, no "*Too Long, Did not read*", this subject deserves explanations. So there is no ready-made *thing* to grab on GitHub. Sorry, you will have to read this whole page.

Come on, courage!

![Leonidas](/images/leonidas.png){: .fakescreen}

Here we go ...

## Is Java verbose?

**Java is verbose, yes, it's true. Period.**

Well, I will argue a little anyway ...

Instead of seeing it as a flaw, as a lot of people think, I consider on the contrary that it is a strength: **well-named packages, classes, methods and variables will avoid, 95% of the time, the need to comment it**.

Indeed, it will be enough to read the code, expressive enough by itself, to easily understand what it does.

The word "code", by the way, is strange, isn't it? A developer "codes". For whom? For the machine? Yes and No!

Recently, I have never seen a developer coding directly in binary, and yet that is what the machine will understand.

In general, a developer will use a language that may seem hard to read for some, but it really is an intermediate language between everyday natural language and machine language expressed in binary. That's why we need translators: the famous **compilers or interpreters** or equivalent.

When I talk about "code" to someone who is not in the profession, he thinks I write hexadecimal Matrix-style all day long. It's a "code", it's a "thing" **unreadable** by definition.

![Coding](/images/coding-blue.gif){: .video .normal }

However the code (the program) must be **readable, understandable and maintainable** by other people. That's why we have a common language, in our case Java, but it applies to all languages.

That's why Java is verbose, and **it's a good thing**! A developer writes a program that will go through many grinders, static or dynamic, in order to be executable and executed. But he also writes, and above all, **for himself and for the others**. This is also one of the reasons why I will never understand the famous "*Quick & Dirty*".

Be careful though, when I say *verbose*, you still have to pay attention to what you do. Recently I came across this Slide in [this Presentation](https://fr.slideshare.net/dainawill/java-vs-python):

![Java Verbosity](/images/code-style/java-versus-python.png){: .fakescreen}

It's not very flattering for Java. What is blamed here is the rather complex design of the I/O APIs, and also its famous verbosity ...

We will forgive the author of this Slide: in November 2013, Java 8 was only in "*early access*" since it was released in January 2014, but with this version you can **replace all the Java code above** with this one:

```java
Files.lines(Paths.get("fichier.txt")).forEach(System.out::println);
```

For once, this line of code is concise, but verbose (yes!) and therefore expressive.

Is the accepted postulate "*Java is verbose*" enough to make readable, understandable and maintainable code?

## Readable code, how do I do it?

Before showing you what I think is readable code, I will start with what I consider unreadable, and why.

Excerpt from Java `HashMap` 
Full source here: <https://github.com/openjdk/jdk8u/blob/master/jdk/src/share/classes/java/util/HashMap.java>:

```java
/**
* Implements Map.get and related methods
*
* @param hash hash for key
* @param key the key
* @return the node, or null if none
*/
final Node<K,V> getNode(int hash, Object key) {
    Node<K,V>[] tab; Node<K,V> first, e; int n; K k;
    if ((tab = table) != null && (n = tab.length) > 0 &&
        (first = tab[(n - 1) & hash]) != null) {
        if (first.hash == hash && // always check first node
            ((k = first.key) == key || (key != null && key.equals(k))))
            return first;
        if ((e = first.next) != null) {
            if (first instanceof TreeNode)
                return ((TreeNode<K,V>)first).getTreeNode(hash, key);
            do {
                if (e.hash == hash &&
                    ((k = e.key) == key || (key != null && key.equals(k))))
                    return e;
            } while ((e = e.next) != null);
        }
    }
    return null;
}
```

Wow! I'll go get a mask and fins and I'll be right back ...

![Deep Dive](/images/code-style/deepdive.jpg){: .fakescreen}

So, "What have we got? Doctor?":

- four nested `if`
- *edit*: ah no, three (good start)
- thanks to syntax highlighting, which helps me a little to find my way
- a `while` loop with a return inside in case of a successful `if`
- all the variables, though of different types, declared on one single line: it looks like a *minifier* went through it
- a crazy comment at the beginning of the method: "*Implements Map.get and related methods*". It is very clear ... that it's not clear.

And above all: **this indentation that drives me crazy**.

![Doctor](/images/code-style/doctor.png)

If I dared, I would say that this code was done like this on purpose, so it cannot be maintained by a third person. And to top it all, this code does not even respect the SUN/Oracle coding conventions, that's the limit.

![Doctor](/images/bombs.png)

I will now restructure it my way with braces `{ ... }`, without changing the algorithm nor splitting the code to make it more understandable. This aspect will be covered later in this article.

The idea is simply to structure its representation differently in order to identify the portions quickly and therefore **make it more readable**.

> Warning, the classic "Java" conventions are going to take a serious hit, you have been warned. I will even exaggerate a little, just to make you react (or not)

```java
final Node<K,V> getNode
    (int hash,
     Object key)
{
    Node<K,V>[] tab; 
    Node<K,V> first, e; 
    int n; 
    K k;

    if ((tab = table) != null 
        && (n = tab.length) > 0
        && (first = tab[(n - 1) & hash]) != null) 
    {
        if (first.hash == hash 
            && ((k = first.key) == key || (key != null && key.equals(k))))
        {
            return first;
        }
        else if ((e = first.next) != null)
        {
            if (first instanceof TreeNode)
            {
                return ((TreeNode<K,V>)first).getTreeNode(hash, key);
            }
            else
            {
                do
                {
                    if (e.hash == hash 
                        && ((k = e.key) == key || (key != null && key.equals(k))))
                    {
                        return e;
                    }
                } while ((e = e.next) != null);
            }
        }
    }
    return null;
}
```

So yes, OK, **it's less compact visually**. That's precisely the goal: to show the complexity of a code when it is complex. It's a bit subjective, but this way you get more readable code. I will still argue a little to convince you.

When you code a method, that is to say create it, understand it and maintain it, you must **quickly identify the "zones"**. These zones, in Java, are groupings, expressed either by `{ ... }` or by `( ... )`. To be efficient, you must therefore be able to:

- quickly see its name and what it returns
- see in one piece all the arguments, their number and their type: my eye prefers counting line breaks rather than commas.
- quickly identify the code portions `{ ... }`
- give meaning. The initial code implicitly had two `else` and yet these clauses were not visible. Now they are, certainly making the code more understandable.
- the conditions in the `if` with pre-assignments into variables, I prefer to see them on several lines. This way I quickly see the restrictive `&&` clauses. The `||` clauses on the other hand I left on the same line, giving a sort of "either/or", which you also find in the syntax of the ternary operator `[condition] ? [true] : [false]`.
- all the `if`, even when they had only one line of code to trigger in case of success, are now equipped with a `{ .. }` block. This will avoid maintenance errors, when another developer wants to add a line which, curiously, will not run ... This rule is also present in many conventions and best practices.
  
All these small measures make the code more **readable**, but not necessarily more understandable yet.

## Visual structure

Inspired by a talk by Kevlin Henney (see in conclusion), you can even turn it into blocks and thus understand the nesting and the different cases.

You will be surprised to see that you are able to identify the arguments, the variables, the conditions and the loops of this algorithm at a glance:

```
XXXXX XXXXXXXXX XXXXXXX
    /XX XXXXX
     XXXXX XXX/
|
    XXXXXXXXXXX XXXX 
    XXXXXXXXX XXXXXX 
    XXX XX 
    X XX

    XX /$$$$$$$$$$$$$$$$$$$$$$$
        XX $$$$$$$$$$$$$$$$$$$$$
        XX $$$$$$$$$$$$$$$$$$$$$$$$$$$$$ XX $$$$$/
    |
        XX /$$$$$$$$$$$$$$$
            XX $$$$$$$$$$$$$$$$$$$$$$$ XX $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$/
        |       
            XXXXXX $$$$$$
        |
        XXXX $$$$$$$$$$$$$$$$$$$$$$$$$$$$ 
        |
            XX /$$$$$$$$$$$$$$$$$$$$$$$$$$/
            |
                XXXXXX $$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$$
            |
            XXXX
            |
                XX 
                |
                    XX /$$$$$$$$$$$$$$ 
                        XX $$$$$$$$$$$$$$$$$$$ XX $$$$$$$$$$$$$$$$$$$$$$$$$/
                    |
                        XXXXXX $
                    |
                | XXXXX $$$$$$$$$$$$$$$$
            |
        |
    |
    XXXXXX $$$$;
|
```

Amazing, isn't it? Can't you see the structure of this method?

And yet I removed everything, leaving only the indentation, the line breaks and only four characters `X $ | /`.

Indeed, our brain pays a lot of attention to the **spatial representation of things, to their shape, their color**. The structure of a program does not escape this characteristic, that's why we like having syntax highlighting in our IDEs.

If a car had the shape of an apple, you would first think of eating it before driving it. It's only after a second analysis, quick admittedly, that your brain deduces that the apple is too big and that it is moving on the road ... it's a car. But what an effort for so little: **GIVE SHAPE TO YOUR CODE**, your brain will thank you!

To try to convince you, here is the same source code, without highlighting, without indentation:

```
final Node<K,V> getNode (int hash, Object key) {
Node<K,V>[] tab; Node<K,V> first, e; int n; K k;
if ((tab = table) != null && (n = tab.length) > 0 && (first = tab[(n - 1) & hash]) != null) {
if (first.hash == hash && ((k = first.key) == key || (key != null && key.equals(k))))
return first;
if ((e = first.next) != null)
{ if (first instanceof TreeNode)
return ((TreeNode<K,V>)first).getTreeNode(hash, key);
do {
if (e.hash == hash &&
((k = e.key) == key || (key != null && key.equals(k))))
return e;
} while ((e = e.next) != null);
} } }
```

Rough, isn't it? And yet it is the same code!

Now that the structure of the algorithm is more readable, in its Java version of course, we have to make it more understandable. That's what we will do in the next parts.

## But what does this code do?

So, by examining the implementation of the `getNode()` method under the magnifying glass, here is what we can understand:

![Bear](/images/code-style/bear.png)

- it checks preconditions, otherwise it returns `null`.
- it takes the first element of a linked list and returns it if it's the right one. This element is reached by means of an index based on the hash of the element's key. It's maybe the trickiest point of the algo.
- it then checks if the `Node` is a `TreeNode`, and if so it delegates the search to another method.
- otherwise it walks through the linked list to return the wanted element when it finds it.
- otherwise it returns `null`.

So we are going to **refactor** all this to make it more **understandable, while staying readable**, I hope.

## Goldorak! REFACTORING!

![Actarus](/images/actarus.jpg){: .fakescreen}

Unfortunately, Goldorak doesn't know this order from Actarus.
So we will have to do it ourselves, even if our favorite IDEs can help us.

After a bit of thinking, **TADAAAAA**:

```java
final Node<K,V> getNode
    (int keyHash, 
     Object key) 
{
    if (!checkTablePreConditions())
    {
        return null;
    }
    else
    {
        Node <K,V> firstNode =  getFirstNode();
        if (matchesOrNull(keyHash, key, firstNode))
        {
            return firstNode;
        }
        else if (hasNext(firstNode))
        {
            return search(keyHash, key, firstNode);
        }
    }
}
```

*Believe it or not*, this algorithm is the exact reflection of the initial method, which has simply been **decomposed**.

If you are worried about performance because of the calls to sub-methods, know that the [JIT (just-in time compiler)](https://aboullaite.me/understanding-jit-compiler-just-in-time-compiler/) and especially its "**method inlining**" feature will always do better than all the pseudo-optimizations we could imagine. If you want some popularized information on this subject, I recommend [this article](https://techblug.wordpress.com/2013/08/19/java-jit-compiler-inlining/).

As a matter of fact, it is now **understandable**, well I think so.

If you understand it, you now know how a `get` on a `HashMap` works!

## Decomposition into private methods

So I equipped myself with private methods. By the way, there was some code **redundancy** in the initial algorithm ... It is even likely that these private methods could be used in other already existing methods. Thus reducing the maintenance cost of this class!

### Preconditions

First, something to check the input preconditions on an instance variable named `table`.

```java
private boolean checkTablePreConditions()
{
   return  (table != null && table.length > 0);
}
```

### Equality of the key hash

Then, something to know if the `Node` is the one we are looking for, first via the hash of its key, then by the full equality of the key. In this method, I inverted the `equals` test to save a null check compared to the initial version.

```java
private boolean matchesOrNull
    (int keyHash,
     Object key,
     Node<K,V> node)
{
    return (node == null || (node.hash == keyHash 
                             && (node.key == key || (node.key.equals(key)))));  
}
```

### Walking through the linked list

Two methods, *inspired* by the Collections API and `Iterable`, to easily walk through the linked list of `Node`:

```java
private Node<K,V> hasNext
    (Node<K,V> node)
{
    return node.next != null;
}

private Node<K,V> next
    (Node<K,V> node)
{
   return node.next;
}
```

### Pointing to the right cell of the array

Something to get the first `Node` based on the hash of its key:

```java
private Node<K,V> getFirstNode
    ()
{
    return table[(table.length - 1) & hash];
}
```

### Walking and searching

And finally something to walk through the structures:

- in the first case, like in the initial algorithm, we delegate to a `getTreeNode()` method whose implementation is not the subject here.
- in the second case, we walk through the linked list until we find the node.

```java
private Node <K,V> search
    (int hash, 
     Object key, 
     Node<K,V> node)
{
    if (node instanceof TreeNode)
    {
        return ((TreeNode<K,V>)node).getTreeNode(hash, key);
    }
    else
    {
        return linkedSearch(hash, key, node);
    }
}

private Node <K,V> linkedSearch 
    (int hash, 
     Object key, 
     Node<K,V> node)
{
    Node <K,V> currentNode = node;
    while(hasNext(currentNode))
    {
        currentNode = next(currentNode);
        if (matches(hash, key, currentNode, node))
        {
            return currentNode;
        }
    }
    return null;  
}
```

## Refactoring summary

In the refactoring above, I only did *divide ut regnes* (divide and conquer): nothing magic.

- There are no more weird variables.
- Each method does one simple thing, which I could easily test with JUnit.
- I replaced the `do { ... } while` with a classic `while`, because I prefer this pattern.
- I gave meaning back to the arguments and the variables.
- The naming of the `private` methods is explicit enough.
- The source code of the main algorithm therefore becomes more readable, more understandable and more maintainable.

## Let's talk about "Java Style" braces

I keep going on about braces but, as you understood, I don't like this style:

``` java
for(Object o : data) {
    doSomething(o);
}
```

or else:

```java
public static void main(String... args) {
    SpringApplication.run(Application.class, args);
}
```

Applied to the refactored method, it gives this, which a lot of you will surely prefer:

```java
final Node<K, V> getNode(int keyHash, Object key) {
    if (!checkTablePreConditions()) {
        return null;
    } else {
        Node<K, V> firstNode = getFirstNode();
        if (matchesOrNull(keyHash, key, firstNode)) {
            return firstNode;
        } else if (hasNext(firstNode)) {
            return search(keyHash, key, firstNode);
        }
    }
}
```

What bothers me here is that only the indentation carries the visual information of "block", whereas this information is normally devoted to the braces.

It develops in me a kind of **squint**. I like to see in rows and columns, but not diagonally.

![Strabisme](/images/code-style/strabisme.jpg){: .fakescreen}

This issue is even the subject of a whole paragraph on Wikipedia: [Losing track of blocks](https://en.wikipedia.org/wiki/Indentation_style#Losing_track_of_blocks). Apparently I am not the only one, that's reassuring.

## But then why did they do that at SUN?

![CompileOldSchool](/images/textpad-compile.gif){: .fakescreen}

**Back to 1997**: Java has been out for almost 2 years, and the internet starts to spread, especially among individuals at home.

Java must absolutely stand out from C and C++, so you don't confuse the source codes you can find on the net.

SUN then releases its **coding conventions**, practiced by the "Java" team since 1995: <https://www.oracle.com/technetwork/java/codeconventions-150003.pdf>

That's how this visual characteristic, meant to be different from C/C++, ends up 20 years later as something taken for granted. Oracle still publishes these conventions by the way but, curiously, doesn't apply them everywhere.

Do you remember what I wrote a bit above about "the brain / shapes"? Well yes, that's exactly what was exploited at the time to identify at a glance, **thanks to conventions**, that it was Java and not C/C++.

## Other coding styles

My coding style is a kind of adaptation of [various well-known styles](https://en.wikipedia.org/wiki/Indentation_style), and famous ones, especially:

- the K&R style (C and C++)
- the pre-ISO C Style
- the Allman style (BSD)
- the GNU style
- the Horstmann style
- the Gangnam style ... ah no, not this one

![Gangnam Style](/images/code-style/gangnam.jpg){: .fakescreen}

It is admittedly unconventional in Java, but it doesn't come out of nowhere.

Besides, I am apparently not the only one to revisit these rules, especially about braces placement:

- Apache Commons Net: <https://commons.apache.org/proper/commons-net/code-standards.html>
- Java Ranch: <https://javaranch.com/styleLong.jsp#matching_braces>
- JBoss Development Process Guide (2005): <https://docs.jboss.org/process-guide/en/html/coding.html>
- Petroware: <https://petroware.no/javastyle.html>
- Steve Yohanan: <http://yohanan.org/steve/projects/java-code-conventions/>

I even wonder if I am not going to adopt the PICO style "*FX derivative*", that is to say the inverse diagonal of Java:

```java
private Node <K,V>
        linkedSearch
        (int hash, Object key, Node<K,V> node)
{ Node <K,V> currentNode = node;
  while (hasNext(currentNode))
        { currentNode = next(currentNode);
          if (matches(hash, key, currentNode, node))
             { return currentNode; } }
  return null; }
```

![Guru Meditation](/images/guru-meditation.gif)
{: style="text-align : center"}

Just kidding ...

## And how do I do it with my IDE?

Nowadays, we are a bit "lazy", but it's for a good cause: **focusing on what matters**.

So we often leave it to our IDEs to format our source code correctly.

Good news! Whether it's Eclipse IDE, Netbeans or IntelliJ, each of these IDEs can configure its formatting according to preferences.

As I like sharing, here are **my formatting rules** to import into your Eclipse *workspace*:

{%include download.html url="/downloads/regles-code-formatter-eclipse.xml.zip" title="regles-code-formatter-eclipse.xml.zip" %}

Then, you will have to review the associated CheckStyle rules.

## And what about my other conventions?

Here I mainly talked about my conventions on braces placement `{...}` but I have other ones too:

- no interface with an "I" in front: an interface is a **concept**! Would you be happy to handle `IList` or `IMap` all day long?
- no prefix on arguments `pUser, pEmail, pPreviousState`: it's useless.
- no prefix on attributes `aName, aAddress, aEmails`: not only is it useless, but it is also misleading about the meaning.
- no prefix on local variables `_tmp, _i, _dateNaissance`: useless too!

All these conventions, though practiced by many teams, only make sense when classes are more than 3000 lines long, with 100 lines of code per method and 20 attributes. As I make sure not to suffer such classes, symptomatic of a historical overweight, **I don't need them**.

My target:

- 10 classes and/or interfaces per package,
- 10 attributes per class,
- 10 methods per class (except getters/setters),
- 10 lines of code per method.

I sometimes break it, like any rule, but I suggest you go and look at the [source code](https://github.com/fxrobin/Xenon_Reborn/tree/master/RBN_XenonReborn/core/src/net/entetrs/xenon) of the game [Xenon Reborn](/en/xenon-reborn/) to convince yourself it is doable without sacrificing readability.

## Conclusion

I hope I convinced you about all these practices, through the chosen example.

It requires some effort, but the **refactoring** tools (extract method, etc.) of your favorite IDEs are excellent for that. Don't hesitate, and think about the ones who will come after you!

OK then, since you made it to the conclusion, I confess, I don't do exactly what I showed in the code example regarding the arguments. Here is rather my current way of doing it, with all the arguments on the same line:

```java
private Node <K,V> linkedSearch(int hash, Object key, Node<K,V> node)
{
    Node <K,V> currentNode = node;
    while(hasNext(currentNode))
    {
        currentNode = next(currentNode);
        if (matches(hash, key, currentNode, node))
        {
            return currentNode;
        }
    }
    return null;  
}
```

Finally, what matters above all, **your development team must accept new conventions**. It will not always be the easiest part.

To complete, I invite you to watch this **excellent talk by Kevlin Henney**, which inspired me a lot:

{%include video.html youtube-id="SUIUZ09mnwM"  size="normal" %}

Next posts for trolls: "One tab, two or four spaces for indentation? " ...
