import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Category } from "./entities/category.entity";

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async getCategories(): Promise<string[]> {
    const categories = await this.categoryRepository.find({
      order: { name: "ASC" },
    });
    return ["All", ...categories.map((category) => category.name)];
  }
}
