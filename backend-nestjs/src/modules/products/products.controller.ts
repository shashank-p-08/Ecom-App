import { Controller, Get, Param, Query } from "@nestjs/common";
import { ProductsService } from "./products.service";

@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  getAll(
    @Query("page") page: string = "1",
    @Query("limit") limit: string = "20",
  ) {
    return this.productsService.findAll(Number(page), Number(limit));
  }

  @Get("category/:category")
  getByCategory(
    @Param("category") category: string,
    @Query("page") page: string = "1",
    @Query("limit") limit: string = "20",
  ) {
    return this.productsService.findByCategory(
      category,
      Number(page),
      Number(limit),
    );
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.productsService.findById(Number(id));
  }
}
