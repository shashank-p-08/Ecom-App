import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Category } from "../categories/entities/category.entity";
import { Product } from "./entities/product.entity";

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  private mapProduct(product: Product) {
    return {
      ...product,
      category: product.categoryRelation?.name ?? null,
    };
  }

  async findAll(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await this.productRepository.findAndCount({
      relations: ["categoryRelation"],
      skip,
      take: limit,
      order: { id: "ASC" },
    });

    return {
      data: items.map((product) => this.mapProduct(product)),
      total,
      page,
      limit,
    };
  }

  async findById(id: number) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ["categoryRelation"],
    });
    if (!product) {
      throw new NotFoundException("Product not found");
    }
    return this.mapProduct(product);
  }

  async findByCategory(category: string, page: number = 1, limit: number = 20) {
    if (category === "All") {
      return this.findAll(page, limit);
    }

    const skip = (page - 1) * limit;
    const [items, total] = await this.productRepository
      .createQueryBuilder("product")
      .leftJoinAndSelect("product.categoryRelation", "categoryRelation")
      .where("categoryRelation.name = :category", { category })
      .skip(skip)
      .take(limit)
      .orderBy("product.id", "ASC")
      .getManyAndCount();

    return {
      data: items.map((product) => this.mapProduct(product)),
      total,
      page,
      limit,
    };
  }

  async getCategories(): Promise<string[]> {
    const categories = await this.categoryRepository.find({
      order: { name: "ASC" },
    });
    return ["All", ...categories.map((category) => category.name)];
  }
}
