
import express, { response } from "express"
import pg from "pg"
import bodyParser from "body-parser"
import axios from "axios"
import env from "dotenv"

env.config();
const db = new pg.Client({
    user: process.env.P_NAME,
    host: "localhost",
    database: process.env.D_NAME,
    password: process.env.SEC_PASS,
    port: process.env.PORT_NUM
})
db.connect();

const app = express()
const port = 3000;
app.use(express.static("public"));
app.set("view engine", "ejs")
app.use(bodyParser.urlencoded({ extended: true }))





app.get("/", async (req, res) => {
    try {
        const API_URL = "https://www.googleapis.com/books/v1/volumes?q=Richdadpoordad"
        const result = await axios.get(API_URL)
        res.render("index.ejs", {
            title: result.data.items[0].volumeInfo.title,
            cover: result.data.items[0].volumeInfo.imageLinks?.thumbnail || "https://via.placeholder.com/150",
            description: result.data.items[0].volumeInfo.description || "No summary available",
            author: result.data.items[0].volumeInfo.authors ? result.data.items[0].volumeInfo.authors[0] : "Unknown"
        })
    } catch (error) {
        console.log(error)
        res.status(400).send(error)
    }
})

app.post("/", async (req, res) => {
    const searchTxt = req.body.txt;

    // const dbResult = await db.query("SELECT * FROM books WHERE title ILIKE=$1", [`%${searchTxt}%`])

    // if (dbResult.rows.length > 0) {
    //     const book = dbResult.rows[0];
    //     return res.render("index.ejs", {
    //         title: book.title,
    //         cover: book.thumbnail,
    //         description: book.description,
    //         author: book.author
    //     })
    // }

    try {
        const API_URL = `https://www.googleapis.com/books/v1/volumes?q=${searchTxt}`
        const result = await axios.get(API_URL)
        //    console.log(result.data.volumeInfo.imageLinks.thumbnail)
        const book = result.data.items[0].volumeInfo


        // console.log(book)
        // console.log(book.imageLinks?.thumbnail)

        return res.render("index.ejs", {
            title: book.title,
            cover: book.imageLinks?.thumbnail || "https://via.placeholder.com/150",
            description: book.description,
            author: book.authors ? book.authors[0] : "unknown"
        })
        // console.log(searchTxt)
    }
    catch (error) {
        res.status(400).send(error)
    }
})

app.post("/add", async (req, res) => {
    // console.log(req.body)
    const title = req.body.title
    const author = req.body.author
    const cover = req.body.cover
    const description = req.body.description
    // console.log(req.body);

    const result = await db.query("INSERT INTO books (title , author , description , thumbnail) VALUES ($1 ,$2 ,$3 ,$4) RETURNING*", [title, author, description, cover]);
    console.log(result.rows)

    res.redirect("/")

})

app.get("/view", async (req, res) => {
    const result = await db.query("SELECT id, title ,thumbnail FROM books ")
    const bookList = result.rows
    res.render("viewbook.ejs", {
        bookItems: bookList
    })
})

app.post("/delete", async (req, res) => {
    const bookid = parseInt(req.body.id);
    console.log("Book id received ", bookid)
    await db.query("DELETE FROM books WHERE id=$1", [bookid])
    res.redirect("/view")

})


app.listen(port, () => {
    console.log("App is Listening on ", port)
})