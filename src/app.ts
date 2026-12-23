import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { userRoute } from "./modules/profiles/profile.route";
const app: Application = express();
const port = 3000;

app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }));

app.use("/api/v1/profiles", userRoute);
app.get("/", (req: Request, res: Response) => {
  //   res.send("Hello World!");
  res.status(200).json({
    success: true,
    message: "This is root route",
    author: "Abid",
  });
});

export default app;
