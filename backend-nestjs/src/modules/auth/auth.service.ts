import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { User } from "../users/entities/user.entity";
import { UsersService } from "../users/users.service";
import { GoogleAuthDto, RegisterDto } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return null;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return null;
    }

    return user;
  }

  async login(user: User) {
    const payload = { sub: user.id, email: user.email };
    return {
      access_token: this.jwtService.sign(payload),
      user: this.cleanUser(user),
      token: this.jwtService.sign(payload),
    };
  }

  async register(registerDto: RegisterDto) {
    const existing = await this.usersService.findByEmail(registerDto.email);
    if (existing) {
      throw new BadRequestException("Email is already registered");
    }

    const password = await bcrypt.hash(registerDto.password, 10);
    const created = await this.usersService.create({
      ...registerDto,
      password,
    });

    return this.login(created as any);
  }

  async googleAuth(googleDto: GoogleAuthDto) {
    const existing = await this.usersService.findByEmail(googleDto.email);
    if (existing) {
      return this.login(existing);
    }

    const password = await bcrypt.hash(googleDto.googleId, 10);
    const created = await this.usersService.create({
      ...googleDto,
      password,
      googleId: googleDto.googleId,
    });

    return this.login(created);
  }

  private cleanUser(user: User) {
    const { password, googleId, ...safeUser } = user as any;
    return safeUser;
  }
}
