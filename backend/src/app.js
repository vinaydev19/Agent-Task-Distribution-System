import express from "express"
import core from "cors"
import cookieParser from "cookie-parser"
import { errorHandler } from "./middlewares/errorHandler.middleware.js"


const app = express()


app.use(core({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
app.use(express.urlencoded({ limit: "16kb", extended: true }))
app.use(cookieParser())
app.use(express.json())
app.use(express.static("public"))


// import routes
import userRouter from "./routes/user.route.js"
import agentRouter from "./routes/agent.route.js"
import listRouter from "./routes/list.route.js"


// use router
app.use("/api/v1/users", userRouter)
app.use("/api/v1/agent", agentRouter)
app.use("/api/v1/list", listRouter)


// error handler
app.use(errorHandler)


export { app }