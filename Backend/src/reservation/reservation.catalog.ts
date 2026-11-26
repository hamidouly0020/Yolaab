export type ReservationField = {
  key: string;
  label: string;
  type: 'number' | 'text' | 'textarea' | 'select';
  required?: boolean;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
};

export type ReservationService = {
  id: string;
  label: string;
  fields: ReservationField[];
};

export const reservationServices: ReservationService[] = [
  {
    id: 'canapes',
    label: 'Nettoyage de canapés',
    fields: [
      { key: 'nombreCanapes', label: 'Nombre de canapés', type: 'number', required: true, min: 1, max: 20 },
      { key: 'descriptionService', label: 'Précisions sur les canapés', type: 'textarea', required: true },
    ],
  },
  {
    id: 'tapis',
    label: 'Nettoyage de tapis',
    fields: [
      { key: 'nombreTapis', label: 'Nombre de tapis', type: 'number', required: true, min: 1, max: 50 },
      { key: 'descriptionService', label: 'Précisions sur les tapis', type: 'textarea', required: true },
    ],
  },
  {
    id: 'fin-de-chantier',
    label: 'Fin de chantier',
    fields: [
      { key: 'typeBien', label: 'Type de bien', type: 'select', required: true, options: [
        { value: 'appartement', label: 'Appartement' },
        { value: 'villa', label: 'Villa' },
        { value: 'bureau', label: 'Bureau' },
        { value: 'commerce', label: 'Commerce' },
        { value: 'autre', label: 'Autre' },
      ] },
      { key: 'etatDescription', label: 'État / description du bien', type: 'textarea', required: true },
    ],
  },
  {
    id: 'entretien-bureaux',
    label: 'Entretien de bureau',
    fields: [
      { key: 'surface', label: 'Surface du bureau (m²)', type: 'number', required: true, min: 1, max: 10000 },
      { key: 'nombrePieces', label: 'Nombre de bureaux / pièces', type: 'number', required: true, min: 1, max: 200 },
    ],
  },
  {
    id: 'nettoyage-automobile',
    label: 'Nettoyage automobile',
    fields: [
      { key: 'typeVehicule', label: 'Type de véhicule', type: 'select', required: true, options: [
        { value: 'citadine', label: 'Citadine' },
        { value: 'berline', label: 'Berline' },
        { value: 'suv', label: 'SUV' },
        { value: 'monospace', label: 'Monospace' },
        { value: 'autre', label: 'Autre' },
      ] },
      { key: 'descriptionService', label: 'Précisions sur le véhicule', type: 'textarea', required: true },
    ],
  },
];

export const reservationServiceIds = reservationServices.map((service) => service.id);
