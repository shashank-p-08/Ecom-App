import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "../users/entities/user.entity";
import { CreateAddressDto } from "./dto/create-address.dto";
import { UpdateAddressDto } from "./dto/update-address.dto";
import { Address } from "./entities/address.entity";

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
  ) {}

  async getAddresses(user: User) {
    return this.addressRepository.find({ where: { user_id: user.id } });
  }

  async createAddress(user: User, dto: CreateAddressDto) {
    if (dto.is_default) {
      await this.addressRepository.update(
        { user_id: user.id, is_default: true },
        { is_default: false },
      );
    }
    const address = this.addressRepository.create({
      user_id: user.id,
      label: dto.label,
      address: dto.address,
      is_default: dto.is_default ?? false,
    });
    return this.addressRepository.save(address);
  }

  async updateAddress(user: User, id: number, dto: UpdateAddressDto) {
    const address = await this.addressRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!address) {
      throw new NotFoundException("Address not found");
    }

    if (dto.is_default) {
      await this.addressRepository.update(
        { user_id: user.id, is_default: true },
        { is_default: false },
      );
    }

    Object.assign(address, dto);
    return this.addressRepository.save(address);
  }

  async removeAddress(user: User, id: number) {
    const address = await this.addressRepository.findOne({
      where: { id, user_id: user.id },
    });
    if (!address) {
      throw new NotFoundException("Address not found");
    }
    await this.addressRepository.remove(address);
    return { success: true };
  }
}
