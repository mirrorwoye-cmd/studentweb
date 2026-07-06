import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import adminRouter from "./admin";
import lecturerRouter from "./lecturer";
import studentRouter from "./student";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/admin", adminRouter);
router.use("/lecturer", lecturerRouter);
router.use("/student", studentRouter);

export default router;
