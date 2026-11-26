import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { reservationServices } from './reservation.catalog';

@Injectable()
export class ReservationService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
  ) {}

  private validateServiceDetails(typeServices: string[], details: Record<string, any>) {
    if (!Array.isArray(typeServices) || typeServices.length === 0) {
      throw new BadRequestException('Sélectionnez au moins un service');
    }

    for (const typeService of typeServices) {
      const service = reservationServices.find((item) => item.id === typeService);
      if (!service) throw new BadRequestException('Le service sélectionné est invalide');
      const serviceDetails = details?.[typeService] || {};

      for (const field of service.fields) {
        if (!field.required) continue;
        const value = serviceDetails[field.key];
        if (field.type === 'number') {
          const numberValue = Number(value);
          if (!Number.isFinite(numberValue) || numberValue < (field.min ?? 1) || (field.max !== undefined && numberValue > field.max)) {
            throw new BadRequestException(`${service.label} — ${field.label} est invalide`);
          }
        } else if (typeof value !== 'string' || !value.trim()) {
          throw new BadRequestException(`${service.label} — ${field.label} est requis`);
        } else if (field.options && !field.options.some((option) => option.value === value)) {
          throw new BadRequestException(`${service.label} — ${field.label} contient une valeur invalide`);
        }
      }
    }
  }

  async create(data: any) {
    this.validateServiceDetails(data.typeService, data.serviceDetails);
    if (data.lieuIntervention === 'sur-place' && (!data.localisation || data.localisation.trim().length < 3)) {
      throw new BadRequestException('La localisation est obligatoire pour une intervention sur place');
    }
    if (!data.duree) data.duree = 'À définir';
    if (Array.isArray(data.typeService)) {
      data.typeService = JSON.stringify(data.typeService);
    }
    if (data.serviceDetails && typeof data.serviceDetails === 'object') {
      data.serviceDetails = JSON.stringify(data.serviceDetails);
    }
    const created = await this.prisma.reservation.create({ data });

    // Send notification email in background (fire and forget - non-bloquant)
    this.mailService.sendReservationNotification(created).catch(e => {
      console.error('[RESERVATION EMAIL] Erreur lors de l\'envoi de la notification admin:', e);
    });

    return created;
  }

  async findAll(params?: { limit?: number; offset?: number }) {
    const limit = params?.limit ?? 20;
    const offset = params?.offset ?? 0;
    const reservations = await this.prisma.reservation.findMany({
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    });
    return reservations.map(r => ({
      ...r,
      typeService: (() => {
        try { return JSON.parse((r as any).typeService); } catch { return (r as any).typeService; }
      })(),
      serviceDetails: (r as any).serviceDetails ? JSON.parse((r as any).serviceDetails) : null,
    }));
  }

  async findOne(id: string) {
    try {
      const r = await this.prisma.reservation.findUnique({ where: { id } });
      if (!r) return null;
      return {
        ...r,
        typeService: (() => {
          try { return JSON.parse((r as any).typeService); } catch { return (r as any).typeService; }
        })(),
        serviceDetails: (r as any).serviceDetails ? JSON.parse((r as any).serviceDetails) : null,
      };
    } catch (err) {
      console.error('Failed to fetch reservation', err);
      throw new InternalServerErrorException('Erreur serveur lors de la récupération de la réservation');
    }
  }

  async update(id: string, data: any) {
    try {
      if (data.typeService && data.serviceDetails) {
        this.validateServiceDetails(data.typeService, data.serviceDetails);
      }
      if (Array.isArray(data.typeService)) {
        data.typeService = JSON.stringify(data.typeService);
      }
      if (data.serviceDetails && typeof data.serviceDetails === 'object') {
        data.serviceDetails = JSON.stringify(data.serviceDetails);
      }
      return await this.prisma.reservation.update({ where: { id }, data });
    } catch (err) {
      if (err instanceof BadRequestException) throw err;
      console.error('Failed to update reservation', err);
      throw new InternalServerErrorException('Erreur serveur lors de la mise à jour de la réservation');
    }
  }

  async remove(id: string) {
    try {
      return await this.prisma.reservation.delete({ where: { id } });
    } catch (err) {
      console.error('Failed to delete reservation', err);
      throw new InternalServerErrorException('Erreur serveur lors de la suppression de la réservation');
    }
  }
}