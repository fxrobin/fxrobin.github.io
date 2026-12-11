---
layout: post
title: "Minimal HTTP server with JShell in Java_10"
subtitle: "Just to troll about NodeJS versus Java"
logo: jshell-http-server.png
category: articles
tags: [Java, JShell]
lang: en
ref: jshell-http-server
permalink: /en/jshell-http-server/
---

<div class="intro" markdown='1'>
NodeJS boasts that it can set up a simple HTTP server in a few lines
of code. Indeed, creating this kind of server is really simple and particularly
useful for deployment in the Cloud.

And what about Java in all this? Lagging behind? Has-Been?

> "If at 50 you don't have a Rolex and/or you can't write TypeScript, you have failed your life!"

Fortunately, I am going to show you that with JShell, which appeared with Java 9, in about 10 lines of code,
you will get an Asynchronous, efficient HTTP server, with everything Java 10 offers you at hand,
its modules and, historically, all the JAR libraries of its ecosystem!
</div>

<!--excerpt-->

## But what is this st... weird idea again?

Careful, trolling ahead ... Everybody goes into raptures over the beauty of the NodeJS "HelloWorld", which comes down
to setting up a light HTTP server that answers requests.

```javascript
var http = require('http');

//create a server object:
http.createServer(function (req, res) {
  res.write('Hello World!'); //write a response to the client
  res.end(); //end the response
}).listen(8080); //the server object listens on port 8080
```

It is true that it is short and minimalist.

To run it, you need "NodeJS" installed, then you launch the script saved as `minimal.js`.

```bash
$ node minimal.js
```

But then the "old guy" arrives with his Java and says:

> "Nah but ... I can do *almost* the same with Java and JShell"

## Installing Java 10 (or 9) and JShell

Installing Java 10 is very simple on a DEBIAN-based distribution (Ubuntu, Mint, etc.):

```bash
$ sudo add-apt-repository ppa:linuxuprising/java
$ sudo apt update
$ sudo apt install oracle-java10-installer
```

To automatically have Java 10 and its tools, including JShell, on the PATH,
you just have to install this package as well:

```bash
$ sudo apt install oracle-java10-set-default
```

Then we check that everything is fine and that JShell works.

```bash
$ java -version
java version "10.0.1" 2018-04-17
Java(TM) SE Runtime Environment 18.3 (build 10.0.1+10)
Java HotSpot(TM) 64-Bit Server VM 18.3 (build 10.0.1+10, mixed mode)

$ jshell
|  Welcome to JShell -- Version 10.0.1
|  For an introduction type: /help intro

jshell> /exit
|  Goodbye
```

## Hey, but what is JShell anyway?

If you are asking yourself this question, it means that you have not moved to Java 9 yet
and/or that you have been living in a cave since 2014, when JShell was designed.

OK, fair enough, Java 9 was officially released only in September 2017. And, you will laugh,
Java 10 has just been released at the end of March 2018. So JShell is a rather recent tool, but also a powerful
and precious one.

To keep it simple, JShell lets you write, on the fly or in a script, a Java program
without having to code all the classic ceremony of a class and its famous `public static void main(String... args)`.

This article is not meant to be a JShell tutorial, but to make a simple use of it.

## Hey, but why do you take Java 10?

And why not?

Java 10 will let me use the `var` keyword for type inference.

> Careful, nothing to do with the JavaScript `var`! A Java 10 `var` stays strongly typed!

So the reasons are the following:
* I can do something trendy too
* `var` I want to try
* 10 is `var i=9; i++;`
* 10 is also `var i=11; i--;`
* 10 is also 2, somehow
* 10 is not 42: I can't wait for Java 42, which should bring all the answers. According to my calculations, Java 42 should be released in March 2034 at the rate of 2 releases per year. Now that's buzz!
* Because J.M. Doudoux told us to move to Java 10!

So many good reasons!

> Especially the last one!

## The JShell script of the minimalist Http server

Here it is:

```java
import com.sun.net.httpserver.*;
import java.net.InetSocketAddress;

var address = new InetSocketAddress(8000);

HttpHandler handler = service -> {
	var response = "It works!".getBytes();
	service.sendResponseHeaders(200, response.length);
	service.getResponseBody().write(response);
	service.getResponseBody().close(); };

var server = HttpServer.create(address,0);
server.createContext("/test", handler);
server.start();
System.out.printf("Server started: %s%n", address);
```

Well, apart from the fact that I feel like I am (re)discovering Servlets in 1999,
it remains pleasant to write:

* `InetSocketAddress`: you all know it since a bunch of years, no pun intended.
* `HttpServer` and `HttpHandler`: this class and this interface appeared in Java 6 and they are still there in Java 10.
* A small lambda expression to define the `HttpHandler`, which is indeed a single-method interface!
* A bit of "low level fiddling": size of the response, HTTP return code 200, writing and closing the stream.
* Creation of the HTTP server and association of the handler with the `/test` context.

The script is saved as `minimal.jsh` and it is launched this way:

```
$ jshell --startup minimal.jsh
Server started: 0.0.0.0/0.0.0.0:8000
|  Welcome to JShell -- Version 10.0.1
|  For an introduction type: /help intro
```

And *voilà*. The only thing left is to use your favorite browser on `http://localhost:8000/test` and you get:

```
It works!
```

To stop it:

```
jshell> /exit
```

## One more small effort on encoding

To complete this small example, the `UTF-8` encoding must be indicated to the browser (the response is in French, with a nice "ç" inside):

```java
import com.sun.net.httpserver.*;
import java.net.InetSocketAddress;

var CONTENT_TYPE = "text/plain; charset=UTF-8";
var address = new InetSocketAddress(8000);

HttpHandler handler = service -> {
   var response = "ça marche !".getBytes();
   service.getResponseHeaders().set("Content-Type", CONTENT_TYPE)
   service.sendResponseHeaders(200, response.length);
   service.getResponseBody().write(response);
   service.close(); };

var server = HttpServer.create(address,0);
server.createContext("/test", handler);
server.start();
System.out.printf("Server started: %s%n", address);
```

and here is what we receive in the returned HTTP headers:

```
Content-length	: 12
Content-type	: text/plain; charset=UTF-8
Date		: Mon, 23 Apr 2018 11:27:22 GMT
```

We can see that the `ç` character is encoded in UTF-8 on two bytes. Since the readable string
is made of 11 characters, plus one for this "special" character.

## What if we put our whole heart into it ...

I really struggled over the title of this part (in French, "coeur" means both heart and core, so the pun was much better). The idea is to spread the load
over all the cores available to us with a Thread pool.
In NodeJS, this point already becomes a bit less simple.

In JShell (and so in Java) it is extra-supra-simplissimismus thanks to the FixedThreadPool offered
by the `Executors` class, which we limit here to the number of available *cores*:

```java
import com.sun.net.httpserver.*;
import java.net.InetSocketAddress;
import java.util.concurrent.Executors;

/* HttpHandler equivalent to the previous examples */

var server = HttpServer.create(address,0);
server.createContext("/test", handler);
server.setExecutor(Executors.newFixedThreadPool(Runtime.getRuntime().availableProcessors()));
server.start();
System.out.printf("Server started: %s%n", address);
```

And boom! (as my little sister would say)
Asynchronous, and multicore!

After many `F5`, here is what we get in the browser:

```
ça marche ! Thread[pool-1-thread-1,5,main]
ça marche ! Thread[pool-1-thread-2,5,main]
ça marche ! Thread[pool-1-thread-3,5,main]
ça marche ! Thread[pool-1-thread-4,5,main]
ça marche ! Thread[pool-1-thread-5,5,main]
ça marche ! Thread[pool-1-thread-6,5,main]
ça marche ! Thread[pool-1-thread-7,5,main]
ça marche ! Thread[pool-1-thread-8,5,main]
ça marche ! Thread[pool-1-thread-1,5,main]
ça marche ! Thread[pool-1-thread-2,5,main]
ça marche ! Thread[pool-1-thread-3,5,main]
ça marche ! Thread[pool-1-thread-4,5,main]
ça marche ! Thread[pool-1-thread-5,5,main]
```

## Docker version

A little bird whispers in my earpiece that I could have been a bit less lazy and containerized the whole thing
with Docker.

So I warmly thank the one at the other end of the earpiece, **Mickaël Baron**, for the Docker version, once the `minimal.jsh` script is created of course (here in the current directory):

```
$ sudo docker run -it -p 8000:8000 -v $(pwd)/minimal.jsh:/minimal.jsh openjdk:10-jdk /bin/jshell --startup /minimal.jsh
```


## To conclude ...

Easy, isn't it?
After all, Java is not so "has-been" ...

> This article contains a certain number of jokes for trolls and geeks.
A gift to win for the one who gives me the exact number in the comments.
Careful, there is a trap.
