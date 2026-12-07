import { TestBed } from '@angular/core/testing';
import { BookingService } from './booking.service';
import { ConferenceService } from './conference.service';
import { Conference } from '../models/conference';

describe('BookingService', () => {
  let bookingService: BookingService;
  let conferenceService: ConferenceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    bookingService = TestBed.inject(BookingService);
    conferenceService = TestBed.inject(ConferenceService);
  });

  it('should be created', () => {
    expect(bookingService).toBeTruthy();
  });

  it('should start with no bookings', () => {
    expect(bookingService.bookingsCount()).toBe(0);
    expect(bookingService.bookings().length).toBe(0);
  });

  it('should register to a conference successfully', () => {
    const conference = conferenceService.getConferenceById(1) as Conference;
    const initialParticipants = conference.nbParticipants;

    const success = bookingService.register(conference);

    expect(success).toBeTruthy();
    expect(bookingService.bookingsCount()).toBe(1);
    expect(bookingService.isBooked(conference.id)).toBeTruthy();

    // Le nombre de participants a augmenté dans le catalogue
    const updatedConf = conferenceService.getConferenceById(1) as Conference;
    expect(updatedConf.nbParticipants).toBe(initialParticipants + 1);
  });

  it('should not allow duplicate registrations', () => {
    const conference = conferenceService.getConferenceById(1) as Conference;

    expect(bookingService.register(conference)).toBeTruthy();
    expect(bookingService.register(conference)).toBeFalsy();
    expect(bookingService.bookingsCount()).toBe(1);
  });

  it('should not register to a full conference', () => {
    // La conférence 3 est complète (40/40)
    const fullConference = conferenceService.getConferenceById(3) as Conference;

    expect(bookingService.isFull(fullConference)).toBeTruthy();
    expect(bookingService.register(fullConference)).toBeFalsy();
    expect(bookingService.bookingsCount()).toBe(0);
  });

  it('should cancel a booking successfully', () => {
    const conference = conferenceService.getConferenceById(1) as Conference;

    bookingService.register(conference);
    expect(bookingService.bookingsCount()).toBe(1);

    expect(bookingService.cancelBooking(conference.id)).toBeTruthy();
    expect(bookingService.bookingsCount()).toBe(0);
    expect(bookingService.isBooked(conference.id)).toBeFalsy();
  });

  it('should refuse to cancel a non-existing booking', () => {
    expect(bookingService.cancelBooking(999)).toBeFalsy();
  });

  it('should track booked conference IDs', () => {
    const conf1 = conferenceService.getConferenceById(1) as Conference;
    const conf2 = conferenceService.getConferenceById(2) as Conference;

    bookingService.register(conf1);
    bookingService.register(conf2);

    const bookedIds = bookingService.bookedConferenceIds();
    expect(bookedIds).toContain(1);
    expect(bookedIds).toContain(2);
    expect(bookedIds.length).toBe(2);
  });

  it('should provide booked conferences details', () => {
    const conf1 = conferenceService.getConferenceById(1) as Conference;

    bookingService.register(conf1);

    const bookedConferences = bookingService.bookedConferences();
    expect(bookedConferences.length).toBe(1);
    expect(bookedConferences[0].id).toBe(1);
    expect(bookedConferences[0].title).toBe('Angular 21 Conference');
  });

  it('should synchronize with ConferenceService', () => {
    const conference = conferenceService.getConferenceById(1) as Conference;
    const initialCount = conference.nbParticipants;

    bookingService.register(conference);
    expect(
      conferenceService.getConferenceById(1)?.nbParticipants
    ).toBe(initialCount + 1);

    bookingService.cancelBooking(conference.id);
    expect(
      conferenceService.getConferenceById(1)?.nbParticipants
    ).toBe(initialCount);
  });
});
