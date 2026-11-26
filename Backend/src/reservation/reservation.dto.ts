import { IsString, IsOptional, IsEmail, IsIn, IsObject, MinLength, ValidateIf, IsArray, ArrayNotEmpty } from 'class-validator';
import { reservationServiceIds } from './reservation.catalog';

export class CreateReservationDto {
  @IsString()
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères' })
  nom: string;

  @IsString()
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères' })
  prenom: string;

  @IsString()
  @MinLength(8, { message: 'Le numéro de téléphone est invalide' })
  telephone: string;

  @ValidateIf((value) => value.lieuIntervention === 'sur-place')
  @IsString({ message: 'La localisation doit être une chaîne de caractères' })
  @MinLength(3, { message: 'La localisation est obligatoire pour une intervention sur place' })
  localisation?: string;

  @IsArray({ message: 'Sélectionnez au moins un service' })
  @ArrayNotEmpty({ message: 'Sélectionnez au moins un service' })
  @IsString({ each: true })
  @IsIn(reservationServiceIds, { each: true, message: 'Le service sélectionné est invalide' })
  typeService: string[];

  @IsIn(['sur-place', 'nos-locaux'], { message: 'Le lieu d’intervention est invalide' })
  lieuIntervention: 'sur-place' | 'nos-locaux';

  @IsString()
  @MinLength(3, { message: 'Le délai souhaité est requis' })
  delaiSouhaite: string;

  @IsObject({ message: 'Les détails du service doivent être fournis sous forme d’objet' })
  serviceDetails: Record<string, any>;

  @IsOptional()
  @IsString()
  duree?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Adresse email invalide' })
  email?: string;
}

export class UpdateReservationDto {
  @IsOptional()
  @IsString()
  nom?: string;

  @IsOptional()
  @IsString()
  prenom?: string;

  @IsOptional()
  @IsString()
  telephone?: string;

  @IsOptional()
  @IsString()
  localisation?: string;

  @IsOptional()
  @IsArray({ message: 'Sélectionnez au moins un service' })
  @IsString({ each: true })
  @IsIn(reservationServiceIds, { each: true, message: 'Le service sélectionné est invalide' })
  typeService?: string[];

  @IsOptional()
  @IsIn(['sur-place', 'nos-locaux'], { message: 'Le lieu d’intervention est invalide' })
  lieuIntervention?: 'sur-place' | 'nos-locaux';

  @IsOptional()
  @IsString()
  delaiSouhaite?: string;

  @IsOptional()
  @IsObject({ message: 'Les détails du service doivent être fournis sous forme d’objet' })
  serviceDetails?: Record<string, any>;

  @IsOptional()
  @IsString()
  duree?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Adresse email invalide' })
  email?: string;
}