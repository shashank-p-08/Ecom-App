import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CreateReturnDto } from "./dto/create-return.dto";
import { ReturnsService } from "./returns.service";

@Controller("returns")
@UseGuards(JwtAuthGuard)
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Get()
  getReturns(@CurrentUser() user: any) {
    return this.returnsService.getReturns(user);
  }

  @Post()
  requestReturn(@CurrentUser() user: any, @Body() dto: CreateReturnDto) {
    return this.returnsService.requestReturn(user, dto);
  }
}
