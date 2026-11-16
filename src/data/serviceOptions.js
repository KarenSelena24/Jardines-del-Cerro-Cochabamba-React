const serviceOptions = {
  hospedaje: {
    peopleLabel: 'Cantidad de Huéspedes *',
    people: [
      '1 Persona (Individual)',
      '2 Personas (Pareja / Doble)',
      '3 Personas (Familiar Corta)',
      '4 Personas (Familiar Suite)',
      '5+ Personas (Grupo)',
    ],
    scheduleLabel: 'Horario de Check-in Estimado *',
    schedules: ['Mañana (10:00 AM - 12:00 PM)', 'Tarde (14:00 PM - 18:00 PM)', 'Noche (19:00 PM - 22:00 PM)'],
  },
  restaurante: {
    peopleLabel: 'Cantidad de Comensales *',
    people: ['Mesa para 1 - 2 personas', 'Mesa para 3 - 4 personas', 'Mesa para 5 - 8 personas', 'Mesa para más de 8 personas'],
    scheduleLabel: 'Horario de Reserva *',
    schedules: ['Almuerzo Turno 1 (12:00 PM - 13:30 PM)', 'Almuerzo Turno 2 (13:30 PM - 15:00 PM)', 'Cena Turno 1 (19:00 PM - 20:30 PM)', 'Cena Turno 2 (20:30 PM - 22:00 PM)'],
  },
  piscina: {
    peopleLabel: 'Cantidad de Visitantes *',
    people: ['Pase individual (1 Persona)', 'Pase para 2 Personas', 'Pase Familiar (3 a 5 Personas)', 'Pase Grupal (Más de 5 Personas)'],
    scheduleLabel: 'Turno de Uso *',
    schedules: ['Turno Mañana (09:00 AM - 13:00 PM)', 'Turno Tarde (14:00 PM - 18:00 PM)', 'Día Completo (09:00 AM - 18:00 PM)'],
  },
  eventos: {
    peopleLabel: 'Estimación de Invitados *',
    people: ['Evento Íntimo (10 - 25 Personas)', 'Evento Mediano (25 - 50 Personas)', 'Gran Evento (50 - 100 Personas)', 'Más de 100 Personas'],
    scheduleLabel: 'Jornada del Evento *',
    schedules: ['Jornada Diurna (09:00 AM - 16:00 PM)', 'Jornada Nocturna (17:00 PM - 00:00 AM)', 'Jornada Completa (Todo el Día)'],
  },
}

export default serviceOptions