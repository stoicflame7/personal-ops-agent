# DBMS Notes

## Indexing
An index is a data structure, usually a B-tree, that speeds up reads on a column. It makes SELECT queries faster but slows down INSERT and UPDATE, because the index must be updated too.

## Normalization
Normalization removes data duplication. 1NF means atomic values, 2NF removes partial dependencies, 3NF removes transitive dependencies.

## Transactions
A transaction follows ACID: Atomicity, Consistency, Isolation, Durability. If any step fails, the whole transaction is rolled back.