# Starting the shell in the CMD
![[Pasted image 20261204081854.png]]

# Dropping the existing database or collection


1. Listing all databases in the system
   ![[Pasted image 20261204082001.png]]
2. Using one of the DBs listed
   ![[Pasted image 20261204082057.png]]
3. Listing all collections in the DB
   ![[Pasted image 20261204082254.png]]
4. dropping one collection in the DB
   ![[Pasted image 20261204082408.png]]
5. Dropping all collections in the DB
   ![[Pasted image 20261204082506.png]]

# CRUD Operation
## Create Operation
1. Insert a single record
   ```JS
   db.<Collection_Name>.insertOne(...single_document...)
   ```
   ![[Pasted image 20261204082813.png]]
   
   ### Following points to consider:
   - As MongoDB is flexible with the schema, we can enter the following as well![[Pasted image 20261204083802.png]]
   - Here the ID is auto-incremented
     ![[Pasted image 20261204084318.png]]
   - We can have our own custom ID to the document![[Pasted image 20261204084556.png]]
   - If we try to insert the record with duplicate ID, we will get the error![[Pasted image 20261204084752.png]]


# Read Operation
1. Get all records
   Here find() returns the cursor 
   ![[Pasted image 20261204083000.png]]
   
   MongoDB convert the JSON to BSON![[Pasted image 20261204083520.png]]