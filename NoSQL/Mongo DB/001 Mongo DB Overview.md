# Database
- Container for Collections
- Each DB has its own set of files on disk
- A single server can have multiple DBs

# Collections
- Group of documents
- Equivalent to a table in SQL
- Existing in one database
- No Schema (Blueprint)
- Documents in a collection can have different fields
- All documents in a collection are of a similar or related purpose

# Documents
- Key-value pair
- dynamic schema
	- Common fields can have different data types
- ![[Pasted image 20261202194557.png]]

# Sample document (Example)

```javascript
{
    _id: ObjectId(7 df78ad8902c)
    title: 'MongoDB Overview',
    description: 'MongoDB is a NoSQL database',
    by: 'tutorials point',
    url: 'http://www.tutorialspoint.com',
    tags: ['mongodb', 'database', 'NoSQL'],
    likes: 100,
    comments: [{
            user: 'user1',
            message: 'My first comment',
            dateCreated: new Date(2011, 1, 20, 2, 15),
            like: 0
        },
        {
            user: 'user2',
            message: 'My second comments',
            dateCreated: new Date(2011, 1, 25, 7, 45),
            like: 5
        }
    ]
}
```
- Here __ id is a 12-byte hexadecimal number which assures uniqueness of every document
	- First 4 = current timestamp
	- Next 3 = machine Id
	- Next 2 = process id
	- Last 3 = incremental value

# Advantage
- Schema-less
- Structure of single object is clear
- No complex join
- Deep query-ability
- Ease to scale
- Conversion of application object to DB object not needed
- Uses internal memory for storing the working set

# Why to use
- JSON style document
- Can be indexed on any attribute
- Replication and high availability
- Auto-sharding
- Rich-query
- Fast in-place update

# Where to use
- Big data
- Content management and Delivery
- User data management
- Data hub

