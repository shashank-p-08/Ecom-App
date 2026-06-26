import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { AddressesService } from "./addresses.service";
import { CreateAddressDto } from "./dto/create-address.dto";
import { UpdateAddressDto } from "./dto/update-address.dto";

@Controller("addresses")
@UseGuards(JwtAuthGuard)
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Get()
  getAddresses(@CurrentUser() user: any) {
    return this.addressesService.getAddresses(user);
  }

  @Post()
  addAddress(@CurrentUser() user: any, @Body() dto: CreateAddressDto) {
    return this.addressesService.createAddress(user, dto);
  }

  @Put(":id")
  updateAddress(
    @CurrentUser() user: any,
    @Param("id") id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressesService.updateAddress(user, Number(id), dto);
  }

  @Delete(":id")
  removeAddress(@CurrentUser() user: any, @Param("id") id: string) {
    return this.addressesService.removeAddress(user, Number(id));
  }
}
