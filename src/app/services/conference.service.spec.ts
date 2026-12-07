import { TestBed } from '@angular/core/testing';
import { ConferenceService } from './conference.service';

describe('ConferenceService', () => {
  let service: ConferenceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConferenceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide initial conferences', () => {
    const conferences = service.conferences();
    expect(conferences.length).toBe(3);
    expect(conferences[0].title).toBe('Angular 21 Conference');
  });

  it('should filter upcoming conferences', () => {
    const upcoming = service.upcomingConferences();
    expect(upcoming.length).toBeGreaterThan(0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    upcoming.forEach((conf) => {
      expect(conf.date >= today).toBeTruthy();
    });
  });

  it('should filter conferences by search term', () => {
    service.setSearchTerm('Angular');
    const filtered = service.upcomingConferences();

    expect(filtered.length).toBeGreaterThan(0);
    filtered.forEach((conf) => {
      expect(conf.title.toLowerCase()).toContain('angular');
    });
  });

  it('should return no conference for an unknown search term', () => {
    service.setSearchTerm('XYZ');
    expect(service.upcomingConferences().length).toBe(0);
  });

  it('should select a conference', () => {
    const conference = service.conferences()[0];
    service.selectConference(conference);

    expect(service.selectedConference()).toBe(conference);
  });

  it('should get conference by ID', () => {
    const conference = service.getConferenceById(1);
    expect(conference).toBeTruthy();
    expect(conference?.title).toBe('Angular 21 Conference');
  });

  it('should update participant count', () => {
    const initialCount = service.getConferenceById(1)?.nbParticipants ?? 0;

    service.updateParticipantCount(1, initialCount + 1);

    expect(service.getConferenceById(1)?.nbParticipants).toBe(
      initialCount + 1
    );
  });
});
