---
layout: post
title: "Where is the best place to define a JPA NamedQuery?"
subtitle: "Because the default mechanisms are not that great ..."
logo: java-jpa.png
category: articles
tags: [Java, JPA]
lang: en
ref: enum-jpa-named-query
permalink: /en/enum-jpa-named-query/
---

<div class="intro" markdown='1'>
I am going to briefly present the two native ways
in JPA to declare `NamedQuery`. 

We will then see that these two solutions have flaws, and I will propose a **3rd one which seems more satisfying to me, based on an "enum"**.
</div>

<!--excerpt-->

## Reminders about NamedQuery

A `NamedQuery` is simply a JPQL query associated with a name that identifies it, like the key of a Map.
 
> As a reminder, a JPQL query lets you interact with the persistent model from an "Object" point of view. You don't work directly on the tables and fields of the database, but on the classes and attributes.

The main difference with a normal `Query` is about the JPQL parsing phase and its translation into a JDBC `PreparedStatement`, that is to say pre-parameterized SQL.

Indeed, a `NamedQuery` will be parsed ahead of time and then kept in a dictionary (a kind of Map) of queries.

For performance reasons, especially with JPA batch processing, it is better to favor `NamedQuery`.

Finally, for maintainability reasons, it is better to take the JPQL query definitions out of the executed code.

As for building queries dynamically, I rather advise to use Criteria than concatenations of strings containing JPQL.

## Where to put a NamedQuery natively?

JPA natively offers two places to declare `NamedQuery`:
* either on a class annotated with  `@Entity`, with one or several `@NamedQuery` annotations. You can also put them on a class annotated with  `@MappedSuperclass`, but this class must really be inherited for the `NamedQuery`to be taken into account.
* or in the `persistence.xml` file with the `<mapping-file>orm.xml</mapping-file>` tag, and so with an `orm.xml` file.

But this is not really ideal, because:

* in the first case, you have to *choose* the class that represents an entity and make it carry the query ... **This is not very logical**: an entity is supposed to represent one instance, not to work on several instances. Moreover, the identifier of the NamedQuery is specified as
text, which is not particularly handy for autocompletion and to check that everything works before a RUNTIME launch. You can possibly solve this problem with classic String constants.

* in the second case, you don't pollute the class that represents the entity. The declaration is done "the old way" in an XML file, which is a rather acceptable idea, but still no autocompletion in this case, unless you go through a classic constant which will take exactly the same name as the one used in the XML file. And you are still not safe from an error that you will discover, once again, only at RUNTIME.

**So I am going to present you an alternative solution ...**

## Solution with an "enum" 

**The general idea is to get a NamedQuery from a definition in an enum.**

This way, we get autocompletion right away.
On top of that, we will make the enum carry the automatic generation of the NamedQuery identifier: so no more error possible!
Anyway, this identifier will only be used internally by the solution.

Finally, at application startup, we will register the JPQL queries with
their identifier as NamedQuery into the EntityManagerFactory. 
This last point will be done through the current EntityManager.  

## Setting the scene ...

To understand where we are going, here is what we want to get in a facade which will call the different `NamedQuery`:


```java
TypedQuery<VideoGame> query = em.createNamedQuery(VideoGameQuery.FIND_BY_GENRE.getIdentifier(), VideoGame.class);
```

or also:

```java
TypedQuery<VideoGame> query = em.createNamedQuery(VideoGameQuery.FIND_BY_NAME_LIKE.getIdentifier(), VideoGame.class);
```

These lines of code will be used in methods of a facade that the main program will call. The `em` variable holds a reference to the current entity manager:

```java
// games of type SHOOT_THEM_UP
System.out.println("Jeux : Shoot them up");
FacadeVideoGame.findByGenre(em, GameGenre.SHOOT_THEM_UP).forEach(System.out::println);
		
// games starting with "Rick"
System.out.println("Jeux : commençant par Rick");
FacadeVideoGame.findByNameLike(em, "Rick%").forEach(System.out::println);
```

## Domain

To combine business with pleasure, I took here as persistent entity the representation of a video game and of a game genre.

![Diag Classes](/images/enum-jpa-named-query/dcla.png)


I also use Lombok to simplify writing the classes.

```java
@Entity
@Table(name="VIDEO_GAME")
@ToString(of = { "id", "name", "gameGenre" })
@NoArgsConstructor
public class VideoGame implements Serializable
{
	@GeneratedValue
	@Id
	@Getter
	private Long id;

	@Getter
	@Setter
	private String name;

	@Enumerated(EnumType.STRING)
	@Getter
	@Setter
	@Column(name="GAME_GENRE")
	private GameGenre gameGenre;

	public VideoGame(String name, GameGenre gameGenre)
	{
		super();
		this.name = name;
		this.gameGenre = gameGenre;
	}

}
```
And here is the enum used for the game genre:

```java
public enum GameGenre
{
	RPG, FPS, SHOOT_THEM_UP, ARCADE, PLATFORM, RACING;
}
```

The interactions will then be done through the facade, of which
we have already seen a few lines of code before:

```java
public final class FacadeVideoGame
{
	private FacadeVideoGame()
	{
		// constructor protection.
	}
	
	public static List <VideoGame> findByGenre(EntityManager em, GameGenre genre)
	{
		// creation of the namedQuery, identified by its value in the enum.
		TypedQuery<VideoGame> query = em.createNamedQuery(VideoGameQuery.FIND_BY_GENRE.getIdentifier(), VideoGame.class);
		query.setParameter("gameGenre", genre);
		return query.getResultList();
	}
	
	public static List <VideoGame> findByNameLike(EntityManager em, String nameLike)
	{
		// creation of the namedQuery, identified by its value in the enum.
		TypedQuery<VideoGame> query = em.createNamedQuery(VideoGameQuery.FIND_BY_NAME_LIKE.getIdentifier(), VideoGame.class);
		query.setParameter("name", nameLike);
		return query.getResultList();
	}
	
}
```


## Test data

To have some test data, here are all the classes used to populate the database.

> I could have used an SQL initialization script, but I didn't feel like it. 
Wanting to do things is sometimes very important when building a solution :-)

![Diag Classes](/images/enum-jpa-named-query/diag-data.png)

The complete main program is the following:

```java
public class MainProg
{
	public static void main(String[] args)
	{
		// 1st step: getting an EntityManager and populating sample data.
		EntityManager em = ApplicationSingleton.createEntityManager();
		DataPopulator.populate(em);
		
		// Creating the JPQL query registrator and registering the ones from the enum.
		QueryRegistrator.build(em).register(VideoGameQuery.values());
			
		// calling the facade to get the SHOOT_THEM_UP games
		System.out.println("Jeux : Shoot them up");
		FacadeVideoGame.findByGenre(em, GameGenre.SHOOT_THEM_UP).forEach(System.out::println);
		
		// calling the facade to get the games starting with "Rick"
		System.out.println("Jeux : commençant par Rick");
		FacadeVideoGame.findByNameLike(em, "Rick%").forEach(System.out::println);
		
		em.close();
	}
}
```

here is the "DataPopulator" used in the main program:


```java
public class DataPopulator
{
	static void populate(EntityManager em)
	{
		// Best ATARI-ST Games ever !
		List<VideoGame> data = ListPopulator.start()
				.add("Xenon", GameGenre.SHOOT_THEM_UP)
				.add("Xenon 2", GameGenre.SHOOT_THEM_UP)
				.add("Rick Dangerous", GameGenre.PLATFORM)
				.add("Rick Dangerous 2", GameGenre.PLATFORM)
				.add("Stunt Car Racer", GameGenre.RACING)
				.build();

		// persisting them in the database through the entity manager.
		em.getTransaction().begin();
		data.forEach(em::persist);
		em.getTransaction().commit();
	}

}
```

This class uses ListPopulator, which you can see below. This class is not essential, but I wanted to have a bit of fun with a List Builder ...


```java
public class ListPopulator
{
    private List <VideoGame> data = new LinkedList<>();
	
	private ListPopulator() {}
	
	public static ListPopulator start()
	{
		return new ListPopulator();
	}
	
	public ListPopulator add(String name, GameGenre gameGenre)
	{
		data.add(new VideoGame(name, gameGenre));
		return this;
	}
	
	public List<VideoGame> build()
	{
		return new ArrayList<>(data);
	}
}
```

Finally, for this test, I use an embedded H2 database.

So here is my `pom.xml`:

```xml
<properties>
	<maven.compiler.source>1.8</maven.compiler.source>
	<maven.compiler.target>1.8</maven.compiler.target>
	<project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
</properties>


<dependencies>
	<dependency>
		<groupId>javax.persistence</groupId>
		<artifactId>javax.persistence-api</artifactId>
		<version>2.2</version>
	</dependency>

	<dependency>
		<groupId>org.eclipse.persistence</groupId>
		<artifactId>org.eclipse.persistence.jpa</artifactId>
		<version>2.7.1</version>
		<scope>runtime</scope>
	</dependency>

	<dependency>
		<groupId>com.h2database</groupId>
		<artifactId>h2</artifactId>
		<version>1.4.196</version>
		<scope>runtime</scope>
	</dependency>

	<dependency>
		<groupId>org.projectlombok</groupId>
		<artifactId>lombok</artifactId>
		<version>1.16.20</version>
		<scope>provided</scope>
	</dependency>
</dependencies>
```

and here is the declaration of the `persistence-unit` in the `persistence.xml` file:

```xml
<persistence-unit name="named-queries-demo" transaction-type="RESOURCE_LOCAL">
 <exclude-unlisted-classes>false</exclude-unlisted-classes>
	<properties>
		<property name="javax.persistence.jdbc.driver" value="org.h2.Driver"/>
		<property name="javax.persistence.jdbc.url" value="jdbc:h2:mem:test"/>
		<property name="javax.persistence.jdbc.user" value="sa"/>
		<property name="javax.persistence.schema-generation.database.action" value="create"/>
		<property name="eclipselink.logging.level" value="FINE"/>
		<property name="eclipselink.logging.thread" value="false"/>
		<property name="eclipselink.logging.timestamp" value="false"/>
		<property name="eclipselink.logging.exceptions" value="false"/>
	</properties>
 </persistence-unit>
</persistence>
```

> Yes, I could also have done it with JUnit unit tests, but I still didn't feel like it :-)


## The programmatic NamedQuery registrator

I agree, the title of this paragraph is a bit pompous, but I didn't find anything better for the moment. If you have a better idea, let me know in the comments.

This UML diagram represents the system put in place. The MainProg class is only there to make the QueryRegistrator register all the values of the enum.

![Diag Classes](/images/enum-jpa-named-query/diag-registrator.png)

> the second method "register(RegistrableQuery... queries)" is indeed implemented
with a varargs and not with an array, as shown in this diagram.

First of all, here is the `RegistrableQuery` interface which will be implemented by the enum and which will guarantee the behavior expected from each of the values:

```java
public interface RegistrableQuery
{
	/**
	 * @return the JPQL query.
	 */
	String getQuery();

	/**
	 * @return the identifier of the JPQL query.
	 */
	String getIdentifier();
}
```

Here is, **AT LAST**, the enum which carries our JPQL queries that will become `NamedQuery`:

```java
public enum VideoGameQuery implements RegistrableQuery
{
	/**
	 * returns the VideoGames according to their genre. 
	 * Expected JPQL argument: gameGenre of type GameGenre.	
	 */
	FIND_BY_GENRE("SELECT vg FROM VideoGame vg WHERE vg.gameGenre = :gameGenre"), 

	/**
	 * returns the VideoGames according to an approaching name (LIKE). 
	 * Expected JPQL argument: name of type String.
	 */
	FIND_BY_NAME_LIKE("SELECT vg FROM VideoGame vg WHERE vg.name LIKE :name");


	// "technical" part

	/**
	 * JPQL String of the query
	 */
	final String query;

	/**
	 * constructor for each value of the enum.
	 * 
	 * @param returnedClass
	 * @param query
	 */
	private VideoGameQuery(String query)
	{
		this.query = query;
	}


	/**
	 * returns the JPQL query
	 */
	@Override
	public String getQuery()
	{
		return this.query;
	}

	/**
	 * builds and returns the identifier of the JPQL query, used as the key for
	 * the namedQuery.
	 */
	@Override
	public String getIdentifier()
	{
		return String.format("%s_%s", this.getClass(), this.name());
	}
}
```

Then here is our programmatic registrator:

```java
@Log
public final class QueryRegistrator
{
	private EntityManager em;

	private QueryRegistrator()
	{
		// constructor protection
	}

	public static QueryRegistrator build(EntityManager em)
	{
		QueryRegistrator qr = new QueryRegistrator();
		qr.em = em;
		return qr;
	}

	/**
	 * registers the query into the EntityManagerFactory.
	 * This query will then become a NamedQuery reachable through its enum.
	 * 
	 * @param query
	 * @return current instance to allow method chaining.
	 */
	public QueryRegistrator register(RegistrableQuery query)
	{
		Query realQuery = this.em.createQuery(query.getQuery());
		EntityManagerFactory emf = em.getEntityManagerFactory();
		emf.addNamedQuery(query.getIdentifier(), realQuery);
		if (log.isLoggable(Level.INFO))
		{
			log.info(String.format("Registered : %s >> %s", query.getIdentifier(), realQuery));
		}
		return this;
	}
	
	/**
	 * registers several queries into the EntityManagerFactory.
	 * This query will then become a NamedQuery reachable through its enum.
	 * 
	 * @param queries
	 * @return current instance to allow method chaining.
	 */
	public QueryRegistrator register(RegistrableQuery... queries)
	{
		Stream.of(queries).forEach(this::register);
		return this;
	}

}
```

It is indeed this class and its `register(RegistrableQuery query)` method that do all the work.
The `register(RegistrableQuery... queries)` method will register all the values of the enum in one go.
Remember, it was in the main program:

```java
QueryRegistrator.build(em).register(VideoGameQuery.values());
```

## The result

Here is what we get in the console with the log level set to `FINE`:

```
mars 12, 2018 11:16:58 AM demo.registrator.QueryRegistrator register
INFOS: Registered : class demo.model.VideoGameQuery_FIND_BY_GENRE >> EJBQueryImpl(ReadAllQuery(referenceClass=VideoGame sql="SELECT ID, GAME_GENRE, NAME FROM VIDEO_GAME WHERE (GAME_GENRE = ?)"))
mars 12, 2018 11:16:58 AM demo.registrator.QueryRegistrator register
INFOS: Registered : class demo.model.VideoGameQuery_FIND_BY_NAME_LIKE >> EJBQueryImpl(ReadAllQuery(referenceClass=VideoGame sql="SELECT ID, GAME_GENRE, NAME FROM VIDEO_GAME WHERE NAME LIKE ?"))
Jeux : Shoot them up
[EL Fine]: sql: ServerSession(1179381257)--Connection(2124643775)--SELECT ID, GAME_GENRE, NAME FROM VIDEO_GAME WHERE (GAME_GENRE = ?)
	bind => [SHOOT_THEM_UP]
VideoGame(id=1, name=Xenon, gameGenre=SHOOT_THEM_UP)
VideoGame(id=2, name=Xenon 2, gameGenre=SHOOT_THEM_UP)
Jeux : commençant par Rick
[EL Fine]: sql: ServerSession(1179381257)--Connection(2124643775)--SELECT ID, GAME_GENRE, NAME FROM VIDEO_GAME WHERE NAME LIKE ?
	bind => [Rick%]
VideoGame(id=3, name=Rick Dangerous, gameGenre=PLATFORM)
VideoGame(id=4, name=Rick Dangerous 2, gameGenre=PLATFORM)
```
The JPQL queries have indeed been parsed ahead of time and registered into the EntityManagerFactory.
They are indeed converted into PreparedStatement, as expected.

## Advantages, conclusions and what remains to do ...

The JPQL NamedQuery are now:
* neither lost inside a method;
* nor badly placed on the declaration of a persistent entity;
* nor without any direct link inside an `orm.xml` file.

We gained:
* in decoupling,
* in autocompletion,
* in re-use,
* in maintenance (the NamedQuery are centralized).

To improve the system, it remains to take into account the `QueryHints` and `LockMode`: this could be coded at the enum level.

We could also make the enum carry the "working" business class and create a utility
class to automatically create "RegistrableQuery" without having to do it
ourselves. I preferred this approach so as not to turn upside down all the NamedQuery instantiation practices possibly already in place.

Finally, the registration could be done automatically at startup with
a dedicated singleton. For example:
* an EJB Singleton annotated with `@Singleton` and `@Startup` 
* or a CDI Bean annotated with `@ApplicationScoped` with an observer on `ApplicationScoped.class`: <https://rmannibucau.wordpress.com/2015/03/10/cdi-and-startup/>

**Finally, this will let me move on to a new post about "Spring Data JPA" versus "CDI DeltaSpike Data Module", to see that in the end we can almost get rid of the old-fashioned `@NamedQuery` definition with these two libraries! Great Scott!**

As they say in *Hill Valley* ...

![To Be Continued](/images/tobecontinued.png)


*Feel free to make remarks or ask questions in the comments, in order to improve the clarity of what is presented, or even to improve and/or simplify the whole thing.* 

**You can find the complete source code of this project on my [GitHub](https://github.com/fxrobin/articles) account.**


