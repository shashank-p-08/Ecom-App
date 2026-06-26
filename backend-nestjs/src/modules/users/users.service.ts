import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as bcrypt from "bcrypt";
import { Repository } from "typeorm";
import { RegisterDto } from "../auth/dto/auth.dto";
import { UpdateProfileDto } from "./dto/update-profile.dto";
import { User } from "./entities/user.entity";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  private cleanUser(user: User) {
    const { password, googleId, ...safeUser } = user as any;
    return safeUser;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async getPublicProfile(id: number) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }
    return this.cleanUser(user);
  }

  async create(createUserDto: RegisterDto & { googleId?: string }) {
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new ConflictException("Email already exists");
    }

    const user = this.userRepository.create(createUserDto as Partial<User>);
    const saved = await this.userRepository.save(user);
    return this.cleanUser(saved);
  }

  async updateProfile(id: number, updateProfileDto: UpdateProfileDto) {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException("User not found");
    }

    if (updateProfileDto.email && updateProfileDto.email !== user.email) {
      const existing = await this.findByEmail(updateProfileDto.email);
      if (existing && existing.id !== user.id) {
        throw new ConflictException("Email is already in use");
      }
    }

    if (updateProfileDto.password) {
      updateProfileDto.password = await bcrypt.hash(
        updateProfileDto.password,
        10,
      );
    }

    Object.assign(user, updateProfileDto);
    const saved = await this.userRepository.save(user);
    return this.cleanUser(saved);
  }
}
