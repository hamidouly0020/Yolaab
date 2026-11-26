import { Controller, Get, Post, Body, Param, Put, Delete, InternalServerErrorException, Query, ValidationPipe, UsePipes } from '@nestjs/common';
import { ReservationService } from './reservation.service';
import { CreateReservationDto, UpdateReservationDto } from './reservation.dto';
import { reservationServices } from './reservation.catalog';

@Controller('reservations')
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
export class ReservationController {
  constructor(private readonly service: ReservationService) {}

  @Get('services')
  getServices() {
    return reservationServices;
  }

  @Post()
  create(@Body() data: CreateReservationDto) {
    return this.service.create(data);
  }

  @Get()
  async findAll(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    try {
      const l = limit ? parseInt(limit, 10) : undefined;
      const o = offset ? parseInt(offset, 10) : undefined;
      return await this.service.findAll({ limit: l, offset: o });
    } catch (err) {
      console.error('Error fetching reservations', err);
      throw new InternalServerErrorException('Erreur serveur lors du chargement des réservations');
    }
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateReservationDto) {
    return this.service.update(id, data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
