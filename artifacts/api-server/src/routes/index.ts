import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import ordersRouter from "./orders";
import offersRouter from "./offers";
import settingsRouter from "./settings";
import categoriesRouter from "./categories";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/offers", offersRouter);
router.use("/settings", settingsRouter);
router.use("/categories", categoriesRouter);

export default router;
