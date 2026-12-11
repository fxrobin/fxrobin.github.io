---
layout: post
title: "Discovering Deltaspike Data Module"
subtitle: "with CDI 2.0, Weld 3, JUnit 5, JPA 2.2, EclipseLink 2.7, H2 and Lombok"
logo: deltaspike.png
category: articles
tags: [Java, CDI, JUnit, JPA, Lombok]
lang: en
ref: cdi-deltaspike-junit5
permalink: /en/cdi-deltaspike-junit5/
---

<div class="intro" markdown='1'>
This article will let you discover `Deltaspike Data Module`, an alternative to `Spring Data` in the `CDI` world, and in our case in `CDI 2.0`.

This hook speaks for itself to those who know `Spring Data`, but maybe not to the others: **Deltaspike Data** gives you, very simply, a `CRUD` feature (Create, Read, Update, Delete) on JPA entities and much more, saving you a huge amount of development time and potential bugs!
</div>
<!--excerpt-->

## TL;DR

![Too Long, Did not read](/images/tldr.jpg)
> Too long; did not read

For the most hurried ones, everything is on my dedicated GitHub repository, ready to clone:

<https://github.com/fxrobin/cdi-deltaspike-demo>

And here is the pom.xml file:

<https://github.com/fxrobin/cdi-deltaspike-demo/blob/master/pom.xml>

## CDI and Deltaspike in short

CDI is a specification for dependency injection, a programming paradigm made famous by Spring IoC.

> This article does not intend to compare the two solutions. I invite you to visit this site for that: <http://blog.sedona.fr/2015/07/spring-vs-cdi/>

First of all, CDI is not an implementation. It is a specification, historically created for Java EE 6, and which is now standalone. The *spec lead* is [Antoine Sabot-Durand](https://www.linkedin.com/in/antoinesabotdurand) (*cocorico*!). Several implementations are currently on the market:

* JBoss Weld (reference implementation)
* OpenWebBeans (Apache)

CDI offers everything needed to set up decoupling, mainly by means of annotations. Besides, CDI is extensible. If I dared a parallel, Deltaspike is to CDI what PrimeFaces and Omnifaces are to JSF: libraries you cannot live without once you have tasted them.

So Deltaspike comes as a complement to CDI and offers new features through various modules for existing specifications:

* Core: base API and utility classes
* Bean Validation: integration of CDI and Bean Validation
* Container Control: lets you start and stop a CDI context
* **Data**: to speed up JPA development
* JPA: brings a transactional context and scope
* JSF: fine integration of JSF and CDI (multi-window, extended scopes, message handling)
* Partial-Bean: to quickly implement interfaces and abstract classes in a generic way
* Scheduler: to run recurring tasks (integration with Quartz 2 by default)
* Security: method interceptor for security checks (credentials)
* Servlet: deep integration of CDI and Servlets, especially for Events propagation (asynchronous)
* Test-Control: to easily write unit tests in a CDI environment.

The goal of this article is to focus on **Deltaspike Data Module** and its simple setup with CDI 2.0 inside JUnit 5 unit tests.

## Deltaspike Data Module @Repository

Thanks to Deltaspike Data Module, you can *code* a CRUD service on a JPA entity very quickly.

```java
@Repository
public interface VideoRepository extends EntityRepository<VideoGame, Long>
{
   // nothing to code here
}
```

Then, by means of a CDI injection, you get an instance of a generated service (via ASM) which offers a lot of methods. You can invoke it like this in a unit test:

```java
@Inject
private VideoGameRepository repo;

@Test
void test()
{
	VideoGame videoGame = VideoGameFactory.newInstance();
	videoGame.setName("XENON");
	repo.save(videoGame); // saving thanks to the DeltaSpike repo.
	Assert.assertNotNull(videoGame.getVersion());
	Assert.assertTrue(videoGame.getVersion() > 0);
	log.info("Video Game : {}", videoGame);
}
```

With a simple interface that extends `EntityRepository <E,K>`, you nevertheless get a lot of features:

* save
* saveAndFlush
* saveAndFlushAndRefresh
* attachAndRemove
* flush
* getPrimaryKey
* refresh
* remove
* removeAndFlush
* findAll
* findBy
* findByLike
* count
* countLike

I won't detail each of them, the JavaDoc is very well done on this subject (<https://deltaspike.apache.org/javadoc/1.8.0/org/apache/deltaspike/data/api/EntityRepository.html>), all the more since, by naming conventions, everything is extensible. The proof with these simple method signature declarations:

```java
@Repository
public interface VideoRepository extends EntityRepository<VideoGame, Long>
{
   // returns the list of video games whose name is strictly equal
   List <VideoGame> findByName(String name);
   
   // returns the list of video games whose name is similar (like)
   List <VideoGame> findByNameLike(String name);
}
```

There is nothing more to code: thanks to the method naming and the reuse of a JPA attribute name, the query will be generated correctly.

## Setting it up in Java SE for unit tests

As much as adding Deltaspike to a Java EE project (6, 7 or 8) is really simple and quick, setting everything up for unit tests can turn out to be a bit tedious, because you have to depend on the following elements:

* JUnit 5
* CDI 2.0
* Weld 3
* JPA 2.2
* EclipseLink 2.7 (or Hibernate)
* H2 (or any other embedded database)

Overall it looks simple, but there is plenty of room to trip over the carpet at each step.

![NoMock](/images/nomock.png)

> Just to troll a little, I am rather a supporter of the [NoMock movement launched by A. Goncalves in 2012](https://twitter.com/nomockmov), and also of the [thoughts of Robert C. Martin on the subject](http://blog.cleancoder.com/uncle-bob/2017/05/05/TestDefinitions.html).

## MAVEN project configuration

### Basic project configuration

Let's start with the classic part of the `pom.xml`: Java 8 configuration, UTF-8 and various versions.

```xml
<properties>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <maven.compiler.target>1.8</maven.compiler.target>
    <maven.compiler.source>1.8</maven.compiler.source>
    <deltaspike.version>1.8.2</deltaspike.version>
    <weld.version>3.0.4.Final</weld.version>
</properties>
```

### Deltaspike global configuration

In the `<DependencyManagement>` part, you must add this:

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.apache.deltaspike.distribution</groupId>
            <artifactId>distributions-bom</artifactId>
            <version>${deltaspike.version}</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

### Dependencies on the specifications

We need to depend on CDI 2.0, Java Transaction API 1.3 and JPA 2.2:

```xml
<dependency>
    <groupId>javax.enterprise</groupId>
    <artifactId>cdi-api</artifactId>
    <version>2.0</version>
    <scope>provided</scope>
</dependency>

<dependency>
    <groupId>javax.transaction</groupId>
    <artifactId>javax.transaction-api</artifactId>
    <version>1.3</version>
</dependency>

<dependency>
    <groupId>javax.persistence</groupId>
    <artifactId>javax.persistence-api</artifactId>
    <version>2.2</version>
</dependency>
```

### Dependencies on Deltaspike and Weld 3

```xml
<dependency>
    <groupId>org.apache.deltaspike.core</groupId>
    <artifactId>deltaspike-core-api</artifactId>
    <scope>compile</scope>
</dependency>

<dependency>
    <groupId>org.apache.deltaspike.core</groupId>
    <artifactId>deltaspike-core-impl</artifactId>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.apache.deltaspike.cdictrl</groupId>
    <artifactId>deltaspike-cdictrl-api</artifactId>
    <scope>compile</scope>
</dependency>

<dependency>
    <groupId>org.jboss.weld.se</groupId>
    <artifactId>weld-se-shaded</artifactId>
    <version>${weld.version}</version>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.apache.deltaspike.cdictrl</groupId>
    <artifactId>deltaspike-cdictrl-weld</artifactId>
    <scope>runtime</scope>
</dependency>
```

### Dependencies on Deltaspike Data Module

Here it is, the module we are interested in, which contains all the services we want to use:

```xml
<dependency>
    <groupId>org.apache.deltaspike.modules</groupId>
    <artifactId>deltaspike-data-module-api</artifactId>
    <version>${deltaspike.version}</version>
    <scope>compile</scope>
</dependency>

<dependency>
    <groupId>org.apache.deltaspike.modules</groupId>
    <artifactId>deltaspike-data-module-impl</artifactId>
    <version>${deltaspike.version}</version>
    <scope>runtime</scope>
</dependency>
```

### Dependencies on EclipseLink 2.7 and H2

EclipseLink will be the JPA 2.2 persistence engine.

The database will be embedded, thanks to H2, and will keep the data exclusively in memory for the unit tests.

```xml
<dependency>
    <groupId>org.eclipse.persistence</groupId>
    <artifactId>org.eclipse.persistence.jpa</artifactId>
    <version>2.7.1</version>
</dependency>

<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <version>1.4.197</version>
    <scope>runtime</scope>
</dependency>
```

### Dependencies on JUnit 5

A nice set of dependencies for the JUnit 5 configuration:

```xml
<dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter-api</artifactId>
    <version>5.1.0</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.junit.jupiter</groupId>
    <artifactId>junit-jupiter-engine</artifactId>
    <version>5.1.0</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.junit.vintage</groupId>
    <artifactId>junit-vintage-engine</artifactId>
    <version>5.1.0</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.junit.platform</groupId>
    <artifactId>junit-platform-launcher</artifactId>
    <version>1.1.0</version>
    <scope>test</scope>
</dependency>

<dependency>
    <groupId>org.junit.platform</groupId>
    <artifactId>junit-platform-runner</artifactId>
    <version>1.1.0</version>
    <scope>test</scope>
</dependency>
```

### JUnit 5 and Weld 3 integration

To make JUnit 5 unit tests and Weld 3 work together, you need this dependency:

```xml
<dependency>
    <groupId>org.jboss.weld</groupId>
    <artifactId>weld-junit5</artifactId>
    <version>1.2.2.Final</version>
    <scope>test</scope>
</dependency>
```

### maven-surefire-plugin and JUnit 5 configuration

```xml
<build>
    <plugins>
        <plugin>
            <artifactId>maven-surefire-plugin</artifactId>
            <version>2.19.1</version>
            <dependencies>
                <dependency>
                    <groupId>org.junit.platform</groupId>
                    <artifactId>junit-platform-surefire-provider</artifactId>
                    <version>1.0.3</version>
                </dependency>
                <dependency>
                    <groupId>org.junit.jupiter</groupId>
                    <artifactId>junit-jupiter-engine</artifactId>
                    <version>5.0.3</version>
                </dependency>
            </dependencies>
        </plugin>
    </plugins>
</build>
```

## Additional dependencies: Lombok and SLF4J

To avoid some *boilter-plate*, I will use Lombok, and SLF4J for the logs:

```xml
<dependency>
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <version>1.16.20</version>
</dependency>

<dependency>
    <groupId>org.slf4j</groupId>
    <artifactId>slf4j-api</artifactId>
    <version>1.7.25</version>
</dependency>

<dependency>
    <groupId>org.slf4j</groupId>
    <artifactId>slf4j-simple</artifactId>
    <version>1.7.25</version>
    <scope>test</scope>
</dependency>
```

## The demo project

### Project content

Here are all the files that make up the demo project:

```
main/java/fr/fxjavadevblog
          +-- VideoGame.java (JPA Entity)
          +-- VideoGameFactory.java
          +-- VideoGameRepository.java (interface)
          +-- InjectedUUID.java (annotation def.)
          +-- Producers.java (produces EntityManager and UUID has string)
    /resources/META-INF
          +-- beans.xml
          +-- persistence.xml

test/java/fr/fxjavadevblog
          +-- VideoGameReposityTest.java (JUnit 5)
    /resources/META-INF
          +-- beans.xml
          +-- persistence.
```

### JPA entity

So we need a JPA entity `VideoGame`.

> Well, of course! We are doing all this for her! The ungrateful one! She does not realize all the efforts we make for her!

```java
// lombok annotations
@NoArgsConstructor(access = AccessLevel.PROTECTED) // to avoid direct instanciation bypassing the factory.
@EqualsAndHashCode(of = "id")
@ToString(of = {"id","name"})

// CDI Annotation
@Dependent

// JPA Annotation
@Entity
public class VideoGame implements Serializable {

    @Id
    @Inject @InjectedUUID // ask CDI to inject an brand new UUID
    @Getter
    private String id;

    @Getter @Setter
    private String name;

    // this field will work as a flag to know if the entity has already been persisted
    @Version
    @Getter
    private Long version;
}
```

You can see a rather classic usage of Lombok. The primary keys will be generated on the application side, by a UUID producer, injected by CDI by means of the `@InjectedUUID` Qualifier and the `@Inject` annotation.

> This is the method I prefer to guarantee a stable `equals/hashCode`, as the Java Collections API expects, and to avoid surprises with `HashSet` for example.

### The VideoGame factory

To get a *valid* object, you must go through a factory. It will rely on CDI to get an instance, and also for the injection of its dependencies:

```java
public class VideoGameFactory
{
    /**
     * creates and brand new VideoGame instance with its own UUID as PK.
     *
     * @return instance of a VideoGame
     */
    public static VideoGame newInstance()
    {
        // ask CDI for the instance, injecting required dependencies.
        return CDI.current().select(VideoGame.class).get();
    }
}
```

### EntityManager and UUID producer (HexaString version)

DeltaSpike Data Module requires a CDI `Producer` of `EntityManager`. This is coded in the `Producers` class, along with the production of UUIDs as hexadecimal strings:

```java
@ApplicationScoped
public class Producers
{
    public static final String UNIT_NAME = "cdi-deltaspike-demo";

    /**
     * produces the instance of entity manager for the application and for DeltaSpike.
     */
    @Produces
    @SuppressWarnings("unused")
    private static EntityManager em = Persistence.createEntityManagerFactory(UNIT_NAME).createEntityManager();

    /**
     * produces randomly generated UUID for primary keys.
     *
     * @return UUID as a HEXA-STRING
     *
     */
    @Produces
    @InjectedUUID
    @SuppressWarnings("unused")
    public String produceUUIDAsString()
    {
        return UUID.randomUUID().toString();
    }
}
```

Here is the CDI Qualifier:

```java
@Qualifier
@Retention(RUNTIME)
@Target({METHOD, FIELD, PARAMETER, TYPE})
public @interface InjectedUUID
{
}
```

### Deltaspike @Repository (at last!)

In the end, it is the simplest thing to do, and yet the most powerful:

```java
@Repository
interface VideoGameRepository extends EntityRepository <VideoGame, String>
{
    // nothing to code here : automatic Repo generated by DeltaSpike
}
```

### beans.xml and persistence.xml configuration

A few configuration files to duplicate, both in the classic part and in the unit tests part.

`beans.xml` file:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://xmlns.jcp.org/xml/ns/javaee" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:schemaLocation="http://xmlns.jcp.org/xml/ns/javaee http://xmlns.jcp.org/xml/ns/javaee/beans_2_0.xsd"
       bean-discovery-mode="annotated" version="2.0">
</beans>
```

`persistence.xml` file:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<persistence version="2.2" xmlns="http://xmlns.jcp.org/xml/ns/persistence"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xsi:schemaLocation="http://xmlns.jcp.org/xml/ns/persistence
                                 http://xmlns.jcp.org/xml/ns/persistence/persistence_2_2.xsd">
    <persistence-unit name="cdi-deltaspike-demo" transaction-type="RESOURCE_LOCAL">

        <class>fr.fxjavadevblog.VideoGame</class>

        <properties>
            <property name="javax.persistence.jdbc.url" value="jdbc:h2:mem:test"/>
            <property name="javax.persistence.jdbc.driver" value="org.h2.Driver"/>
            <property name="javax.persistence.schema-generation.database.action" value="create"/>
        </properties>

    </persistence-unit>
</persistence>
```

### The JUnit 5 unit test

And finally the unit test itself:

```java
@Slf4j
@EnableWeld
class VideoGameRepositoryTest
{
    @WeldSetup // This is needed to discover Producers and Deltaspike Repository functionality
    private WeldInitiator weld = WeldInitiator.performDefaultDiscovery();

    @Inject
    private VideoGameRepository repo;

    @Test
    void test()
    {
        VideoGame videoGame = VideoGameFactory.newInstance();
        videoGame.setName("XENON");
        repo.save(videoGame);
        // testing if the ID field had been generated by the JPA Provider.
        Assert.assertNotNull(videoGame.getVersion());
        Assert.assertTrue(videoGame.getVersion() > 0);
        log.info("Video Game : {}", videoGame);
    }
}
```

Thanks to `@EnableWeld`, the unit test runs inside an existing CDI context. The context is initialized by `WeldInitiator.performDefaultDiscovery()`, because nothing is discovered by default in this Weld execution mode.

## Running the unit test

Here is what you get after a `mvn test`

```bash
juin 20, 2018 4:29:48 PM org.jboss.weld.bootstrap.WeldStartup <clinit>
INFO: WELD-000900: 3.0.4 (Final)
juin 20, 2018 4:29:48 PM org.apache.deltaspike.core.impl.config.EnvironmentPropertyConfigSourceProvider <init>
INFOS: Custom config found by DeltaSpike. Name: 'META-INF/apache-deltaspike.properties', URL: 'jar:file:/home/robin/.m2/repository/org/apache/deltaspike/modules/deltaspike-jpa-module-impl/1.8.2/deltaspike-jpa-module-impl-1.8.2.jar!/META-INF/apache-deltaspike.properties'

... [cut because too long] ...

INFO: WELD-ENV-002003: Weld SE container 1dd47bb7-6243-4eb4-b447-8d8aa8d3a3d8 initialized
[EL Info]: 2018-06-20 16:29:50.164--ServerSession(1374217958)--EclipseLink, version: Eclipse Persistence Services - 2.7.1.v20171221-bd47e8f
[EL Info]: connection: 2018-06-20 16:29:50.362--ServerSession(1374217958)--/file:/home/robin/IdeaProjects/cdi-deltaspike-demo/target/test-classes/_cdi-deltaspike-demo login successful
[main] INFO fr.fxjavadevblog.VideoGameRepositoryTest - Video Game : VideoGame(id=4420686e-088b-494c-b59d-34d4465823c1, name=XENON)
juin 20, 2018 4:29:50 PM org.jboss.weld.environment.se.WeldContainer shutdown

INFO: WELD-ENV-002001: Weld SE container 1dd47bb7-6243-4eb4-b447-8d8aa8d3a3d8 shut down

Process finished with exit code 0
```

> "Rosco is happy!" &copy; The Dukes of Hazzard

## Conclusions

Deltaspike Data Module is really a "*must-have*" if you do Java EE (really Java EE, not *just* Spring) with CDI and JPA.

This solution is not restricted to Java EE and also works in Java SE, the proof with the unit test written above.

In a REST architecture with a Java EE back-end (JAX-RS + CDI + DeltaSpike), you become really fast and efficient!

> Now it's your turn, what are you waiting for to shift into a higher gear with **Deltaspike Data Module**?

## Links

Source code:

* Dedicated GitHub repo: <https://github.com/fxrobin/cdi-deltaspike-demo>
* Question asked on Stackoverflow and my answer: <https://stackoverflow.com/questions/50688919/test-deltaspike-repositories-cannot-inject-entitymanager>

Documentation:

* CDI 2.0: <http://cdi-spec.org/>
* Weld: <http://weld.cdi-spec.org/>
* OpenWebBeans: <http://openwebbeans.apache.org/>
* DeltaSpike: <https://deltaspike.apache.org/>
* DeltaSpike Data: <https://deltaspike.apache.org/documentation/data.html>

> Once again, I managed to slip [Lombok](/Lombok-Yes-But/) into an article ...
