# Neo4j and Neo4j Aura Study

## Overview

**Neo4j** is a *native graph database*, which means that it implements a true **graph** model all the way down to the storage level. Instead of using a "graph abstraction" on top of another technology, the data is stored in Neo4j in the same way you may whiteboard your ideas.

**Neo4j AuraDB** is a fully managed cloud service that allows you to start exploring Neo4j right from your browser. 

## Cypher

Official documentation [here](https://neo4j.com/docs/getting-started/cypher/).

Cypher is Neo4j’s declarative query language.

Neo4j’s graph model is composed of nodes and relationships, which may also have assigned properties. 

![Cypher Intro](assets/neo4j-intro.svg)

In Cypher we model this like follows:

```
(:Sally)-[:LIKES]->(:Graphs)
(:Sally)-[:IS_FRIENDS_WITH]->(:John)
(:Sally)-[:WORKS_FOR]->(:Neo4j)
```

### Nodes

In a property graph model, the main components are nodes and relationships. Nodes are often used to represent nouns or objects in your data model. In the previous example, `Sally`, `John`, `Graphs`, and `Neo4j` are nodes.

#### Node labels

Nodes can be grouped together through a **label**.

They work like tags and allow you to specify certain types of entities to look for or to create.

In the example, both `Sally` and `John` can be grouped under a `Person` label, `Graphs` can receive a `Technology` label, and `Neo4j` can be labeled as `Company`:

![Node Labels](assets/neo4j-node-labels.svg)

**Note**: if you do not specify a label for Cypher to filter out non-matching node categories, the query will check all of the nodes in the database. This can affect performance in very large graphs.

#### Node variables

Though not mandatory, variables are particularly useful when querying a database, as they allow referencing specified nodes in subsequent clauses without writing their label in full.

<table>
  <tr>
    <th>Withour variable</th>
    <th>With variable</th>
  </tr>
  <tr>
    <td>
      <pre><code>
MATCH (:Person)
RETURN Person
      </code></pre>
    </td>
    <td>
      <pre><code>
MATCH (p:Person)
RETURN p
      </code></pre>
    </td>
  </tr>
</table>

**Note**: in the example without a variable, the node `Person` is preceded by a colon (`:`). This is how you prevent a type or label of becoming a variable.

### Relationships

In Cypher, relationships are represented as square brackets and an arrow connecting two nodes (e.g. `(Node1)-[]→(Node2)`).

**Note**: remember to always put a colon in front of a relationship type. If you happen to forget it, and write a query such as `(:Person)-[LIKES]→(:Technology)`,  `[LIKES]` will then represent a **relationship variable**, not a relationship type.

#### Relationship directions

Relationships **always** have a direction which is indicated by an arrow.

They can go from left to right:

```
(p:Person)-[:LIKES]->(t:Technology)
```

From right to left:

``` 
(p:Person)<-[:LIKES]-(t:Technology)
```

Or be undirected (where the direction is **not** specified):

```
MATCH (p:Person)-[:LIKES]-(t:Technology)
```

##### Undirected relationships

An undirected relationship does not mean that it doesn’t have a direction, but that **it can be traversed in either direction**. While you can’t **create** relationships without a direction, you can **query** them undirected (in the example, using the `MATCH` clause).

Using undirected relationships in queries is particularly useful when you don’t know the direction, since Cypher won’t return anything if you write a query with the wrong direction. Cypher will therefore retrieve **all** nodes connected by the specified relationship type, regardless of direction.

**Note**: because undirected relationships in queries are traversed twice (once for each direction), the same pattern will be returned twice. This may impact the performance of the query.

#### Relationship types

Relationship types categorize and add meaning to a relationship, similar to how labels group nodes together. It is considered best practice to use verbs or derivatives for the relationship type. The type describes how the nodes relate to each other. This way, Cypher is almost like natural language, where nodes are the subjects and objects (nouns), and the relationships (verbs) are the action words that relate them.

In the previous example, the relationship types are:

- `[:LIKES]`
- `[:IS_FRIENDS_WITH]`
- `[:WORKS_FOR]`

#### Relationship variables

Variables can be used for relationships in the same way as for nodes. Once you specify a variable, you can use it later in the query to reference the relationship.

Examle:

```
MATCH (p:Person)-[r:LIKES]->(t:Technology)
RETURN p,r,t
```

### Properties

Property values can be added both to nodes and relationships and be of a variety of data types.

Another way to organize the data in the previous example would be to add a **property**, `name`, and `Sally` and `John` as **property values** on `Person`-labeled nodes:

![Properties](assets/neo4j-properties.svg)

Properties are enclosed by curly brackets (`{}`), the key is followed by a colon, and the value is enclosed by single or double quotation marks.

### Patterns in Cypher

Graph pattern matching sits at the very core of Cypher. It is the mechanism used to navigate, describe, and extract data from a graph by applying a declarative pattern.

Let's consider this example:

```
(p:Person {name: "Sally"})-[r:LIKES]->(g:Technology {type: "Graphs"})
```

This bit of Cypher represents a **pattern**, but it is **not a query**. It only expresses that a `Person` node with *Sally* as its `name` property has a `LIKES` relationship to the `Technology` node with *Graphs* as its `type` property.

In order to **do** something with this pattern, such as adding it to or retrieving it from the graph, you need to **query** the database.

For example, you can add this information to the database using the `CREATE` clause:

```
CREATE (p:Person {name: "Sally"})-[r:LIKES]->(t:Technology {type: "Graphs"})
```

Once this data is written to the database, you can retrieve it with this pattern:

```
MATCH (p:Person {name: "Sally"})-[r:LIKES]->(t:Technology {type: "Graphs"})
RETURN p,r,t
```